import { differenceInCalendarDays } from "date-fns";
import type { VendorCategory } from "@/lib/types";

/** Typical lead time (in days) needed to book each vendor category before the event. */
export const CATEGORY_LEAD_TIME_DAYS: Record<VendorCategory, number> = {
  Venue: 365,
  "Food Catering": 270,
  "Makeup Artist": 240,
  "Wedding Clothes": 240,
  Decoration: 180,
  Photographer: 270,
  Videographer: 270,
  "Mehendi Artist": 120,
  DJ: 150,
  Lighting: 120,
  Transportation: 60,
  Flowers: 45,
  Jeweler: 180,
  "Invitation Cards": 120,
};

export type Urgency = "red" | "orange" | "yellow" | "green";

export const URGENCY_LABEL: Record<Urgency, string> = {
  red: "Critical",
  orange: "Urgent",
  yellow: "Plan Soon",
  green: "On Track",
};

/**
 * Ratio-based urgency: how much of the category's lead-time window remains
 * before the target event date, given today's date.
 */
export function calcUrgency(
  category: VendorCategory,
  eventDate: string | Date,
  today: Date = new Date()
): { urgency: Urgency; daysRemaining: number; leadTimeDays: number } {
  const leadTimeDays = CATEGORY_LEAD_TIME_DAYS[category] ?? 90;
  const daysRemaining = differenceInCalendarDays(new Date(eventDate), today);
  const ratio = daysRemaining / leadTimeDays;

  let urgency: Urgency;
  if (daysRemaining < 0 || ratio < 0.25) urgency = "red";
  else if (ratio < 0.5) urgency = "orange";
  else if (ratio < 1) urgency = "yellow";
  else urgency = "green";

  return { urgency, daysRemaining, leadTimeDays };
}
