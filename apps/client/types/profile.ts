import type { Amenity, City, Gender, ID } from "./core";

export type SleepSchedule = "early_bird" | "balanced" | "night_owl";
export type CleanlinessLevel = 1 | 2 | 3 | 4 | 5;
export type SocialLevel = 1 | 2 | 3 | 4 | 5;
export type NoiseTolerance = 1 | 2 | 3 | 4 | 5;
export type StudySchedule = "morning" | "evening" | "late_night" | "flexible";
export type FoodPreference = "veg" | "non_veg" | "eggetarian" | "vegan" | "no_pref";

export type BasicInfo = {
  name: string;
  age: number;
  gender: Gender;
  university: string;
  city: City;
  course: string;
  relocationDurationMonths: number;
};

export type AccommodationPreferences = {
  budgetMin: number;
  budgetMax: number;
  occupancy: 1 | 2 | 3;
  mustHaveAmenities: Amenity[];
  niceToHaveAmenities: Amenity[];
};

export type LifestyleProfile = {
  sleepSchedule: SleepSchedule;
  cleanliness: CleanlinessLevel;
  smoking: boolean;
  drinking: boolean;
  foodPreference: FoodPreference;
  socialLevel: SocialLevel;
  gamingHabits: "never" | "sometimes" | "often";
  guestFrequency: "rare" | "sometimes" | "often";
  introvertExtrovert: 1 | 2 | 3 | 4 | 5;
  studySchedule: StudySchedule;
  noiseTolerance: NoiseTolerance;
};

export type AIProfile = {
  archetype:
    | "Focused Independent Student"
    | "Social Co-Liver"
    | "Quiet High-Achiever"
    | "Balanced Explorer"
    | "Health & Routine Builder";
  tags: string[];
  summary: string;
  preferenceVector: Record<string, number>;
};

export type StudentProfile = {
  id: ID;
  createdAt: string;
  basic: BasicInfo;
  accommodation: AccommodationPreferences;
  lifestyle: LifestyleProfile;
  freeText: string;
  ai: AIProfile;
};

