"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app/AppShell";
import { useProfileStore } from "@/stores/profileStore";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const profile = useProfileStore((s) => s.profile);

  useEffect(() => {
    if (profile === null) {
      router.replace("/onboarding");
    }
  }, [profile, router]);

  if (profile === null) return null;

  return <AppShell>{children}</AppShell>;
}
