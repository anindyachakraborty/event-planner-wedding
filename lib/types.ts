export type Role = "admin" | "member";

export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatarUrl?: string;
}

export type EventType = "engagement" | "haldi" | "mehendi" | "wedding" | "reception" | "other";

export interface WeddingEvent {
  id: string;
  name: string;
  type: EventType;
  date: string; // ISO date
  description?: string;
  venue?: string;
  order: number;
}

export type TaskPriority = "low" | "medium" | "high";
export type TaskStatus = "not_started" | "in_progress" | "done";

export interface PlannerTask {
  id: string;
  name: string;
  description?: string;
  category: string;
  eventId?: string;
  assignedTo?: string; // uid
  assignedToName?: string;
  priority: TaskPriority;
  dueDate?: string;
  status: TaskStatus;
}

export type BookingStatus = "Not Booked" | "Booked" | "Confirmed" | "Cancelled";

export const VENDOR_CATEGORIES = [
  "Venue",
  "Food Catering",
  "Makeup Artist",
  "Wedding Clothes",
  "Decoration",
  "Photographer",
  "Videographer",
  "Mehendi Artist",
  "DJ",
  "Lighting",
  "Transportation",
  "Flowers",
  "Jeweler",
  "Invitation Cards",
] as const;

export type VendorCategory = (typeof VENDOR_CATEGORIES)[number];

export interface VendorBooking {
  id: string;
  vendorName: string;
  category: VendorCategory;
  eventId: string; // which event this booking is for (engagement/wedding)
  status: BookingStatus;
  advancePaid: number;
  balanceDue: number;
  bookingDate?: string;
  contractUrl?: string;
  contactPerson?: string;
  phone?: string;
  trialScheduled?: string;
  notes?: string;
}

export interface DressItem {
  id: string;
  outfitName: string;
  wearer: string;
  store?: string;
  eventId?: string;
  budget: number;
  actualCost?: number;
  fittingDates: string[];
  status: "idea" | "ordered" | "fitting" | "ready";
  notes?: string;
  imageUrl?: string;
}

export interface CateringItem {
  id: string;
  dishName: string;
  category: string;
  eventId?: string;
  tastingDate?: string;
  finalized: boolean;
  notes?: string;
}

export interface DecorationItem {
  id: string;
  name: string;
  eventId?: string;
  vendor?: string;
  budget: number;
  actualCost?: number;
  status: "idea" | "ordered" | "confirmed";
  notes?: string;
  imageUrl?: string;
}

export interface PhotoBoardItem {
  id: string;
  title: string;
  eventId?: string;
  imageUrls: string[];
  shotList: string[];
  vendorName?: string;
  vendorContact?: string;
  notes?: string;
}

export interface EntryPlan {
  id: string;
  personName: "Bride" | "Groom" | "Couple";
  eventId?: string;
  song?: string;
  props: string[];
  logistics?: string;
  order: number;
}

export type BudgetSide = "Bride's Family" | "Groom's Family" | "Shared";

export const BUDGET_SIDES: BudgetSide[] = ["Bride's Family", "Groom's Family", "Shared"];

export interface BudgetEntry {
  id: string;
  category: string;
  eventId?: string;
  vendorId?: string;
  side?: BudgetSide;
  estimated: number;
  actual: number;
  paid: number;
  dueDate?: string;
  notes?: string;
}
