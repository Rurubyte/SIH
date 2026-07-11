import type { Accommodation, StudentProfile } from "@/types";
import { clamp, mean, round } from "@/utils/math";

export type PropertyMatchBreakdown = {
  budgetFit: number;
  lifestyleFit: number;
  studyCompatibility: number;
  quietScore: number;
  amenityMatch: number;
  occupancyFit: number;
  niceToHaveBonus: number;
  lifestyleSignal: number;
  total: number;
  explanation: string;
};

function scoreBudget(budgetMin: number, budgetMax: number, price: number) {
  if (price >= budgetMin && price <= budgetMax) return 1;
  const dist = price < budgetMin ? budgetMin - price : price - budgetMax;
  return clamp(1 - dist / Math.max(3500, budgetMax * 0.35), 0, 1);
}

function scoreAmenityMatch(required: string[], actual: string[]) {
  if (required.length === 0) return 0.88;
  const hit = required.filter((a) => actual.includes(a)).length;
  return clamp(hit / required.length, 0, 1);
}

function occupancyFit(meOccupancy: 1 | 2 | 3, accOccupancy: number) {
  const diff = Math.abs(meOccupancy - accOccupancy);
  if (diff === 0) return 1;
  if (diff === 1) return 0.82;
  return 0.64;
}

function niceToHaveScore(nice: string[], amenities: string[]) {
  if (nice.length === 0) return 0;
  const hit = nice.filter((a) => amenities.includes(a)).length;
  return clamp(hit / nice.length, 0, 1);
}

export function computeAccommodationMatch(
  me: StudentProfile,
  acc: Accommodation,
): PropertyMatchBreakdown {
  const budgetFit = scoreBudget(me.accommodation.budgetMin, me.accommodation.budgetMax, acc.pricePerMonth);

  const amenityMatch = scoreAmenityMatch(me.accommodation.mustHaveAmenities, acc.amenities);

  const wantsQuiet = me.accommodation.mustHaveAmenities.includes("QuietEnvironment");
  const prefersQuietSignals = wantsQuiet || me.lifestyle.studySchedule === "late_night" || me.lifestyle.noiseTolerance <= 2;
  const quietScore = prefersQuietSignals
    ? acc.amenities.includes("QuietEnvironment")
      ? 1
      : me.lifestyle.noiseTolerance >= 4
        ? 0.75
        : 0.55
    : 0.92;

  const wantsStudyBoot =
    me.lifestyle.studySchedule !== "flexible" || me.accommodation.mustHaveAmenities.includes("StudyFriendly");
  let studyCompatibility = wantsStudyBoot
    ? acc.amenities.includes("StudyFriendly")
      ? 1
      : 0.62
    : 0.88;

  if (me.lifestyle.studySchedule === "late_night" && studyCompatibility < 1) studyCompatibility *= 0.92;

  const lifestyleSignal = mean([
    me.lifestyle.cleanliness >= 4 ? (acc.amenities.includes("Laundry") ? 0.95 : 0.82) : 0.84,
    me.lifestyle.socialLevel <= 2 ? (quietScore >= 0.85 ? 0.95 : 0.74) : 0.82,
    me.lifestyle.foodPreference === "veg"
      ? acc.amenities.includes("FoodIncluded")
        ? 0.88
        : 0.8
      : 0.88,
    me.accommodation.mustHaveAmenities.includes("TransportAccess")
      ? acc.amenities.includes("TransportAccess")
        ? 0.94
        : 0.7
      : 0.88,
    me.accommodation.mustHaveAmenities.includes("NearbyGym")
      ? acc.amenities.includes("NearbyGym")
        ? 0.93
        : 0.65
      : 0.88,
    me.accommodation.mustHaveAmenities.includes("WiFi")
      ? acc.amenities.includes("WiFi")
        ? 0.94
        : 0.6
      : 0.86,
  ]);

  const occupancyScore = occupancyFit(me.accommodation.occupancy, acc.occupancy);

  const niceBonus = niceToHaveScore(me.accommodation.niceToHaveAmenities, acc.amenities);

  const lifestyleFit =
    mean([
      me.lifestyle.noiseTolerance <= 2 ? quietScore : 0.92,
      me.lifestyle.cleanliness >= 4 ? 0.92 : 0.85,
      me.lifestyle.socialLevel <= 2 ? (quietScore > 0.75 ? 0.95 : 0.68) : 0.82,
      lifestyleSignal,
    ]);

  let totalWeighted =
    budgetFit * 0.24 +
    amenityMatch * 0.26 +
    quietScore * 0.08 +
    studyCompatibility * 0.1 +
    lifestyleFit * 0.08 +
    lifestyleSignal * 0.12 +
    occupancyScore * 0.06 +
    niceBonus * 0.06;

  /** Night study rhythm + crowded housing mismatch */
  if (me.lifestyle.studySchedule === "late_night" && !acc.amenities.includes("QuietEnvironment")) totalWeighted *= 0.96;

  const totalPct = round(clamp(totalWeighted, 0, 1) * 100, 0);

  const reasons: string[] = [];
  if (budgetFit >= 0.9) reasons.push("fits your stated budget envelope");
  else if (budgetFit >= 0.74) reasons.push("budget with light stretch");
  else reasons.push("price above comfort band");
  if (amenityMatch >= 0.9) reasons.push("must-have amenities overlap");
  if (studyCompatibility >= 0.9) reasons.push("study-friendly cues");
  if (quietScore >= 0.9) reasons.push("quiet-aligned");
  if (niceBonus >= 0.66) reasons.push("nice-to-have bonuses");
  if (occupancyScore >= 0.95) reasons.push("sharing style match");

  const explanation = `${totalPct}% match — prioritized from your onboarding signals: ${reasons.slice(0, 4).join("; ")}.`;

  return {
    budgetFit: round(budgetFit * 100, 0),
    lifestyleFit: round(lifestyleFit * 100, 0),
    studyCompatibility: round(studyCompatibility * 100, 0),
    quietScore: round(quietScore * 100, 0),
    amenityMatch: round(amenityMatch * 100, 0),
    occupancyFit: round(occupancyScore * 100, 0),
    niceToHaveBonus: round(niceBonus * 100, 0),
    lifestyleSignal: round(lifestyleSignal * 100, 0),
    total: totalPct,
    explanation,
  };
}
