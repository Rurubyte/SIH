import type { Expense } from "@/types";
import { round } from "@/utils/math";

export type Balance = {
  profileId: string;
  net: number; // + means others owe them, - means they owe others
};

export function computeBalances(expenses: Expense[]): Balance[] {
  const map = new Map<string, number>();
  for (const e of expenses) {
    for (const p of e.participants) {
      const net = (p.paid ?? 0) - (p.owes ?? 0);
      map.set(p.profileId, (map.get(p.profileId) ?? 0) + net);
    }
  }
  return Array.from(map.entries())
    .map(([profileId, net]) => ({ profileId, net: round(net, 2) }))
    .sort((a, b) => b.net - a.net);
}

export function monthlySpend(expenses: Expense[], monthISO: string) {
  const [y, m] = monthISO.split("-").map(Number);
  const start = new Date(Date.UTC(y, m - 1, 1));
  const end = new Date(Date.UTC(y, m, 1));
  return expenses
    .filter((e) => {
      const d = new Date(e.createdAt);
      return d >= start && d < end;
    })
    .reduce((sum, e) => sum + e.amount, 0);
}

