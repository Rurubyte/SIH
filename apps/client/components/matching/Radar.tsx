"use client";

export type RadarDatum = { key: string; value: number };

export function CompatibilityRadar({ data }: { data: RadarDatum[] }) {
  return (
    <ul className="space-y-2">
      {data.map((row) => (
        <li key={row.key}>
          <div className="flex items-center justify-between text-xs text-neutral-500">
            <span>{row.key}</span>
            <span>{row.value}%</span>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-indigo-400/70"
              style={{ width: `${Math.min(100, Math.max(0, row.value))}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
