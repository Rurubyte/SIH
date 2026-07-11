"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { MapPin, Shield, Sparkles, Star } from "lucide-react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useDataStore } from "@/stores/dataStore";
import { useProfileStore } from "@/stores/profileStore";
import { computeAccommodationMatch } from "@/services/accommodationMatch";
export default function AccommodationDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const acc = useDataStore((s) => s.accommodations.find((x) => x.id === id));
  const profile = useProfileStore((s) => s.profile);

  if (!acc) {
    return (
      <Card className="rounded-md border border-neutral-200 bg-white p-6 shadow-sm text-neutral-600">
        Not found. <Link className="underline" href="/accommodations">Back to list</Link>
      </Card>
    );
  }

  const match = profile ? computeAccommodationMatch(profile, acc) : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-md border border-neutral-200 bg-white shadow-sm">
              <Sparkles className="h-4 w-4 text-primary-600" />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">{acc.title}</h1>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-neutral-500">
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4" /> {acc.area}, {acc.city}
            </span>
            <span className="inline-flex items-center gap-2">
              <Star className="h-4 w-4 text-warning-base" /> {acc.rating}
            </span>
            <span className="inline-flex items-center gap-2">
              <Shield className="h-4 w-4 text-success-base" /> Safety {acc.safetyScore}
            </span>
          </div>
        </div>
        <Link
          href="/accommodations"
          className="rounded-md border border-neutral-200 bg-white px-3 py-2 text-sm font-medium text-neutral-800 shadow-sm transition hover:bg-neutral-50"
        >
          Back
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="rounded-md border border-neutral-200 bg-white p-5 shadow-sm text-neutral-900">
          <div className="grid gap-3 sm:grid-cols-3">
            {acc.images.slice(0, 3).map((src) => (
              <Image
                key={src}
                src={src}
                alt="Property"
                width={520}
                height={320}
                className="h-44 w-full rounded-lg object-cover"
              />
            ))}
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-md border border-neutral-200 bg-neutral-50 p-3">
              <div className="text-xs text-neutral-500">Rent</div>
              <div className="mt-1 text-lg font-semibold">₹{acc.pricePerMonth}/mo</div>
            </div>
            <div className="rounded-md border border-neutral-200 bg-neutral-50 p-3">
              <div className="text-xs text-neutral-500">Occupancy</div>
              <div className="mt-1 text-lg font-semibold">{acc.occupancy}-sharing</div>
            </div>
            <div className="rounded-md border border-neutral-200 bg-neutral-50 p-3">
              <div className="text-xs text-neutral-500">Roommates</div>
              <div className="mt-1 text-lg font-semibold">{acc.roommateAvailability} spots</div>
            </div>
          </div>

          <div className="mt-5">
            <div className="text-sm font-semibold">Amenities</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {acc.amenities.map((a) => (
                <Badge key={a} className="border-neutral-200 bg-neutral-50 text-neutral-800">
                  {a}
                </Badge>
              ))}
            </div>
          </div>

          <Separator className="my-5 bg-neutral-200" />

          <div className="text-sm font-semibold">Reviews</div>
          <div className="mt-3 space-y-3">
            {acc.reviews.map((r) => (
              <div
                key={r.id}
                className="rounded-md border border-neutral-200 bg-neutral-50 p-4"
              >
                <div className="flex items-center justify-between">
                  <div className="text-sm font-semibold">{r.name}</div>
                  <div className="text-xs text-neutral-500">★ {r.rating}</div>
                </div>
                <div className="mt-2 text-sm text-neutral-500">{r.text}</div>
              </div>
            ))}
          </div>
        </Card>

        <div>
          <Card className="rounded-md border border-neutral-200 bg-white p-5 shadow-sm text-neutral-900">
            <div className="text-sm font-semibold">Recommendation fit</div>
            {match ? (
              <>
                <div className="mt-2 text-3xl font-semibold text-primary-600">
                  {match.total}%
                </div>
                <div className="mt-1 text-sm text-neutral-500">{match.explanation}</div>
                <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                  {[
                    ["Budget fit", match.budgetFit],
                    ["Amenity match", match.amenityMatch],
                    ["Quiet score", match.quietScore],
                    ["Study fit", match.studyCompatibility],
                    ["Lifestyle fit", match.lifestyleFit],
                    ["Occupancy", match.occupancyFit],
                    ["Nice boosts", match.niceToHaveBonus],
                  ].map(([k, v]) => (
                    <div
                      key={String(k)}
                      className="rounded-md border border-neutral-200 bg-neutral-50 p-3"
                    >
                      <div className="text-xs text-neutral-500">{k}</div>
                      <div className="mt-1 font-semibold">{v}%</div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="mt-2 text-sm text-neutral-500">
                Complete onboarding to unlock AI match breakdown.
              </div>
            )}

            <Separator className="my-5 bg-neutral-200" />

            <div className="text-sm font-semibold">Map (mock)</div>
            <div className="mt-3 rounded-md border border-neutral-200 bg-neutral-50 p-4">
              <div className="relative mb-3 h-40 overflow-hidden rounded-lg border border-neutral-200 bg-neutral-100">
                <div
                  className="absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary-500 ring-4 ring-primary-500/20"
                  style={{ left: "50%", top: "54%" }}
                />
                <div className="absolute left-[36%] top-[32%] rounded-full border border-neutral-200 bg-neutral-50 px-2 py-1 text-[10px] text-neutral-800">
                  Metro
                </div>
                <div className="absolute left-[64%] top-[58%] rounded-full border border-neutral-200 bg-neutral-50 px-2 py-1 text-[10px] text-neutral-800">
                  Gym
                </div>
                <div className="absolute left-[30%] top-[68%] rounded-full border border-neutral-200 bg-neutral-50 px-2 py-1 text-[10px] text-neutral-800">
                  Shops
                </div>
                <div className="absolute bottom-2 right-2 rounded-full border border-neutral-200 bg-neutral-50 px-2 py-1 text-[10px] text-neutral-700">
                  Area View
                </div>
              </div>
              <div className="text-sm text-neutral-600">
                Marker: ({acc.coordinates.lat.toFixed(4)}, {acc.coordinates.lng.toFixed(4)})
              </div>
              <div className="mt-3 space-y-2">
                {acc.nearby.map((n) => (
                  <div key={n.label} className="flex items-center justify-between text-sm">
                    <div className="text-neutral-700">{n.label}</div>
                    <div className="text-neutral-500">{n.distanceKm} km</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 rounded-md border border-neutral-200 bg-neutral-50 p-4">
              <div className="text-sm font-semibold">Area highlights</div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3">
                  <div className="text-xs text-neutral-500">Night safety</div>
                  <div className="mt-1 font-semibold text-success-dark">
                    {acc.safetyScore >= 85 ? "Strong" : acc.safetyScore >= 75 ? "Moderate" : "Mixed"}
                  </div>
                </div>
                <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3">
                  <div className="text-xs text-neutral-500">Transit accessibility</div>
                  <div className="mt-1 font-semibold text-primary-600">
                    {acc.amenities.includes("TransportAccess") ? "Excellent" : "Average"}
                  </div>
                </div>
                <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3">
                  <div className="text-xs text-neutral-500">Study friendliness</div>
                  <div className="mt-1 font-semibold text-neutral-900">
                    {acc.amenities.includes("StudyFriendly") ? "High" : "Medium"}
                  </div>
                </div>
                <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3">
                  <div className="text-xs text-neutral-500">Noise profile</div>
                  <div className="mt-1 font-semibold text-neutral-900">
                    {acc.amenities.includes("QuietEnvironment") ? "Calm" : "Lively"}
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

