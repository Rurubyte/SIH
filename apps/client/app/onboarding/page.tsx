"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useShallow } from "zustand/shallow";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { Amenity, City, Gender, StudentProfile } from "@/types";
import { useProfileStore } from "@/stores/profileStore";
import { useOnboardingStore } from "@/stores/onboardingStore";
import { DiscreteSlider } from "@/components/onboarding/DiscreteSlider";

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

const amenities: { id: Amenity; label: string; hint: string }[] = [
  { id: "WiFi", label: "WiFi", hint: "Stable connectivity for study + work" },
  { id: "AC", label: "AC", hint: "Comfort in summers" },
  { id: "FoodIncluded", label: "Food included", hint: "Mess or meals provided" },
  { id: "Furnished", label: "Furnished", hint: "Bed, desk, storage included" },
  { id: "Laundry", label: "Laundry", hint: "On-site wash support" },
  { id: "AttachedBathroom", label: "Attached bathroom", hint: "Privacy + convenience" },
  { id: "TransportAccess", label: "Transport access", hint: "Metro/bus connectivity" },
  { id: "NearbyGym", label: "Nearby gym", hint: "Walking-distance fitness" },
  { id: "StudyFriendly", label: "Study-friendly", hint: "Desk space + calmer vibe" },
  { id: "QuietEnvironment", label: "Quiet environment", hint: "Low noise, better focus" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const profile = useProfileStore((s) => s.profile);
  const complete = useProfileStore((s) => s.completeOnboarding);

  const ob = useOnboardingStore(
    useShallow((s) => ({
      step: s.step,
      name: s.name,
      age: s.age,
      gender: s.gender,
      university: s.university,
      city: s.city,
      course: s.course,
      durationMonths: s.durationMonths,
      budgetMin: s.budgetMin,
      budgetMax: s.budgetMax,
      occupancy: s.occupancy,
      mustHave: s.mustHave,
      niceToHave: s.niceToHave,
      sleep: s.sleep,
      cleanliness: s.cleanliness,
      smoking: s.smoking,
      drinking: s.drinking,
      food: s.food,
      social: s.social,
      gaming: s.gaming,
      guests: s.guests,
      introExtro: s.introExtro,
      studySchedule: s.studySchedule,
      noiseTol: s.noiseTol,
      freeText: s.freeText,
      quietStrict: s.quietStrict,
      gymWalkingDistance: s.gymWalkingDistance,
      patch: s.patch,
      setStep: s.setStep,
      toggleAmenityMust: s.toggleAmenityMust,
      toggleAmenityNice: s.toggleAmenityNice,
      toDraft: s.toDraft,
      resetWizard: s.resetWizard,
    })),
  );

  useEffect(() => {
    if (profile !== null) router.replace("/dashboard");
  }, [profile, router]);

  const hydratedUi = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const showQuietFollowup = useMemo(
    () => ob.studySchedule === "late_night" || ob.mustHave.includes("QuietEnvironment"),
    [ob.studySchedule, ob.mustHave],
  );

  const showGymFollowup = useMemo(() => ob.mustHave.includes("NearbyGym"), [ob.mustHave]);

  const coachingLine = useMemo(() => {
    switch (ob.step) {
      case 1:
        return "Start with fundamentals — campus context shapes every recommendation downstream.";
      case 2:
        return "Dial in budget bands and essentials; they auto-populate smarter filters.";
      case 3:
        return "Signals here drive roommate pairing and nightly routine alignment.";
      case 4:
        return "Anything else we should prioritize in shared spaces or house rules.";
      case 5:
        return "Locking structured preferences across RoomVaasi.";
    }
  }, [ob.step]);

  async function finish() {
    if (!ob.name.trim()) {
      toast.error("Name is required.");
      ob.setStep(1);
      return;
    }
    if (ob.budgetMax < ob.budgetMin) {
      toast.error("Budget max must be ≥ budget min.");
      ob.setStep(2);
      return;
    }

    ob.setStep(5);
    await new Promise((r) => setTimeout(r, 900));

    const draft = ob.toDraft({
      quietFollowup: showQuietFollowup,
      gymFollowup: showGymFollowup,
    });

    complete(draft);
    ob.resetWizard();

    toast.success("Preferences saved.");
    router.push("/dashboard");
  }

  function back() {
    if (ob.step === 1 || ob.step === 5) return;
    ob.setStep((ob.step - 1) as 1 | 2 | 3 | 4 | 5);
  }

  function forward() {
    if (ob.step === 5) return;
    ob.setStep((ob.step + 1) as 1 | 2 | 3 | 4 | 5);
  }

  if (!hydratedUi) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-neutral-50 px-4 text-neutral-500">
        Preparing onboarding…
      </div>
    );
  }

  const stepLabels = ["Basics", "Stay needs", "Lifestyle", "Notes", "Save"];

  return (
    <div className="relative flex flex-1 justify-center bg-neutral-50 px-4 py-12 text-neutral-900 sm:py-16">
      <Card className="relative z-[1] w-full max-w-lg border-neutral-200 bg-white px-5 py-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-neutral-100 pb-5">
          <div>
            <p className="text-sm text-neutral-500">Step {ob.step} of 5</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-neutral-900">Onboarding</h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-neutral-500">
              Calibrate what “home base” feels like — every module reads from here in real-time.
            </p>
          </div>
          <Badge variant="secondary" className="shrink-0 font-medium">
            {Math.round((ob.step / 5) * 100)}%
          </Badge>
        </div>

        <div className="mt-6 flex gap-2 overflow-x-auto pb-1 text-xs font-semibold uppercase tracking-wider text-neutral-400">
          {stepLabels.map((label, i) => {
            const idx = (i + 1) as 1 | 2 | 3 | 4 | 5;
            const active = idx === ob.step;
            const done = idx < ob.step;
            return (
              <button
                key={label}
                type="button"
                onClick={() => {
                  if (idx === 5) return;
                  ob.setStep(idx);
                }}
                className={`whitespace-nowrap rounded-full px-4 py-1.5 font-semibold transition-colors duration-150 ${
                  active
                    ? "bg-primary-50 text-primary-700"
                    : done
                      ? "text-neutral-600 hover:bg-neutral-100"
                      : "text-neutral-400 hover:bg-neutral-50"
                }`}
              >
                {idx}. {label}
              </button>
            );
          })}
        </div>

        <div className="mt-6 rounded-md border border-neutral-200 bg-neutral-50 px-4 py-4 text-sm leading-relaxed text-neutral-600">
          <span className="font-semibold text-neutral-900">Guided note •</span> {coachingLine}
        </div>

        <div className="mt-8 space-y-8">
          {ob.step === 1 && (
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label>Name</Label>
                <Input
                  value={ob.name}
                  onChange={(e) => ob.patch({ name: e.target.value })}
                  placeholder="How should listings greet you?"
                />
              </div>
              <div className="space-y-2">
                <Label>Age</Label>
                <Input
                  inputMode="numeric"
                  value={ob.age}
                  onChange={(e) => ob.patch({ age: Number(e.target.value || 0) })}
                />
              </div>
              <div className="space-y-2">
                <Label>Gender</Label>
                <Select
                  value={ob.gender}
                  onValueChange={(v) => ob.patch({ gender: v as Gender })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="non_binary">Non-binary</SelectItem>
                    <SelectItem value="prefer_not_to_say">Prefer not to say</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>City</Label>
                <Select value={ob.city} onValueChange={(v) => ob.patch({ city: v as City })}>
                  <SelectTrigger>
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
              <div className="space-y-2">
                <Label>University</Label>
                <Input
                  value={ob.university}
                  onChange={(e) => ob.patch({ university: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Course</Label>
                <Input
                  value={ob.course}
                  onChange={(e) => ob.patch({ course: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <DiscreteSlider
                  label="Relocation window (months)"
                  hint="Helps forecasting rent escalation and roommate cycles."
                  min={1}
                  max={36}
                  step={1}
                  value={ob.durationMonths}
                  onCommit={(n) => ob.patch({ durationMonths: n })}
                />
              </div>
            </div>
          )}

          {ob.step === 2 && (
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Budget min (₹)</Label>
                <Input
                  inputMode="numeric"
                  value={ob.budgetMin}
                  onChange={(e) => ob.patch({ budgetMin: Number(e.target.value || 0) })}
                />
              </div>
              <div className="space-y-2">
                <Label>Budget max (₹)</Label>
                <Input
                  inputMode="numeric"
                  value={ob.budgetMax}
                  onChange={(e) => ob.patch({ budgetMax: Number(e.target.value || 0) })}
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label>Occupancy vibe</Label>
                <Select
                  value={String(ob.occupancy)}
                  onValueChange={(v) => ob.patch({ occupancy: Number(v) as 1 | 2 | 3 })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Single occupancy</SelectItem>
                    <SelectItem value="2">Double sharing</SelectItem>
                    <SelectItem value="3">Triple sharing</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-4 sm:col-span-2">
                <Label>Must-have amenities</Label>
                <div className="grid gap-3 sm:grid-cols-2">
                  {amenities.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => ob.toggleAmenityMust(a.id)}
                      className={`rounded-md border px-3 py-3 text-left transition-colors duration-150 ${
                        ob.mustHave.includes(a.id)
                          ? "border-primary-300 bg-primary-50"
                          : "border-neutral-200 bg-white hover:border-neutral-300"
                      }`}
                    >
                      <div className="text-sm font-semibold text-neutral-900">{a.label}</div>
                      <div className="mt-1 text-xs text-neutral-500">{a.hint}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3 sm:col-span-2">
                <Label>Nice-to-haves</Label>
                <div className="flex flex-wrap gap-2">
                  {amenities.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => ob.toggleAmenityNice(a.id)}
                      className={`rounded-full border px-4 py-1.5 text-xs transition-colors duration-150 ${
                        ob.niceToHave.includes(a.id)
                          ? "border-primary-200 bg-primary-50 text-primary-800"
                          : "border-neutral-200 text-neutral-600 hover:bg-neutral-50"
                      }`}
                    >
                      {a.label}
                    </button>
                  ))}
                </div>
              </div>

              {showGymFollowup ? (
                <div className="flex items-center justify-between rounded-md border border-neutral-200 bg-neutral-50 p-4 sm:col-span-2">
                  <div>
                    <div className="text-sm font-medium text-neutral-900">Prefer gym within walking distance?</div>
                    <p className="mt-1 text-xs text-neutral-500">Impacts commuting score on stay cards.</p>
                  </div>
                  <Switch
                    checked={ob.gymWalkingDistance}
                    onCheckedChange={(checked) => ob.patch({ gymWalkingDistance: checked })}
                  />
                </div>
              ) : null}
            </div>
          )}

          {ob.step === 3 && (
            <div className="grid gap-8">
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Sleep archetype</Label>
                  <Select
                    value={ob.sleep}
                    onValueChange={(v) =>
                      ob.patch({ sleep: v as StudentProfile["lifestyle"]["sleepSchedule"] })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="early_bird">Early bird</SelectItem>
                      <SelectItem value="balanced">Balanced</SelectItem>
                      <SelectItem value="night_owl">Night owl</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Study cadence</Label>
                  <Select
                    value={ob.studySchedule}
                    onValueChange={(v) =>
                      ob.patch({ studySchedule: v as StudentProfile["lifestyle"]["studySchedule"] })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="morning">Morning sprint</SelectItem>
                      <SelectItem value="evening">Evening sprint</SelectItem>
                      <SelectItem value="late_night">Late night focus</SelectItem>
                      <SelectItem value="flexible">Flexible</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-8 sm:grid-cols-2">
                <DiscreteSlider
                  label="Cleanliness bar"
                  min={1}
                  max={5}
                  step={1}
                  value={ob.cleanliness}
                  onCommit={(n) =>
                    ob.patch({
                      cleanliness: n as StudentProfile["lifestyle"]["cleanliness"],
                    })
                  }
                />
                <DiscreteSlider
                  label="Social amplitude"
                  min={1}
                  max={5}
                  step={1}
                  value={ob.social}
                  onCommit={(n) =>
                    ob.patch({ social: n as StudentProfile["lifestyle"]["socialLevel"] })
                  }
                />
                <DiscreteSlider
                  label="Noise resilience"
                  min={1}
                  max={5}
                  step={1}
                  value={ob.noiseTol}
                  onCommit={(n) =>
                    ob.patch({
                      noiseTol: n as StudentProfile["lifestyle"]["noiseTolerance"],
                    })
                  }
                />
                <DiscreteSlider
                  label="Recovery style (introvert ↔ extrovert)"
                  min={1}
                  max={5}
                  step={1}
                  value={ob.introExtro}
                  onCommit={(n) =>
                    ob.patch({
                      introExtro: n as StudentProfile["lifestyle"]["introvertExtrovert"],
                    })
                  }
                />
              </div>

              {showQuietFollowup ? (
                <div className="flex items-center justify-between rounded-md border border-neutral-200 bg-neutral-50 p-4">
                  <div>
                    <div className="text-sm font-medium text-neutral-900">Need stricter calm hours?</div>
                    <p className="mt-1 text-xs text-neutral-500">Prioritizes quiet-first listings automatically.</p>
                  </div>
                  <Switch
                    checked={ob.quietStrict}
                    onCheckedChange={(checked) => ob.patch({ quietStrict: checked })}
                  />
                </div>
              ) : null}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-center justify-between rounded-md border border-neutral-200 bg-neutral-50 p-4">
                  <span className="text-sm font-medium text-neutral-900">Smokes</span>
                  <Switch checked={ob.smoking} onCheckedChange={(v) => ob.patch({ smoking: v })} />
                </div>
                <div className="flex items-center justify-between rounded-md border border-neutral-200 bg-neutral-50 p-4">
                  <span className="text-sm font-medium text-neutral-900">Drinks socially</span>
                  <Switch checked={ob.drinking} onCheckedChange={(v) => ob.patch({ drinking: v })} />
                </div>
                <div className="space-y-2">
                  <Label>Diet stance</Label>
                  <Select
                    value={ob.food}
                    onValueChange={(v) =>
                      ob.patch({ food: v as StudentProfile["lifestyle"]["foodPreference"] })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="veg">Veg</SelectItem>
                      <SelectItem value="non_veg">Non-veg</SelectItem>
                      <SelectItem value="eggetarian">Eggetarian</SelectItem>
                      <SelectItem value="vegan">Vegan</SelectItem>
                      <SelectItem value="no_pref">No preference</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Guest rhythm</Label>
                  <Select
                    value={ob.guests}
                    onValueChange={(v) =>
                      ob.patch({ guests: v as StudentProfile["lifestyle"]["guestFrequency"] })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="rare">Rare</SelectItem>
                      <SelectItem value="sometimes">Sometimes</SelectItem>
                      <SelectItem value="often">Often</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>Gaming load</Label>
                  <Select
                    value={ob.gaming}
                    onValueChange={(v) =>
                      ob.patch({ gaming: v as StudentProfile["lifestyle"]["gamingHabits"] })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="never">Rarely</SelectItem>
                      <SelectItem value="sometimes">Balanced</SelectItem>
                      <SelectItem value="often">Heavy</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {ob.step === 4 && (
            <div className="space-y-3">
              <Label>Open field</Label>
              <Textarea
                value={ob.freeText}
                onChange={(e) => ob.patch({ freeText: e.target.value })}
                className="min-h-[140px] rounded-md border border-neutral-200 bg-white text-sm text-neutral-900 placeholder:text-neutral-400"
              />
              <p className="text-xs text-neutral-500">
                Tell us rituals, quirks, allergy notes, commute constraints — informs conflict checks.
              </p>
            </div>
          )}

          {ob.step === 5 && (
            <div className="rounded-md border border-neutral-200 bg-neutral-50 p-5">
              <div className="text-sm font-semibold text-neutral-900">Hydrating dashboards…</div>
              <p className="mt-2 text-sm text-neutral-500">
                We&apos;re structuring tags, roommate weighting vectors, and stay scoring with your sliders.
              </p>
              <div className="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-neutral-200">
                <div className="h-full w-2/5 rounded-full bg-primary-500 animate-pulse" />
              </div>
            </div>
          )}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-6">
          <Button
            type="button"
            variant="outline"
            onClick={back}
            disabled={ob.step === 1 || ob.step === 5}
          >
            Back
          </Button>
          <div className="flex gap-3">
            {ob.step < 4 ? (
              <Button type="button" variant="default" onClick={forward} disabled={ob.step === 5}>
                Continue
              </Button>
            ) : null}
            {ob.step === 4 ? (
              <Button type="button" variant="default" onClick={finish}>
                Save preferences
              </Button>
            ) : null}
          </div>
        </div>
      </Card>
    </div>
  );
}
