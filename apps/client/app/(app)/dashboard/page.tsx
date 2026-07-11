"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { useDataStore } from "@/stores/dataStore";
import { computeBalances, monthlySpend } from "@/services/expenseMath";
import { cn } from "@/lib/utils";
import { LivingProfilePanel } from "@/components/dashboard/LivingProfilePanel";

const cardSurface =
  "rounded-md border border-neutral-200 bg-white p-5 shadow-sm transition-all duration-200 hover:border-neutral-300 hover:shadow-md";

export default function DashboardPage() {
  const expenses = useDataStore((s) => s.expenses);
  const tickets = useDataStore((s) => s.maintenanceTickets);
  const shortlist = useDataStore((s) => s.shortlistRoommateIds);
  const posts = useDataStore((s) => s.communityPosts);

  const monthISO = new Date().toISOString().slice(0, 7);
  const spend = monthlySpend(expenses, monthISO);
  const balances = computeBalances(expenses);
  const timeline = [
    ...expenses.slice(0, 3).map((e) => ({
      at: e.createdAt,
      label: `Expense • ${e.title} (${e.category})`,
      tone: "primary" as const,
    })),
    ...tickets.slice(0, 3).map((t) => ({
      at: t.createdAt,
      label: `Maintenance • ${t.title} (${t.status})`,
      tone: t.priority === "critical" ? ("error" as const) : ("primary" as const),
    })),
    ...posts.slice(0, 2).map((p) => ({
      at: p.createdAt,
      label: `Community • ${p.title}`,
      tone: "success" as const,
    })),
  ]
    .sort((a, b) => +new Date(b.at) - +new Date(a.at))
    .slice(0, 7);

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-4 pb-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-md border border-neutral-200 bg-white shadow-sm">
              <Sparkles className="h-4 w-4 text-primary-600" aria-hidden />
            </span>
            <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
              Dashboard
            </h1>
          </div>
          <p className="mt-2 text-sm text-neutral-500">
            Your co-living overview — expenses, maintenance, and recent activity.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/matching" className={cn(buttonVariants({ size: "md" }))}>
            Explore matches
            <ArrowRight className="ml-2 h-4 w-4" aria-hidden />
          </Link>
          <Link href="/accommodations" className={cn(buttonVariants({ variant: "outline", size: "md" }))}>
            Find rooms
          </Link>
        </div>
      </div>

      <LivingProfilePanel />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className={cn(cardSurface)}>
          <p className="text-sm text-neutral-500">Spend this month</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-neutral-900">
            ₹{Math.round(spend)}
          </p>
        </div>
        <div className={cn(cardSurface)}>
          <p className="text-sm text-neutral-500">Active tickets</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-neutral-900">
            {tickets.length}
          </p>
        </div>
        <div className={cn(cardSurface)}>
          <p className="text-sm text-neutral-500">Shortlisted</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-neutral-900">
            {shortlist.length}
          </p>
        </div>
        <div className={cn(cardSurface)}>
          <p className="text-sm text-neutral-500">Community posts</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-neutral-900">
            {posts.length}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="px-4 pt-4">
            <h2 className="text-lg font-semibold text-neutral-900">Balances</h2>
            <p className="mt-1 text-sm text-neutral-500">Who owes whom this period.</p>
          </div>
          <div className="space-y-2 px-4 pb-4 pt-2">
            {balances.slice(0, 5).map((b) => (
              <div
                key={b.profileId}
                className="flex items-center justify-between rounded-md border border-neutral-100 px-3 py-2 text-sm"
              >
                <span className="text-neutral-600">{b.profileId}</span>
                <span
                  className={cn(
                    "tabular-nums font-medium",
                    b.net >= 0 ? "text-success-dark" : "text-error-dark",
                  )}
                >
                  {b.net >= 0 ? "+" : ""}₹{Math.round(b.net)}
                </span>
              </div>
            ))}
          </div>
          <div className="border-t border-neutral-100 px-4 py-4">
            <Link href="/expenses" className={cn(buttonVariants({ variant: "outline", size: "md" }), "w-full")}>
              Open expenses
            </Link>
          </div>
        </Card>

        <Card>
          <div className="px-4 pt-4">
            <h2 className="text-lg font-semibold text-neutral-900">Maintenance</h2>
            <p className="mt-1 text-sm text-neutral-500">Ticket mix</p>
          </div>
          <div className="space-y-3 px-4 pb-4 text-sm">
            <div className="flex justify-between">
              <span className="text-neutral-600">Critical</span>
              <span className="font-medium tabular-nums text-error-dark">
                {tickets.filter((t) => t.priority === "critical" && t.status !== "Resolved").length}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">In progress</span>
              <span className="font-medium tabular-nums text-primary-700">
                {tickets.filter((t) => t.status === "In Progress").length}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">Resolved</span>
              <span className="font-medium tabular-nums text-success-dark">
                {tickets.filter((t) => t.status === "Resolved").length}
              </span>
            </div>
          </div>
          <div className="border-t border-neutral-100 px-4 py-4">
            <Link href="/maintenance" className={cn(buttonVariants({ variant: "outline", size: "md" }), "w-full")}>
              Track tickets
            </Link>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <div className="flex items-start justify-between gap-4 px-4 pt-4">
            <div>
              <h2 className="text-lg font-semibold text-neutral-900">Shortlist</h2>
              <p className="mt-1 text-sm text-neutral-500">
                {shortlist.length} roommate{shortlist.length === 1 ? "" : "s"} saved for comparison.
              </p>
            </div>
            <Link href="/matching" className={cn(buttonVariants({ size: "md" }))}>
              Review
            </Link>
          </div>
        </Card>

        <Card>
          <div className="px-4 pt-4">
            <h2 className="text-lg font-semibold text-neutral-900">Insight</h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-500">
              Shared utilities often spike when AC schedules drift. Agreeing on quiet hours and a simple AC rota
              usually lowers monthly surprises.
            </p>
          </div>
        </Card>
      </div>

      <Card>
        <div className="px-4 pt-4">
          <h2 className="text-lg font-semibold text-neutral-900">Recent activity</h2>
        </div>
        <div className="space-y-2 px-4 pb-4">
          {timeline.map((x, idx) => (
            <div
              key={`${x.label}_${idx}`}
              className="flex items-center justify-between rounded-md border border-neutral-100 px-3 py-2 text-sm"
            >
              <div className="flex items-center gap-2 text-neutral-700">
                <span
                  className={cn(
                    "h-2 w-2 shrink-0 rounded-full",
                    x.tone === "error"
                      ? "bg-error-base"
                      : x.tone === "success"
                        ? "bg-success-base"
                        : "bg-primary-500",
                  )}
                  aria-hidden
                />
                {x.label}
              </div>
              <time className="text-xs tabular-nums text-neutral-400" dateTime={x.at}>
                {new Date(x.at).toLocaleString()}
              </time>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
