import type { Expense } from "@/types";

export const expenses: Expense[] = [
  {
    id: "ex_1",
    createdAt: "2026-05-02T08:30:00.000Z",
    title: "Electricity bill (April)",
    category: "Electricity",
    amount: 2450,
    paidByProfileId: "me",
    splitMethod: "equal",
    participants: [
      { profileId: "me", paid: 2450, owes: 816.67 },
      { profileId: "rm_aarav", paid: 0, owes: 816.67 },
      { profileId: "rm_aisha", paid: 0, owes: 816.66 },
    ],
    notes: "Bill increased due to exam season + fans running.",
    settled: false,
  },
  {
    id: "ex_2",
    createdAt: "2026-05-05T19:10:00.000Z",
    title: "Groceries (weekly)",
    category: "Groceries",
    amount: 1680,
    paidByProfileId: "rm_aisha",
    splitMethod: "percentage",
    participants: [
      { profileId: "me", paid: 0, owes: 560 },
      { profileId: "rm_aarav", paid: 0, owes: 420 },
      { profileId: "rm_aisha", paid: 1680, owes: 700 },
    ],
    notes: "Fruits + snacks + breakfast items.",
    settled: true,
  },
  {
    id: "ex_3",
    createdAt: "2026-05-07T22:30:00.000Z",
    title: "Internet recharge",
    category: "Internet",
    amount: 799,
    paidByProfileId: "rm_aarav",
    splitMethod: "custom",
    participants: [
      { profileId: "me", paid: 0, owes: 300 },
      { profileId: "rm_aarav", paid: 799, owes: 299 },
      { profileId: "rm_aisha", paid: 0, owes: 200 },
    ],
    notes: "Custom split based on usage.",
    settled: false,
  },
];

