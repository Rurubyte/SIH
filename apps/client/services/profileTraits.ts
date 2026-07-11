import type { StudentProfile } from "@/types";

export function deriveLivingTraits(p: StudentProfile): string[] {
  const traits: string[] = [];
  const { lifestyle: l, accommodation: a } = p;

  if (a.mustHaveAmenities.includes("QuietEnvironment") || l.noiseTolerance <= 2)
    traits.push("Quiet environment preferred");
  if (l.studySchedule === "late_night") traits.push("Night study routine");
  else if (l.studySchedule === "morning") traits.push("Morning study routine");

  if (l.socialLevel >= 4) traits.push("High social engagement");
  else if (l.socialLevel <= 2) traits.push("Low-key social rhythm");

  if (l.cleanliness >= 4) traits.push("High cleanliness preference");
  else traits.push("Practical cleanliness rhythm");

  if (a.mustHaveAmenities.includes("WiFi")) traits.push("Reliable connectivity priority");

  const midBudget = (a.budgetMin + a.budgetMax) / 2;
  if (midBudget < 12000) traits.push("Budget-conscious");
  else if (midBudget > 18000) traits.push("Comfort-flexible budget");

  if (l.sleepSchedule === "night_owl") traits.push("Night owl schedule");

  return Array.from(new Set(traits)).slice(0, 8);
}

export function metricLabel(metric: keyof StudentProfile["lifestyle"]): string {
  const map: Record<string, string> = {
    cleanliness: "Cleanliness discipline",
    socialLevel: "Social energy",
    noiseTolerance: "Noise tolerance",
    introvertExtrovert: "Introvert ↔ Extrovert",
  };
  return map[metric] ?? metric;
}
