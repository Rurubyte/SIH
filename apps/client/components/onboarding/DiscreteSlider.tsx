"use client";

import * as React from "react";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { clamp } from "@/utils/math";

type Props = {
  label: string;
  hint?: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onCommit: (n: number) => void;
};

export function DiscreteSlider({ label, hint, min, max, step = 1, value, onCommit }: Props) {
  const safe = clamp(Math.round(Number(value)), min, max);
  const tuple = React.useMemo(() => [safe] as [number], [safe]);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <div>
          <Label>{label}</Label>
          {hint ? <div className="mt-1 text-xs text-neutral-500">{hint}</div> : null}
        </div>
        <span className="tabular-nums text-sm font-semibold text-neutral-900">{safe}</span>
      </div>
      <Slider
        min={min}
        max={max}
        step={step}
        value={tuple}
        onValueChange={(raw) => {
          const inner = typeof raw === "number" ? raw : Array.isArray(raw) ? Number(raw[0]) : safe;
          onCommit(clamp(Math.round(inner), min, max));
        }}
      />
    </div>
  );
}
