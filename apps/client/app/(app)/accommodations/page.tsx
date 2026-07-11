"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Filter, MapPin, RotateCcw, Sparkles, Star } from "lucide-react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useDataStore } from "@/stores/dataStore";
import { useProfileStore } from "@/stores/profileStore";
import { computeAccommodationMatch } from "@/services/accommodationMatch";
import { photonToAccommodation } from "@/services/discoveryPlaces";
import type { Accommodation, Amenity, City } from "@/types";

const DiscoverMapDyn = dynamic(
  () => import("@/components/accommodations/DiscoverMap").then((m) => m.DiscoverMap),
  {
    ssr: false,
    loading: () => (
      <div className="h-[340px] w-full animate-pulse rounded-md border border-neutral-200 bg-neutral-100" />
    ),
  },
);

const amenityFilters: { id: Amenity; label: string }[] = [
  { id: "WiFi", label: "WiFi" },
  { id: "AC", label: "AC" },
  { id: "FoodIncluded", label: "Food included" },
  { id: "Furnished", label: "Furnished" },
  { id: "Laundry", label: "Laundry" },
  { id: "NearbyGym", label: "Gym nearby" },
  { id: "StudyFriendly", label: "Study-friendly" },
  { id: "QuietEnvironment", label: "Quiet environment" },
  { id: "TransportAccess", label: "Transport access" },
];

const CITY_FOCUS: Partial<Record<City, { lat: number; lng: number }>> = {
  Delhi: { lat: 28.6139, lng: 77.209 },
  Noida: { lat: 28.5355, lng: 77.391 },
  Gurugram: { lat: 28.4595, lng: 77.0266 },
  Bengaluru: { lat: 12.9716, lng: 77.5946 },
  Mumbai: { lat: 19.076, lng: 72.8777 },
  Pune: { lat: 18.5204, lng: 73.8567 },
  Hyderabad: { lat: 17.385, lng: 78.4867 },
  Chennai: { lat: 13.0827, lng: 80.2707 },
  Kolkata: { lat: 22.5726, lng: 88.3639 },
  Jaipur: { lat: 26.9124, lng: 75.7873 },
};

type Filters = {
  q: string;
  minBudget: number;
  maxBudget: number;
  occupancyFit: "" | "1" | "2" | "3";
  strictCity: boolean;
  required: Partial<Record<Amenity, boolean>>;
};

const PROFILE_TO_OCCUPANCY_FILTER: Record<1 | 2 | 3, Exclude<Filters["occupancyFit"], "">> = {
  1: "1",
  2: "2",
  3: "3",
};

function seededRequired(profile: NonNullable<ReturnType<typeof useProfileStore.getState>["profile"]>) {
  const required: Partial<Record<Amenity, boolean>> = {};
  for (const a of profile.accommodation.mustHaveAmenities) required[a] = true;
  return required;
}

export default function AccommodationsPage() {
  const profile = useProfileStore((s) => s.profile);
  const baseAcc = useDataStore((s) => s.accommodations);

  const [discovery, setDiscovery] = useState<Accommodation[]>([]);
  const [pinnedListingId, setPinnedListingId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const [filters, setFilters] = useState<Filters>(() => ({
    q: "",
    minBudget: 6000,
    maxBudget: 22000,
    occupancyFit: "",
    strictCity: true,
    required: {},
  }));

  const seedOnce = useRef(false);

  useEffect(() => {
    if (!profile || seedOnce.current) return;
    seedOnce.current = true;
    setFilters({
      q: "",
      minBudget: profile.accommodation.budgetMin,
      maxBudget: profile.accommodation.budgetMax,
      occupancyFit: PROFILE_TO_OCCUPANCY_FILTER[profile.accommodation.occupancy],
      strictCity: true,
      required: seededRequired(profile),
    });
  }, [profile]);

  useEffect(() => {
    const cityKey = profile?.basic.city ?? "Delhi";
    let cancel = false;

    void (async () => {
      try {
        const res = await fetch(`/api/places?city=${encodeURIComponent(cityKey)}`);
        const data = (await res.json()) as { ok?: boolean; features?: unknown };
        const feats = Array.isArray(data.features) ? data.features : [];
        if (cancel || data.ok !== true || !profile) return;
        setDiscovery(photonToAccommodation(profile.basic.city, feats as Parameters<typeof photonToAccommodation>[1]));
      } catch {
        /* keep mock rows */
      }
    })();

    return () => {
      cancel = true;
    };
  }, [profile]);

  const mergedAcc = useMemo(() => {
    const mapById = new Map<string, Accommodation>();
    [...baseAcc, ...discovery].forEach((a) => mapById.set(a.id, a));
    return [...mapById.values()];
  }, [baseAcc, discovery]);

  const filtered = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    return mergedAcc
      .filter((a) =>
        !(filters.strictCity && profile && a.city !== profile.basic.city),
      )
      .filter((a) => a.pricePerMonth >= filters.minBudget && a.pricePerMonth <= filters.maxBudget)
      .filter((a) => {
        if (filters.occupancyFit === "") return true;
        return String(a.occupancy) === filters.occupancyFit;
      })
      .filter((a) => {
        if (!q) return true;
        const blob = `${a.title} ${a.area} ${a.city}`.toLowerCase();
        return blob.includes(q);
      })
      .filter((a) => {
        for (const [k, enabled] of Object.entries(filters.required)) {
          if (!enabled) continue;
          if (!a.amenities.includes(k as Amenity)) return false;
        }
        return true;
      });
  }, [filters, mergedAcc, profile]);

  const ranked = useMemo(() => {
    if (!profile) return filtered.map((a) => ({ a, match: null as ReturnType<typeof computeAccommodationMatch> | null }));
    const rows = filtered
      .map((a) => ({ a, match: computeAccommodationMatch(profile, a) }))
      .sort((x, y) => (y.match?.total ?? 0) - (x.match?.total ?? 0));
    return rows;
  }, [filtered, profile]);

  const activeListingId = useMemo(() => {
    if (pinnedListingId && ranked.some((x) => x.a.id === pinnedListingId)) return pinnedListingId;
    return ranked[0]?.a.id ?? null;
  }, [ranked, pinnedListingId]);

  const pins = useMemo(() => {
    return ranked.slice(0, 48).map(({ a, match }) => ({
      id: a.id,
      title: a.title,
      lat: a.coordinates.lat,
      lng: a.coordinates.lng,
      rent: a.pricePerMonth,
      matchPct: match?.total,
    }));
  }, [ranked]);

  const mapCenter =
    pins.length === 1
      ? { lat: pins[0].lat, lng: pins[0].lng }
      : profile && CITY_FOCUS[profile.basic.city]
        ? CITY_FOCUS[profile.basic.city]!
        : { lat: 20.5937, lng: 78.9629 }; // India centroid fallback

  const resetFiltersFromProfile = () => {
    if (!profile) return;
    setFilters({
      q: "",
      minBudget: profile.accommodation.budgetMin,
      maxBudget: profile.accommodation.budgetMax,
      occupancyFit: PROFILE_TO_OCCUPANCY_FILTER[profile.accommodation.occupancy],
      strictCity: true,
      required: seededRequired(profile),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-neutral-200 bg-white shadow-sm">
              <Sparkles className="h-4 w-4 text-primary-600" />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">Accommodations</h1>
          </div>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-500">
            Ranking blends onboarding signals + OSM-tagged pickups for your metro. Pins stay synced with listings.
          </p>
          <div className="mt-3 flex flex-wrap gap-2 text-xs uppercase tracking-[0.2em] text-neutral-400">
            {profile?.accommodation.mustHaveAmenities.map((amenity) => (
              <Badge
                key={amenity}
                variant="outline"
                className="border-neutral-200 bg-neutral-100 px-3 py-0.5 font-medium normal-case tracking-normal text-neutral-600"
              >
                Auto-lock: {amenity}
              </Badge>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={resetFiltersFromProfile}
            className="border-neutral-200 bg-white text-xs text-neutral-800 hover:bg-neutral-50"
          >
            <RotateCcw className="mr-2 h-3.5 w-3.5" /> Snap to profile bands
          </Button>
          <Sheet>
            <SheetTrigger className="inline-flex items-center rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-800 shadow-sm hover:bg-neutral-50">
              <Filter className="mr-2 h-4 w-4" /> Filters
            </SheetTrigger>
            <SheetContent side="right" className="border-neutral-200 bg-white text-neutral-900">
              <SheetHeader>
                <SheetTitle className="text-neutral-900">Recommendation controls</SheetTitle>
              </SheetHeader>
              <div className="mt-6 space-y-6">
                <div className="space-y-2">
                  <div className="text-sm font-medium">Listing search</div>
                  <Input
                    value={filters.q}
                    onChange={(e) => setFilters((s) => ({ ...s, q: e.target.value }))}
                    placeholder="Title, locality, vibes…"
                  />
                </div>

                <div className="flex items-center justify-between rounded-md border border-neutral-200 px-4 py-3">
                  <div>
                    <div className="text-sm font-semibold">Keep city fidelity</div>
                    <div className="text-xs text-neutral-500">
                      Mirrors your onboarding city so signals stay geographically honest.
                    </div>
                  </div>
                  <Switch
                    checked={filters.strictCity}
                    onCheckedChange={(v) => setFilters((s) => ({ ...s, strictCity: v }))}
                  />
                </div>

                <Separator className="bg-neutral-200" />

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Min budget</Label>
                    <Input
                      inputMode="numeric"
                      value={filters.minBudget}
                      onChange={(e) =>
                        setFilters((s) => ({
                          ...s,
                          minBudget: Number(e.target.value || 0),
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Max budget</Label>
                    <Input
                      inputMode="numeric"
                      value={filters.maxBudget}
                      onChange={(e) =>
                        setFilters((s) => ({
                          ...s,
                          maxBudget: Number(e.target.value || 0),
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Occupancy parity</Label>
                  <Select
                    value={filters.occupancyFit || "any"}
                    onValueChange={(v) =>
                      setFilters((s) => ({
                        ...s,
                        occupancyFit: !v || v === "any" ? "" : (v as Filters["occupancyFit"]),
                      }))
                    }
                  >
                    <SelectTrigger className="border-neutral-200 bg-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="border-neutral-200 bg-white text-neutral-900">
                      <SelectItem value="any">Any</SelectItem>
                      <SelectItem value="1">Single</SelectItem>
                      <SelectItem value="2">Double</SelectItem>
                      <SelectItem value="3">Triple</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Separator className="bg-neutral-200" />
                <div className="space-y-4">
                  <div className="text-sm font-semibold">Amenity locks</div>
                  {amenityFilters.map((f) => (
                    <div key={f.id} className="flex items-center justify-between rounded-md border border-neutral-200 bg-neutral-50 px-4 py-3">
                      <div className="text-sm text-neutral-800">{f.label}</div>
                      <Switch
                        checked={Boolean(filters.required[f.id])}
                        onCheckedChange={(v) =>
                          setFilters((st) => ({
                            ...st,
                            required: { ...st.required, [f.id]: v },
                          }))
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(340px,0.92fr)]">
        <div className="grid gap-4">
          <div className="hidden sm:block">
            <Input
              value={filters.q}
              onChange={(e) => setFilters((s) => ({ ...s, q: e.target.value }))}
              placeholder="Search title, locality, neighborhood…"
              className="max-w-xl"
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {ranked.map(({ a, match }) => {
              const active = a.id === activeListingId || a.id === hoveredId;
              return (
                <div
                  key={a.id}
                  role="presentation"
                  onMouseEnter={() => setHoveredId(a.id)}
                  onMouseLeave={() => setHoveredId((cur) => (cur === a.id ? null : cur))}
                  onClick={() => setPinnedListingId(a.id)}
                >
                  <Card
                    className={`cursor-pointer rounded-md border border-neutral-200 bg-white px-5 py-4 shadow-sm transition hover:shadow-md ${
                      active ? "ring-2 ring-primary-500/25" : ""
                    }`}
                  >
                    <div className="flex gap-4">
                      <Image
                        src={a.images[0]}
                        alt={a.title}
                        width={112}
                        height={96}
                        className="h-24 w-28 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="truncate text-base font-semibold leading-snug">{a.title}</div>
                            <div className="mt-1 flex items-center gap-2 text-sm text-neutral-500">
                              <MapPin className="h-3.5 w-3.5" /> {a.area}, {a.city}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-semibold">₹{a.pricePerMonth}</div>
                            <div className="text-[11px] text-neutral-500">monthly anchor</div>
                          </div>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <Badge variant="outline" className="border-neutral-200 bg-neutral-50 px-3 py-0.5 text-xs font-normal capitalize">
                            {a.type.toLowerCase()}
                          </Badge>
                          <Badge variant="outline" className="border-neutral-200 bg-neutral-50 px-3 py-0.5 text-xs font-normal">
                            {a.occupancy}x share
                          </Badge>
                          <span className="ml-auto inline-flex items-center gap-1 text-xs text-neutral-500">
                            <Star className="h-3.5 w-3.5 text-warning-base" /> {a.rating}
                          </span>
                        </div>
                        {match ? (
                          <div className="mt-4 rounded-md border border-neutral-200 bg-neutral-50 px-3 py-3 text-sm">
                            <div className="flex items-center justify-between">
                              <div className="text-neutral-500">Recommendation fit</div>
                              <div className="tabular-nums text-base font-semibold text-primary-600">{match.total}%</div>
                            </div>
                            <p className="mt-2 text-sm leading-relaxed text-neutral-500">{match.explanation}</p>
                          </div>
                        ) : null}

                        <div className="mt-4 flex justify-end">
                          <Link
                            href={`/accommodations/${a.id}`}
                            className="rounded-md border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-800 shadow-sm transition hover:bg-neutral-50"
                          >
                            Inspect stay
                          </Link>
                        </div>
                      </div>
                    </div>
                  </Card>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-3 lg:sticky lg:top-6">
          <div className="rounded-md border border-neutral-200 bg-white p-4 shadow-sm">
            <div className="text-sm font-semibold text-neutral-900">Live coverage</div>
            <p className="mt-1 text-xs leading-relaxed text-neutral-500">
              OSM-derived drops plus curated mock inventory. Selecting a marker syncs highlighted cards instantly.
            </p>
          </div>
          <DiscoverMapDyn
            pins={pins}
            selectedId={activeListingId}
            hoveredId={hoveredId}
            center={mapCenter}
            zoom={12}
            onPinSelect={(id) => setPinnedListingId(id)}
            onPinHover={(id) => setHoveredId(id)}
          />
          <div className="rounded-md border border-neutral-200 bg-neutral-50 px-3 py-3 text-xs text-neutral-500">
            Map tiles © OpenStreetMap & CARTO. Recommendations prioritize quiet + study rhythms when sliders demand it.
          </div>
        </div>
      </div>
    </div>
  );
}
