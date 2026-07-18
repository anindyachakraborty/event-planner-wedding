"use client";

import * as React from "react";
import { Phone, User, CalendarClock, PenLine } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { UrgencyBadge } from "@/components/vendor/UrgencyBadge";
import { calcUrgency } from "@/lib/urgency";
import type { VendorBooking, WeddingEvent } from "@/lib/types";

const STATUS_VARIANT: Record<VendorBooking["status"], "secondary" | "success" | "gold" | "destructive"> = {
  "Not Booked": "secondary",
  Booked: "gold",
  Confirmed: "success",
  Cancelled: "destructive",
};

export function BookingCard({
  booking,
  event,
  onEdit,
}: {
  booking: VendorBooking;
  event?: WeddingEvent;
  onEdit: (booking: VendorBooking) => void;
}) {
  const urgency =
    booking.status === "Not Booked" && event
      ? calcUrgency(booking.category, event.date)
      : null;

  return (
    <Card className="animate-fade-in">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div>
          <CardTitle className="text-base">{booking.vendorName || "Unnamed vendor"}</CardTitle>
          <p className="text-xs text-muted-foreground">{booking.category}</p>
        </div>
        <Button variant="ghost" size="icon" onClick={() => onEdit(booking)}>
          <PenLine className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={STATUS_VARIANT[booking.status]}>{booking.status}</Badge>
          {urgency && <UrgencyBadge urgency={urgency.urgency} daysRemaining={urgency.daysRemaining} />}
        </div>
        {booking.contactPerson && (
          <p className="flex items-center gap-2 text-muted-foreground">
            <User className="h-3.5 w-3.5" /> {booking.contactPerson}
          </p>
        )}
        {booking.phone && (
          <p className="flex items-center gap-2 text-muted-foreground">
            <Phone className="h-3.5 w-3.5" /> {booking.phone}
          </p>
        )}
        {booking.trialScheduled && (
          <p className="flex items-center gap-2 text-muted-foreground">
            <CalendarClock className="h-3.5 w-3.5" /> Trial: {booking.trialScheduled}
          </p>
        )}
        <div className="flex justify-between pt-1 text-xs">
          <span>Advance: ₹{booking.advancePaid.toLocaleString()}</span>
          <span>Balance: ₹{booking.balanceDue.toLocaleString()}</span>
        </div>
      </CardContent>
    </Card>
  );
}
