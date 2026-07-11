import type { CommunityPost } from "@/types";

export const communityPosts: CommunityPost[] = [
  {
    id: "cp_1",
    createdAt: "2026-05-02T10:20:00.000Z",
    author: {
      name: "Admin — RoomVaasi Verified",
      verifiedStudent: true,
      avatarUrl:
        "https://images.unsplash.com/photo-1556157382-97eda2d62296?auto=format&fit=crop&w=256&q=70",
    },
    kind: "announcement",
    title: "New verified zones added in Noida & Bengaluru",
    body: "We’ve expanded verification in Sector 62 (Noida) and Koramangala (BLR). Expect improved safety scoring and faster incident response routing.",
    tags: ["verification", "safety", "update"],
    likes: 214,
    comments: 36,
  },
  {
    id: "cp_2",
    createdAt: "2026-05-04T19:05:00.000Z",
    author: {
      name: "Aisha",
      verifiedStudent: true,
      avatarUrl:
        "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=256&q=70",
    },
    kind: "help",
    title: "Any quiet study-friendly PG recommendations near metro?",
    body: "Prefer WiFi + quiet environment. Budget 12–16k. If you’ve stayed somewhere good, please share details.",
    tags: ["noida", "pg", "study-friendly"],
    likes: 47,
    comments: 18,
  },
  {
    id: "cp_3",
    createdAt: "2026-05-06T08:40:00.000Z",
    author: {
      name: "Ishan",
      verifiedStudent: false,
      avatarUrl:
        "https://images.unsplash.com/photo-1502685104226-ee32379fefbe?auto=format&fit=crop&w=256&q=70",
    },
    kind: "roommate_request",
    title: "Looking for 1 roommate in Pune (3-sharing)",
    body: "Sports + gaming, weekdays quiet after 11pm. Budget 9–13k. Prefer someone chill and tidy in common areas.",
    tags: ["pune", "roommate", "shared"],
    likes: 62,
    comments: 21,
  },
];

