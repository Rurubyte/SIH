import type { MaintenanceTicket } from "@/types";

export const maintenanceTickets: MaintenanceTicket[] = [
  {
    id: "mt_1",
    createdAt: "2026-05-01T09:10:00.000Z",
    title: "Bathroom tap leak (steady drip)",
    category: "plumbing",
    priority: "medium",
    status: "Assigned",
    description:
      "Tap has been dripping continuously since last night. Water pooling near drain, needs fixing to prevent wastage.",
    imageUrls: [],
    timeline: [
      { at: "2026-05-01T09:10:00.000Z", label: "Ticket created", status: "Pending" },
      { at: "2026-05-01T12:30:00.000Z", label: "Assigned to vendor", status: "Assigned" },
    ],
    comments: [
      {
        id: "mtc_1",
        author: "You",
        createdAt: "2026-05-01T09:12:00.000Z",
        message: "Please fix today if possible; it’s dripping continuously.",
      },
    ],
  },
  {
    id: "mt_2",
    createdAt: "2026-05-06T22:15:00.000Z",
    title: "WiFi intermittent disconnects",
    category: "internet",
    priority: "high",
    status: "In Progress",
    description:
      "WiFi drops every 10–15 minutes in the evening. Affects online classes and submission uploads.",
    imageUrls: [],
    timeline: [
      { at: "2026-05-06T22:15:00.000Z", label: "Ticket created", status: "Pending" },
      { at: "2026-05-07T09:00:00.000Z", label: "Assigned to ISP", status: "Assigned" },
      { at: "2026-05-07T14:20:00.000Z", label: "Diagnostics running", status: "In Progress" },
    ],
    comments: [
      {
        id: "mtc_2",
        author: "Admin",
        createdAt: "2026-05-07T09:10:00.000Z",
        message: "ISP ticket raised. Will update once we get ETA.",
      },
    ],
  },
  {
    id: "mt_3",
    createdAt: "2026-05-08T03:40:00.000Z",
    title: "Main door lock jammed (safety concern)",
    category: "security",
    priority: "critical",
    status: "Pending",
    description:
      "Lock is jammed; door doesn’t close properly. Immediate fix needed for safety.",
    imageUrls: [],
    timeline: [{ at: "2026-05-08T03:40:00.000Z", label: "Ticket created", status: "Pending" }],
    comments: [
      {
        id: "mtc_3",
        author: "You",
        createdAt: "2026-05-08T03:41:00.000Z",
        message: "This is urgent — door isn’t locking. Please escalate.",
      },
    ],
  },
];

