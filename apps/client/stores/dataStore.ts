"use client";

import { create } from "zustand";
import type { Accommodation, CommunityPost, Expense, MaintenanceTicket, Roommate } from "@/types";
import { accommodations } from "@/mock-data/accommodations";
import { communityPosts } from "@/mock-data/community";
import { expenses } from "@/mock-data/expenses";
import { maintenanceTickets } from "@/mock-data/maintenance";
import { roommates } from "@/mock-data/roommates";
import { id } from "@/utils/id";

type DataState = {
  roommates: Roommate[];
  accommodations: Accommodation[];
  expenses: Expense[];
  maintenanceTickets: MaintenanceTicket[];
  communityPosts: CommunityPost[];
  shortlistRoommateIds: string[];
  likeRoommate: (roommateId: string) => void;
  unshortlistRoommate: (roommateId: string) => void;
  addExpense: (exp: Omit<Expense, "id" | "createdAt">) => void;
  toggleExpenseSettled: (expenseId: string) => void;
  addTicket: (t: Omit<MaintenanceTicket, "id" | "createdAt" | "timeline">) => void;
  updateTicketStatus: (ticketId: string, status: MaintenanceTicket["status"]) => void;
  addTicketComment: (ticketId: string, author: string, message: string) => void;
  addTicketImage: (ticketId: string, imageUrl: string) => void;
  addCommunityPost: (p: Omit<CommunityPost, "id" | "createdAt" | "likes" | "comments">) => void;
};

export const useDataStore = create<DataState>((set) => ({
  roommates,
  accommodations,
  expenses,
  maintenanceTickets,
  communityPosts,
  shortlistRoommateIds: [],
  likeRoommate(roommateId) {
    set((s) =>
      s.shortlistRoommateIds.includes(roommateId)
        ? s
        : { ...s, shortlistRoommateIds: [roommateId, ...s.shortlistRoommateIds] },
    );
  },
  unshortlistRoommate(roommateId) {
    set((s) => ({
      ...s,
      shortlistRoommateIds: s.shortlistRoommateIds.filter((x) => x !== roommateId),
    }));
  },
  addExpense(exp) {
    set((s) => ({
      ...s,
      expenses: [{ ...exp, id: id("ex"), createdAt: new Date().toISOString() }, ...s.expenses],
    }));
  },
  toggleExpenseSettled(expenseId) {
    set((s) => ({
      ...s,
      expenses: s.expenses.map((e) => (e.id === expenseId ? { ...e, settled: !e.settled } : e)),
    }));
  },
  addTicket(t) {
    const now = new Date().toISOString();
    set((s) => ({
      ...s,
      maintenanceTickets: [
        {
          ...t,
          id: id("mt"),
          createdAt: now,
          timeline: [{ at: now, label: "Ticket created", status: "Pending" }],
        },
        ...s.maintenanceTickets,
      ],
    }));
  },
  updateTicketStatus(ticketId, status) {
    const at = new Date().toISOString();
    set((s) => ({
      ...s,
      maintenanceTickets: s.maintenanceTickets.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status,
              timeline: [...t.timeline, { at, label: `Status → ${status}`, status }],
            }
          : t,
      ),
    }));
  },
  addTicketComment(ticketId, author, message) {
    const createdAt = new Date().toISOString();
    set((s) => ({
      ...s,
      maintenanceTickets: s.maintenanceTickets.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              comments: [
                ...t.comments,
                { id: id("mtc"), author, createdAt, message },
              ],
            }
          : t,
      ),
    }));
  },
  addTicketImage(ticketId, imageUrl) {
    set((s) => ({
      ...s,
      maintenanceTickets: s.maintenanceTickets.map((t) =>
        t.id === ticketId
          ? { ...t, imageUrls: [imageUrl, ...t.imageUrls] }
          : t,
      ),
    }));
  },
  addCommunityPost(p) {
    set((s) => ({
      ...s,
      communityPosts: [
        { ...p, id: id("cp"), createdAt: new Date().toISOString(), likes: 0, comments: 0 },
        ...s.communityPosts,
      ],
    }));
  },
}));

