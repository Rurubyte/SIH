export type UserRole =
  | "STUDENT"
  | "OWNER"
  | "ADMIN"
  | "ROOMMATE"
  | "CO_LIVING_MANAGER";

export type ListingType =
  | "SINGLE_ROOM"
  | "SHARED_ROOM"
  | "FULL_FLAT"
  | "PG"
  | "CO_LIVING"
  | "HOSTEL";

export type BookingStatus =
  | "PENDING"
  | "CONFIRMED"
  | "CANCELLED"
  | "COMPLETED"
  | "REJECTED";

export type PaymentStatus = "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";

export interface ApiSuccess<T> {
  success: true;
  data: T;
  message: string;
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ApiErrorBody {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiErrorBody;

export interface PublicUser {
  id: string;
  email: string;
  role: UserRole;
  isEmailVerified: boolean;
  profile?: PublicProfile | null;
}

export interface PublicProfile {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  city: string | null;
  universityName: string | null;
  aiProfileScore: number | null;
}
