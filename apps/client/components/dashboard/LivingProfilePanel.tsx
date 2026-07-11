"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Amenity, City, StudentProfile } from "@/types";
import { DiscreteSlider } from "@/components/onboarding/DiscreteSlider";
import { useProfileStore } from "@/stores/profileStore";
import { deriveLivingTraits, metricLabel } from "@/services/profileTraits";

const cities: City[] = [
  "Delhi",
  "Bengaluru",
  "Mumbai",
  "Pune",
  "Hyderabad",
  "Chennai",
  "Kolkata",
  "Jaipur",
  "Noida",
  "Gurugram",
];

function MetricBar({ label, value }: { label: string; value: number }) {
  const pct = ((value - 1) / 4) * 100;
  return (
    <div className="space-y-2 rounded-md border border-neutral-200 bg-white px-3 py-2">
      <div className="flex items-center justify-between text-xs">
        <span className="text-neutral-500">{label}</span>
        <span className="tabular-nums font-medium text-neutral-900">{value}/5</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-neutral-100">
        <div
          className="h-full rounded-full bg-primary-500 transition-[width] duration-200"
          style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
        />
      </div>
    </div>
  );
}

function toggleMustAmenity(current: Amenity[], id: Amenity): Amenity[] {
  return current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
}

export function LivingProfilePanel() {
  const profile = useProfileStore((s) => s.profile);
  const updateSlices = useProfileStore((s) => s.updateSlices);
  const [editingMeta, setEditingMeta] = useState(false);

  const traits = useMemo(() => (profile ? deriveLivingTraits(profile) : []), [profile]);

  if (!profile) return null;

  function apply(partial: {
    basic?: Partial<StudentProfile["basic"]>;
    accommodation?: Partial<StudentProfile["accommodation"]>;
    lifestyle?: Partial<StudentProfile["lifestyle"]>;
  }) {
    updateSlices(partial);
  }

  return (
    <Card className="border-neutral-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-neutral-900">Living preferences</h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-neutral-500">
            This profile powers roommate fit, reranks stays, and steers budgets without rerunning
            onboarding.
          </p>
        </div>
        <Badge variant="secondary" className="w-fit shrink-0 font-medium">
          {profile.ai.archetype}
        </Badge>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.05fr_minmax(0,0.95fr)] lg:gap-8">
        <section className="space-y-4 rounded-md border border-neutral-200 bg-neutral-50 px-4 py-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-neutral-900">Essentials</h3>
            <Button
              variant="outline"
              size="sm"
              type="button"
              onClick={() => setEditingMeta((v) => !v)}
            >
              {editingMeta ? "Done" : "Edit"}
            </Button>
          </div>
          {editingMeta ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <Label htmlFor="lp-name">Name</Label>
                <Input
                  id="lp-name"
                  value={profile.basic.name}
                  onChange={(e) => apply({ basic: { name: e.target.value } })}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="lp-uni">University</Label>
                <Input
                  id="lp-uni"
                  value={profile.basic.university}
                  onChange={(e) => apply({ basic: { university: e.target.value } })}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="lp-city">City</Label>
                <Select
                  value={profile.basic.city}
                  onValueChange={(v) => apply({ basic: { city: v as City } })}
                >
                  <SelectTrigger id="lp-city">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {cities.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="lp-course">Course</Label>
                <Input
                  id="lp-course"
                  value={profile.basic.course}
                  onChange={(e) => apply({ basic: { course: e.target.value } })}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="lp-reloc">Relocation (months)</Label>
                <Input
                  id="lp-reloc"
                  inputMode="numeric"
                  value={profile.basic.relocationDurationMonths}
                  onChange={(e) =>
                    apply({
                      basic: { relocationDurationMonths: Number(e.target.value || 0) },
                    })
                  }
                />
              </div>
            </div>
          ) : (
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div className="flex flex-col gap-0.5">
                <dt className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Name</dt>
                <dd className="font-medium text-neutral-900">{profile.basic.name}</dd>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Stay length</dt>
                <dd className="font-medium text-neutral-900">
                  {profile.basic.relocationDurationMonths} mo
                </dd>
              </div>
              <div className="flex flex-col gap-0.5 sm:col-span-2">
                <dt className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Campus</dt>
                <dd className="font-medium text-neutral-900">{profile.basic.university}</dd>
              </div>
              <div className="flex flex-col gap-0.5 sm:col-span-2">
                <dt className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Location</dt>
                <dd className="font-medium text-neutral-900">
                  {profile.basic.city} · {profile.basic.course}
                </dd>
              </div>
            </dl>
          )}

          <Separator className="bg-neutral-100" />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="lp-bmin">Budget minimum (₹)</Label>
              <Input
                id="lp-bmin"
                inputMode="numeric"
                value={profile.accommodation.budgetMin}
                onChange={(e) =>
                  apply({
                    accommodation: { budgetMin: Number(e.target.value || 0) },
                  })
                }
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="lp-bmax">Budget maximum (₹)</Label>
              <Input
                id="lp-bmax"
                inputMode="numeric"
                value={profile.accommodation.budgetMax}
                onChange={(e) =>
                  apply({
                    accommodation: { budgetMax: Number(e.target.value || 0) },
                  })
                }
              />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="lp-occ">Preferred sharing style</Label>
            <Select
              value={String(profile.accommodation.occupancy)}
              onValueChange={(v) =>
                apply({ accommodation: { occupancy: Number(v) as 1 | 2 | 3 } })
              }
            >
              <SelectTrigger id="lp-occ">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">Single occupancy</SelectItem>
                <SelectItem value="2">Double occupancy</SelectItem>
                <SelectItem value="3">Triple occupancy</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </section>

        <aside className="flex flex-col gap-4 rounded-md border border-neutral-200 bg-white px-4 py-4">
          <h3 className="text-sm font-semibold text-neutral-900">Trait signals</h3>
          <div className="flex flex-wrap gap-2">
            {traits.map((t) => (
              <Badge key={t} variant="secondary" className="font-normal">
                {t}
              </Badge>
            ))}
          </div>
          <Separator className="bg-neutral-100" />
          <h3 className="text-sm font-semibold text-neutral-900">Comfort metrics</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <MetricBar label={metricLabel("cleanliness")} value={profile.lifestyle.cleanliness} />
            <MetricBar label={metricLabel("socialLevel")} value={profile.lifestyle.socialLevel} />
            <MetricBar label={metricLabel("noiseTolerance")} value={profile.lifestyle.noiseTolerance} />
            <MetricBar
              label={metricLabel("introvertExtrovert")}
              value={profile.lifestyle.introvertExtrovert}
            />
            <MetricBar
              label="Study rhythm"
              value={
                profile.lifestyle.studySchedule === "late_night"
                  ? 5
                  : profile.lifestyle.studySchedule === "morning"
                    ? 2
                    : 4
              }
            />
          </div>
          <div className="space-y-3 rounded-md border border-neutral-200 bg-neutral-50 px-3 py-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Fine-tune</p>
            <DiscreteSlider
              label="Cleanliness rhythm"
              min={1}
              max={5}
              step={1}
              value={profile.lifestyle.cleanliness}
              onCommit={(n) =>
                apply({
                  lifestyle: { cleanliness: n as StudentProfile["lifestyle"]["cleanliness"] },
                })
              }
            />
            <DiscreteSlider
              label="Social tempo"
              min={1}
              max={5}
              step={1}
              value={profile.lifestyle.socialLevel}
              onCommit={(n) =>
                apply({
                  lifestyle: { socialLevel: n as StudentProfile["lifestyle"]["socialLevel"] },
                })
              }
            />
            <DiscreteSlider
              label="Noise comfort"
              min={1}
              max={5}
              step={1}
              value={profile.lifestyle.noiseTolerance}
              onCommit={(n) =>
                apply({
                  lifestyle: { noiseTolerance: n as StudentProfile["lifestyle"]["noiseTolerance"] },
                })
              }
            />
            <DiscreteSlider
              label="Introvert ↔ extrovert"
              min={1}
              max={5}
              step={1}
              value={profile.lifestyle.introvertExtrovert}
              onCommit={(n) =>
                apply({
                  lifestyle: {
                    introvertExtrovert: n as StudentProfile["lifestyle"]["introvertExtrovert"],
                  },
                })
              }
            />
          </div>

          <h3 className="text-sm font-semibold text-neutral-900">Must-have amenities</h3>
          <div className="flex flex-wrap gap-2">
            {(
              [
                "WiFi",
                "AC",
                "FoodIncluded",
                "Furnished",
                "Laundry",
                "NearbyGym",
                "QuietEnvironment",
                "TransportAccess",
                "StudyFriendly",
              ] as Amenity[]
            ).map((a) => {
              const active = profile.accommodation.mustHaveAmenities.includes(a);
              return (
                <button
                  key={a}
                  type="button"
                  className={`inline-flex h-8 items-center rounded px-3 text-xs font-medium transition-colors duration-150 ${
                    active
                      ? "border border-primary-200 bg-primary-50 text-primary-800"
                      : "border border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50"
                  }`}
                  onClick={() =>
                    apply({
                      accommodation: {
                        mustHaveAmenities: toggleMustAmenity(profile.accommodation.mustHaveAmenities, a),
                      },
                    })
                  }
                >
                  {a}
                </button>
              );
            })}
          </div>
        </aside>
      </div>

      <Separator className="my-6 bg-neutral-100" />
      <p className="text-sm leading-relaxed text-neutral-600">{profile.ai.summary}</p>
    </Card>
  );
}
