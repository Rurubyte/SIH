"use client";

import { create } from "zustand";
import type { StudentProfile } from "@/types";
import { generateAIProfile } from "@/services/aiProfile";

type ProfileState = {
  profile: StudentProfile | null;
  onboardingCompleted: boolean;
  setProfile: (p: StudentProfile) => void;
  completeOnboarding: (draft: Omit<StudentProfile, "ai">) => StudentProfile;
  updateSlices: (partial: {
    basic?: Partial<StudentProfile["basic"]>;
    accommodation?: Partial<StudentProfile["accommodation"]>;
    lifestyle?: Partial<StudentProfile["lifestyle"]>;
    freeText?: string;
  }) => void;
  reset: () => void;
};

export const useProfileStore = create<ProfileState>((set, get) => ({
  profile: null,
  onboardingCompleted: false,
  setProfile(profile) {
    set({ profile, onboardingCompleted: true });
  },
  completeOnboarding(draft) {
    const ai = generateAIProfile(draft);
    const full: StudentProfile = { ...draft, ai };
    set({ profile: full, onboardingCompleted: true });
    return full;
  },
  updateSlices(partial) {
    const p = get().profile;
    if (!p) return;
    const draft: Omit<StudentProfile, "ai"> = {
      id: p.id,
      createdAt: p.createdAt,
      basic: partial.basic ? { ...p.basic, ...partial.basic } : p.basic,
      accommodation: partial.accommodation
        ? { ...p.accommodation, ...partial.accommodation }
        : p.accommodation,
      lifestyle: partial.lifestyle ? { ...p.lifestyle, ...partial.lifestyle } : p.lifestyle,
      freeText: partial.freeText ?? p.freeText,
    };
    const ai = generateAIProfile(draft);
    set({ profile: { ...draft, ai }, onboardingCompleted: true });
  },
  reset() {
    set({ profile: null, onboardingCompleted: false });
  },
}));

