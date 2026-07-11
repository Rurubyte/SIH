import type { Roommate, StudentProfile } from "@/types";
import { clamp, mean, round } from "@/utils/math";

export type CompatibilityDimensions = {
  cleanliness: number;
  sleep: number;
  social: number;
  study: number;
  food: number;
  budget: number;
  lifestyle: number;
};

export type CompatibilityResult = {
  score: number; // 0..100
  dimensions: CompatibilityDimensions;
  explanation: string;
  conflicts: string[];
};

function scoreFromDistance(a: number, b: number, maxDistance: number) {
  const d = Math.abs(a - b);
  return clamp(1 - d / maxDistance, 0, 1);
}

function scoreBoolCompat(a: boolean, b: boolean) {
  return a === b ? 1 : 0.45;
}

function scoreSleepCompat(
  a: StudentProfile["lifestyle"]["sleepSchedule"],
  b: Roommate["lifestyle"]["sleepSchedule"],
) {
  const map = { early_bird: 0, balanced: 0.5, night_owl: 1 } as const;
  return scoreFromDistance(map[a], map[b], 1);
}

function scoreFoodCompat(
  a: StudentProfile["lifestyle"]["foodPreference"],
  b: Roommate["lifestyle"]["foodPreference"],
) {
  if (a === "no_pref" || b === "no_pref") return 0.9;
  if (a === b) return 1;
  // veg/vegan mismatches tend to matter more
  if ((a === "veg" || a === "vegan") && b === "non_veg") return 0.45;
  if ((b === "veg" || b === "vegan") && a === "non_veg") return 0.45;
  return 0.75;
}

function scoreBudgetCompat(
  budgetMin: number,
  budgetMax: number,
  otherMin: number,
  otherMax: number,
) {
  const overlap = Math.max(0, Math.min(budgetMax, otherMax) - Math.max(budgetMin, otherMin));
  const span = Math.max(budgetMax, otherMax) - Math.min(budgetMin, otherMin);
  if (span <= 0) return 1;
  return clamp(overlap / span, 0, 1);
}

export function computeRoommateCompatibility(
  me: StudentProfile,
  rm: Roommate,
): CompatibilityResult {
  const dims: CompatibilityDimensions = {
    cleanliness: round(scoreFromDistance(me.lifestyle.cleanliness, rm.lifestyle.cleanliness, 4) * 100, 0),
    sleep: round(scoreSleepCompat(me.lifestyle.sleepSchedule, rm.lifestyle.sleepSchedule) * 100, 0),
    social: round(scoreFromDistance(me.lifestyle.socialLevel, rm.lifestyle.socialLevel, 4) * 100, 0),
    study: round(scoreFromDistance(
      me.lifestyle.studySchedule === "late_night" ? 5 : me.lifestyle.studySchedule === "morning" ? 2 : 3,
      rm.lifestyle.studyHabits,
      4,
    ) * 100, 0),
    food: round(scoreFoodCompat(me.lifestyle.foodPreference, rm.lifestyle.foodPreference) * 100, 0),
    budget: round(
      scoreBudgetCompat(me.accommodation.budgetMin, me.accommodation.budgetMax, rm.budgetRange.min, rm.budgetRange.max) * 100,
      0,
    ),
    lifestyle: round(
      mean([
        scoreBoolCompat(me.lifestyle.smoking, rm.lifestyle.smoking),
        scoreBoolCompat(me.lifestyle.drinking, rm.lifestyle.drinking),
        scoreFromDistance(me.lifestyle.noiseTolerance, rm.lifestyle.noiseTolerance, 4),
      ]) * 100,
      0,
    ),
  };

  // Weighted score emphasizing “deal-breaker” dimensions.
  const weighted =
    dims.cleanliness * 0.16 +
    dims.sleep * 0.16 +
    dims.study * 0.16 +
    dims.social * 0.12 +
    dims.food * 0.1 +
    dims.budget * 0.18 +
    dims.lifestyle * 0.12;

  const score = round(clamp(weighted, 0, 100), 0);

  const conflicts: string[] = [];
  if (dims.sleep < 55) conflicts.push("Potential mismatch in sleep schedule.");
  if (dims.cleanliness < 55) conflicts.push("Different expectations around cleanliness.");
  if (dims.social < 50) conflicts.push("Different social energy (introvert/extrovert mismatch).");
  if (dims.food < 55) conflicts.push("Food preference mismatch may need coordination.");
  if (dims.budget < 55) conflicts.push("Budget ranges don’t overlap much.");
  if (me.lifestyle.smoking !== rm.lifestyle.smoking) conflicts.push("Smoking preference mismatch.");

  const best = Object.entries(dims)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([k]) => k);

  const explanation =
    score >= 85
      ? `High match — aligned on ${best.join(" and ")} with low friction habits.`
      : score >= 70
        ? `Strong match — good alignment on ${best.join(" and ")} with a few manageable differences.`
        : score >= 55
          ? `Moderate match — some alignment, but you may need clear house rules early.`
          : `Low match — key lifestyle differences could create daily friction.`;

  return { score, dimensions: dims, explanation, conflicts };
}

