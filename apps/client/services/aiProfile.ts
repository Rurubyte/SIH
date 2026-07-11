import type { AIProfile, LifestyleProfile, StudentProfile } from "@/types";
import { clamp } from "@/utils/math";

function tagIf(cond: boolean, tag: string, tags: string[]) {
  if (cond) tags.push(tag);
}

export function generateAIProfile(input: Omit<StudentProfile, "ai">): AIProfile {
  const tags: string[] = [];
  const l = input.lifestyle;

  tagIf(l.sleepSchedule === "night_owl", "Night Owl", tags);
  tagIf(l.sleepSchedule === "early_bird", "Early Bird", tags);
  tagIf(l.cleanliness >= 4, "Clean Spaces", tags);
  tagIf(l.socialLevel >= 4, "Social Energy", tags);
  tagIf(l.socialLevel <= 2, "Quiet Focus", tags);
  tagIf(l.studySchedule === "late_night", "Late-night Study", tags);
  tagIf(l.studySchedule === "morning", "Morning Study", tags);
  tagIf(l.noiseTolerance <= 2, "Low Noise", tags);
  tagIf(l.noiseTolerance >= 4, "Noise OK", tags);
  tagIf(input.accommodation.mustHaveAmenities.includes("NearbyGym"), "Gym Nearby", tags);
  tagIf(input.accommodation.mustHaveAmenities.includes("StudyFriendly"), "Study Friendly", tags);
  tagIf(input.accommodation.mustHaveAmenities.includes("QuietEnvironment"), "Quiet Environment", tags);

  const archetype = pickArchetype(l, input.freeText);

  const preferenceVector: Record<string, number> = {
    cleanliness: (l.cleanliness - 1) / 4,
    social: (l.socialLevel - 1) / 4,
    noise: (l.noiseTolerance - 1) / 4,
    routine:
      l.sleepSchedule === "early_bird" ? 0.8 : l.sleepSchedule === "balanced" ? 0.6 : 0.45,
    study:
      l.studySchedule === "late_night"
        ? 0.85
        : l.studySchedule === "morning"
          ? 0.7
          : l.studySchedule === "evening"
            ? 0.6
            : 0.55,
    budget: clamp((input.accommodation.budgetMax - 7000) / 23000, 0, 1),
  };

  const summary = buildSummary(input, archetype, tags);
  return { archetype, tags: Array.from(new Set(tags)).slice(0, 9), summary, preferenceVector };
}

function pickArchetype(l: LifestyleProfile, freeText: string): AIProfile["archetype"] {
  const txt = freeText.toLowerCase();
  const mentionsQuiet = /quiet|peace|calm|silent/.test(txt);
  const mentionsGym = /gym|workout|fitness|run|yoga/.test(txt);
  const mentionsSocial = /friends|hang|party|social|community/.test(txt);
  const mentionsCoding = /code|coding|dev|developer|programming/.test(txt);

  if (l.socialLevel <= 2 && (mentionsQuiet || l.noiseTolerance <= 2)) return "Quiet High-Achiever";
  if (l.studySchedule === "late_night" && (mentionsCoding || l.studySchedule === "late_night"))
    return "Focused Independent Student";
  if (l.socialLevel >= 4 || mentionsSocial) return "Social Co-Liver";
  if (mentionsGym) return "Health & Routine Builder";
  return "Balanced Explorer";
}

function buildSummary(
  input: Omit<StudentProfile, "ai">,
  archetype: AIProfile["archetype"],
  tags: string[],
) {
  const budget = `${Math.round(input.accommodation.budgetMin / 1000)}–${Math.round(
    input.accommodation.budgetMax / 1000,
  )}k`;
  const topTags = tags.slice(0, 4).join(" • ");
  return `${archetype}. ${input.basic.city} student with a ${budget} budget range. ${topTags}${
    topTags ? "." : ""
  }`;
}

