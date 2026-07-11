"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Amenity, City, Gender, StudentProfile } from "@/types";

export type Step = 1 | 2 | 3 | 4 | 5;

export type OnboardingPersisted = {
  step: Step;
  name: string;
  age: number;
  gender: Gender;
  university: string;
  city: City;
  course: string;
  durationMonths: number;
  budgetMin: number;
  budgetMax: number;
  occupancy: 1 | 2 | 3;
  mustHave: Amenity[];
  niceToHave: Amenity[];
  sleep: StudentProfile["lifestyle"]["sleepSchedule"];
  cleanliness: StudentProfile["lifestyle"]["cleanliness"];
  smoking: boolean;
  drinking: boolean;
  food: StudentProfile["lifestyle"]["foodPreference"];
  social: StudentProfile["lifestyle"]["socialLevel"];
  gaming: StudentProfile["lifestyle"]["gamingHabits"];
  guests: StudentProfile["lifestyle"]["guestFrequency"];
  introExtro: StudentProfile["lifestyle"]["introvertExtrovert"];
  studySchedule: StudentProfile["lifestyle"]["studySchedule"];
  noiseTol: StudentProfile["lifestyle"]["noiseTolerance"];
  freeText: string;
  quietStrict: boolean;
  gymWalkingDistance: boolean;
};

const DEFAULT_PERSISTED: OnboardingPersisted = {
  step: 1,
  name: "Student",
  age: 20,
  gender: "prefer_not_to_say",
  university: "DTU",
  city: "Delhi",
  course: "B.Tech",
  durationMonths: 12,
  budgetMin: 10000,
  budgetMax: 16000,
  occupancy: 2,
  mustHave: ["WiFi", "StudyFriendly"],
  niceToHave: ["QuietEnvironment", "NearbyGym"],
  sleep: "balanced",
  cleanliness: 4,
  smoking: false,
  drinking: false,
  food: "no_pref",
  social: 3,
  gaming: "sometimes",
  guests: "sometimes",
  introExtro: 3,
  studySchedule: "evening",
  noiseTol: 3,
  freeText: "I enjoy coding late at night and prefer peaceful environments.",
  quietStrict: true,
  gymWalkingDistance: true,
};

export type OnboardingStore = OnboardingPersisted & {
  setStep: (step: Step) => void;
  patch: (partial: Partial<OnboardingPersisted>) => void;
  toggleAmenityMust: (id: Amenity) => void;
  toggleAmenityNice: (id: Amenity) => void;
  resetWizard: () => void;
  toDraft: (opts: {
    quietFollowup: boolean;
    gymFollowup: boolean;
  }) => Omit<StudentProfile, "ai">;
};

function toggleList(list: Amenity[], value: Amenity): Amenity[] {
  return list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
}

export const useOnboardingStore = create<OnboardingStore>()(
  persist(
    (set, get) => ({
      ...DEFAULT_PERSISTED,

      setStep(step) {
        set({ step });
      },

      patch(partial) {
        set((s) => ({ ...s, ...partial }));
      },

      toggleAmenityMust(id) {
        set((s) => ({ ...s, mustHave: toggleList(s.mustHave, id) }));
      },

      toggleAmenityNice(id) {
        set((s) => ({ ...s, niceToHave: toggleList(s.niceToHave, id) }));
      },

      resetWizard() {
        set(() => ({ ...DEFAULT_PERSISTED }));
      },

      toDraft(opts) {
        const s = get();
        const now = new Date().toISOString();
        return {
          id: "me",
          createdAt: now,
          basic: {
            name: s.name,
            age: s.age,
            gender: s.gender,
            university: s.university,
            city: s.city,
            course: s.course,
            relocationDurationMonths: s.durationMonths,
          },
          accommodation: {
            budgetMin: s.budgetMin,
            budgetMax: s.budgetMax,
            occupancy: s.occupancy,
            mustHaveAmenities: s.mustHave,
            niceToHaveAmenities: s.niceToHave,
          },
          lifestyle: {
            sleepSchedule: s.sleep,
            cleanliness: s.cleanliness,
            smoking: s.smoking,
            drinking: s.drinking,
            foodPreference: s.food,
            socialLevel: s.social,
            gamingHabits: s.gaming,
            guestFrequency: s.guests,
            introvertExtrovert: s.introExtro,
            studySchedule: s.studySchedule,
            noiseTolerance: s.noiseTol,
          },
          freeText: [
            s.freeText,
            opts.quietFollowup ? `Quietness strict: ${s.quietStrict ? "Yes" : "Flexible"}` : null,
            opts.gymFollowup ? `Gym walking distance: ${s.gymWalkingDistance ? "Yes" : "Flexible"}` : null,
          ]
            .filter(Boolean)
            .join(". "),
        };
      },
    }),
    {
      name: "roomvaasi-onboarding",
      partialize: (s): OnboardingPersisted => ({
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
      }),
    },
  ),
);
