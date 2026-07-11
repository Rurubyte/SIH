"use client";

import { useMemo, useState } from "react";
import { Plus, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useDataStore } from "@/stores/dataStore";
import { computeBalances } from "@/services/expenseMath";
import type { Expense, ExpenseCategory } from "@/types";

function CategorySpendBars({ rows }: { rows: { name: string; value: number }[] }) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <ul className="mt-3 space-y-2">
      {rows.slice(0, 6).map((r) => (
        <li key={r.name}>
          <div className="flex justify-between text-xs text-neutral-500">
            <span>{r.name}</span>
            <span>₹{Math.round(r.value)}</span>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-neutral-100">
            <div
              className="h-full rounded-full bg-primary-400"
              style={{ width: `${(r.value / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

function DailySpendRows({ rows }: { rows: { date: string; value: number }[] }) {
  const max = Math.max(...rows.map((d) => d.value), 1);
  return (
    <ul className="mt-3 space-y-2">
      {rows.map((d) => (
        <li key={d.date} className="flex items-center gap-3 text-sm">
          <span className="w-10 shrink-0 text-neutral-500">{d.date}</span>
          <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-neutral-100">
            <div
              className="h-full rounded-full bg-primary-300"
              style={{ width: `${(d.value / max) * 100}%` }}
            />
          </div>
          <span className="w-14 shrink-0 text-right text-neutral-800">
            ₹{Math.round(d.value)}
          </span>
        </li>
      ))}
    </ul>
  );
}

const categories: ExpenseCategory[] = [
  "Rent",
  "Electricity",
  "Water",
  "Groceries",
  "Internet",
  "CookingGas",
  "HouseHelp",
  "Repairs",
  "Other",
];

function rupee(n: number) {
  return `₹${Math.round(n)}`;
}

export default function ExpensesPage() {
  const expenses = useDataStore((s) => s.expenses);
  const addExpense = useDataStore((s) => s.addExpense);
  const toggleSettled = useDataStore((s) => s.toggleExpenseSettled);

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("Electricity bill");
  const [category, setCategory] = useState<ExpenseCategory>("Electricity");
  const [amount, setAmount] = useState(1200);
  const [paidBy, setPaidBy] = useState("me");
  const [splitMethod, setSplitMethod] = useState<Expense["splitMethod"]>("equal");
  const [participants, setParticipants] = useState<string[]>(["me", "rm_aarav", "rm_aisha"]);
  const [percentSplit, setPercentSplit] = useState<Record<string, number>>({
    me: 40,
    rm_aarav: 30,
    rm_aisha: 30,
  });
  const [customSplit, setCustomSplit] = useState<Record<string, number>>({
    me: 500,
    rm_aarav: 400,
    rm_aisha: 300,
  });

  const balances = useMemo(() => computeBalances(expenses), [expenses]);

  const categorySpend = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of expenses) map.set(e.category, (map.get(e.category) ?? 0) + e.amount);
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [expenses]);

  const daily = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of expenses) {
      const key = new Date(e.createdAt).toISOString().slice(0, 10);
      map.set(key, (map.get(key) ?? 0) + e.amount);
    }
    return Array.from(map.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-10)
      .map(([date, value]) => ({ date: date.slice(5), value }));
  }, [expenses]);

  const aiInsight = useMemo(() => {
    const elec = categorySpend.find((x) => x.name === "Electricity")?.value ?? 0;
    const groc = categorySpend.find((x) => x.name === "Groceries")?.value ?? 0;
    if (elec > groc) return "Electricity is leading spend. Try a shared AC/fan schedule + meter check.";
    if (groc > 1500) return "Groceries are high. Consider weekly planning + shared staples list to reduce waste.";
    return "Spending looks balanced. Keep using custom splits for fairness.";
  }, [categorySpend]);

  const roommateIds = useMemo(() => {
    const ids = new Set<string>(["me"]);
    for (const e of expenses) for (const p of e.participants) ids.add(p.profileId);
    return Array.from(ids);
  }, [expenses]);

  function toggleParticipant(id: string) {
    setParticipants((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  }

  function save() {
    if (!title.trim()) return;
    if (amount <= 0) return;
    const ids = participants.length ? participants : ["me"];

    const owesEach = Math.round((amount / ids.length) * 100) / 100;

    const pctTotal = ids.reduce((sum, pid) => sum + (percentSplit[pid] ?? 0), 0);
    const pctNorm = pctTotal > 0 ? pctTotal : 100;

    const customTotal = ids.reduce((sum, pid) => sum + (customSplit[pid] ?? 0), 0);
    const customScale = customTotal > 0 ? amount / customTotal : 1;

    const participantRows = ids.map((pid) => ({
      profileId: pid,
      paid: pid === paidBy ? amount : 0,
      owes:
        splitMethod === "equal"
          ? owesEach
          : splitMethod === "percentage"
            ? (amount * ((percentSplit[pid] ?? 0) / pctNorm))
            : (customSplit[pid] ?? 0) * customScale,
    }));

    addExpense({
      title,
      category,
      amount,
      paidByProfileId: paidBy,
      participants: participantRows,
      splitMethod,
      settled: false,
    });
    setOpen(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-md border border-neutral-200 bg-white shadow-sm">
              <Sparkles className="h-4 w-4 text-primary-600" />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">Expenses</h1>
          </div>
          <p className="mt-2 text-sm text-neutral-500">
            Live splits and balances with simple spend summaries — no heavyweight charts.
          </p>
        </div>

        <div className="flex gap-2">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger className={cn(buttonVariants({ size: "sm" }))}>
              <Plus className="mr-2 h-4 w-4" /> Add expense
            </DialogTrigger>
            <DialogContent className="border-neutral-200 bg-white text-neutral-900 shadow-xl">
              <DialogHeader>
                <DialogTitle>Add expense</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label className="text-neutral-700">Title</Label>
                  <Input value={title} onChange={(e) => setTitle(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label className="text-neutral-700">Category</Label>
                  <Select value={category} onValueChange={(v) => setCategory(v as ExpenseCategory)}>
                    <SelectTrigger className="border-neutral-200 bg-neutral-50">
                      <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent className="border-neutral-200 bg-white text-neutral-900">
                      {categories.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-neutral-700">Amount (₹)</Label>
                  <Input
                    inputMode="numeric"
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value || 0))}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-neutral-700">Paid by</Label>
                  <Select value={paidBy} onValueChange={(v) => setPaidBy(v ?? "me")}>
                    <SelectTrigger className="border-neutral-200 bg-neutral-50">
                      <SelectValue placeholder="Paid by" />
                    </SelectTrigger>
                    <SelectContent className="border-neutral-200 bg-white text-neutral-900">
                      {roommateIds.map((id) => (
                        <SelectItem key={id} value={id}>
                          {id}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-neutral-700">Split method</Label>
                  <Select value={splitMethod} onValueChange={(v) => setSplitMethod(v as Expense["splitMethod"])}>
                    <SelectTrigger className="border-neutral-200 bg-neutral-50">
                      <SelectValue placeholder="Split method" />
                    </SelectTrigger>
                    <SelectContent className="border-neutral-200 bg-white text-neutral-900">
                      <SelectItem value="equal">Equal</SelectItem>
                      <SelectItem value="percentage">Percentage</SelectItem>
                      <SelectItem value="custom">Custom</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <Label className="text-neutral-700">Participants</Label>
                  <div className="flex flex-wrap gap-2">
                    {roommateIds.map((id) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => toggleParticipant(id)}
                        className={`rounded-full border px-3 py-1.5 text-xs transition ${
                          participants.includes(id)
                            ? "border-primary-200 bg-primary-50 text-primary-700"
                            : "border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50"
                        }`}
                      >
                        {id}
                      </button>
                    ))}
                  </div>
                </div>

                {splitMethod === "percentage" && (
                  <div className="space-y-2 sm:col-span-2">
                    <Label className="text-neutral-700">Percentage split</Label>
                    <div className="space-y-2">
                      {participants.map((pid) => (
                        <div
                          key={pid}
                          className="flex items-center justify-between rounded-md border border-neutral-200 bg-neutral-50 p-3"
                        >
                          <div className="text-sm text-neutral-800">{pid}</div>
                          <div className="flex items-center gap-2">
                            <Input
                              inputMode="numeric"
                              value={percentSplit[pid] ?? 0}
                              onChange={(e) =>
                                setPercentSplit((s) => ({
                                  ...s,
                                  [pid]: Number(e.target.value || 0),
                                }))
                              }
                              className="h-8 w-24"
                            />
                            <div className="text-xs text-neutral-500">%</div>
                          </div>
                        </div>
                      ))}
                      <div className="text-xs text-neutral-500">
                        Tip: totals don’t have to be exactly 100 — we normalize automatically.
                      </div>
                    </div>
                  </div>
                )}

                {splitMethod === "custom" && (
                  <div className="space-y-2 sm:col-span-2">
                    <Label className="text-neutral-700">Custom split (₹)</Label>
                    <div className="space-y-2">
                      {participants.map((pid) => (
                        <div
                          key={pid}
                          className="flex items-center justify-between rounded-md border border-neutral-200 bg-neutral-50 p-3"
                        >
                          <div className="text-sm text-neutral-800">{pid}</div>
                          <div className="flex items-center gap-2">
                            <Input
                              inputMode="numeric"
                              value={customSplit[pid] ?? 0}
                              onChange={(e) =>
                                setCustomSplit((s) => ({
                                  ...s,
                                  [pid]: Number(e.target.value || 0),
                                }))
                              }
                              className="h-8 w-28"
                            />
                            <div className="text-xs text-neutral-500">₹</div>
                          </div>
                        </div>
                      ))}
                      <div className="text-xs text-neutral-500">
                        We scale your amounts to match the total expense automatically.
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <Separator className="my-2 bg-neutral-200" />
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button className="" onClick={save}>
                  Save
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="rounded-md border border-neutral-200 bg-white p-5 shadow-sm text-neutral-900">
          <div className="text-xs text-neutral-500">Balances</div>
          <div className="mt-3 space-y-2">
            {balances.map((b) => (
              <div key={b.profileId} className="flex items-center justify-between text-sm">
                <div className="text-neutral-600">{b.profileId}</div>
                <div className={b.net >= 0 ? "text-success-dark" : "text-error-dark"}>
                  {b.net >= 0 ? "+" : ""}{rupee(b.net)}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="rounded-md border border-neutral-200 bg-white p-5 shadow-sm text-neutral-900 md:col-span-2">
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold">Recent spending</div>
            <Badge className="border-neutral-200 bg-neutral-50 text-neutral-800">last 10 days</Badge>
          </div>
          <DailySpendRows rows={daily} />
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="rounded-md border border-neutral-200 bg-white p-5 shadow-sm text-neutral-900">
          <div className="text-sm font-semibold">Category totals</div>
          <CategorySpendBars rows={categorySpend} />
        </Card>

        <div>
          <Card className="rounded-md border border-neutral-200 bg-white p-5 shadow-sm text-neutral-900">
            <div className="text-sm font-semibold">AI expense insight</div>
            <div className="mt-2 text-sm text-neutral-600">{aiInsight}</div>
            <div className="mt-4 text-xs text-neutral-500">
              Based on your current expense categories and amounts.
            </div>
          </Card>

          <Card className="mt-4 rounded-md border border-neutral-200 bg-white p-5 shadow-sm text-neutral-900">
            <div className="text-sm font-semibold">Transactions</div>
            <div className="mt-3 space-y-2">
              {expenses.slice(0, 8).map((e) => (
                <div
                  key={e.id}
                  className="flex items-center justify-between rounded-md border border-neutral-200 bg-neutral-50 p-3"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold">{e.title}</div>
                    <div className="mt-1 text-xs text-neutral-500">
                      {e.category} • {new Date(e.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold">{rupee(e.amount)}</div>
                  <button
                    onClick={() => toggleSettled(e.id)}
                    className={`mt-1 rounded-full border px-2 py-0.5 text-xs transition ${
                      e.settled
                        ? "border-green-200 bg-success-light text-success-dark"
                        : "border-amber-200 bg-warning-light text-warning-dark hover:bg-warning-light"
                    }`}
                  >
                    {e.settled ? "Settled" : "Mark settled"}
                  </button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

    </div>
  );
}

