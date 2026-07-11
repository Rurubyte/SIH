import type {
  Amenity,
  City,
  ExpenseCategory,
  ID,
  MaintenanceCategory,
  MaintenancePriority,
  TicketStatus,
} from "./core";

export type Roommate = {
  id: ID;
  name: string;
  age: number;
  gender: string;
  university: string;
  city: City;
  avatarUrl: string;
  bio: string;
  personalityTags: string[];
  lifestyle: {
    cleanliness: number; // 1..5
    socialLevel: number; // 1..5
    studyHabits: number; // 1..5
    routineStability: number; // 1..5
    noiseTolerance: number; // 1..5
    sleepSchedule: "early_bird" | "balanced" | "night_owl";
    foodPreference: "veg" | "non_veg" | "eggetarian" | "vegan" | "no_pref";
    smoking: boolean;
    drinking: boolean;
  };
  budgetRange: { min: number; max: number };
  lookingForOccupancy: 1 | 2 | 3;
};

export type Accommodation = {
  id: ID;
  title: string;
  type: "PG" | "Hostel" | "Flat" | "SharedApartment";
  city: City;
  area: string;
  pricePerMonth: number;
  occupancy: 1 | 2 | 3;
  images: string[];
  amenities: Amenity[];
  rating: number; // 0..5
  safetyScore: number; // 0..100
  roommateAvailability: number;
  coordinates: { lat: number; lng: number };
  nearby: Array<{ label: string; kind: "gym" | "metro" | "shop" | "university"; distanceKm: number }>;
  reviews: Array<{ id: ID; name: string; rating: number; text: string; createdAt: string }>;
};

export type ExpenseParticipant = {
  profileId: ID;
  paid: number;
  owes: number;
};

export type Expense = {
  id: ID;
  createdAt: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  paidByProfileId: ID;
  participants: ExpenseParticipant[];
  splitMethod: "equal" | "percentage" | "custom";
  notes?: string;
  settled: boolean;
};

export type MaintenanceComment = {
  id: ID;
  author: string;
  createdAt: string;
  message: string;
};

export type MaintenanceTicket = {
  id: ID;
  createdAt: string;
  title: string;
  category: MaintenanceCategory;
  priority: MaintenancePriority;
  status: TicketStatus;
  description: string;
  imageUrls: string[];
  timeline: Array<{ at: string; label: string; status: TicketStatus }>;
  comments: MaintenanceComment[];
};

export type CommunityPost = {
  id: ID;
  createdAt: string;
  author: { name: string; verifiedStudent: boolean; avatarUrl: string };
  kind: "announcement" | "help" | "roommate_request" | "event" | "safety";
  title: string;
  body: string;
  tags: string[];
  likes: number;
  comments: number;
};

