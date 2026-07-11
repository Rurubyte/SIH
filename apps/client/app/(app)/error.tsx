"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function AppRouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("App route error:", error);
  }, [error]);

  return (
    <div className="p-4">
      <div className="rounded-md border border-neutral-200 bg-white p-6 shadow-sm text-neutral-900">
        <h2 className="text-xl font-semibold">This page crashed</h2>
        <p className="mt-2 text-sm text-neutral-500">
          We hit a runtime issue in this route. Retry without losing app state.
        </p>
        <Button onClick={reset} className="mt-4 ">
          Retry route
        </Button>
      </div>
    </div>
  );
}

