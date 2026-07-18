"use client";

import * as React from "react";
import { addDoc, deleteDoc, doc, onSnapshot, orderBy, query, updateDoc } from "firebase/firestore";
import { Plus, Trash2, MapPin, CalendarDays } from "lucide-react";

import { eventsCol, vendorsCol } from "@/lib/firebase/converters";
import { useAuth } from "@/lib/auth/context";
import type { EventType, VendorBooking, VendorCategory, WeddingEvent } from "@/lib/types";
import { VENDOR_CATEGORIES } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { BookingCard } from "@/components/vendor/BookingCard";

const EVENT_TYPES: EventType[] = ["engagement", "haldi", "mehendi", "wedding", "reception", "other"];

const emptyEvent: Omit<WeddingEvent, "id"> = {
  name: "",
  type: "other",
  date: "",
  description: "",
  venue: "",
  order: 0,
};

const emptyBooking: Omit<VendorBooking, "id"> = {
  vendorName: "",
  category: "Venue",
  eventId: "",
  status: "Not Booked",
  advancePaid: 0,
  balanceDue: 0,
  bookingDate: "",
  contractUrl: "",
  contactPerson: "",
  phone: "",
  trialScheduled: "",
  notes: "",
};

export default function EventsPage() {
  const { profile } = useAuth();
  const isAdmin = profile?.role === "admin";

  const [events, setEvents] = React.useState<WeddingEvent[]>([]);
  const [vendors, setVendors] = React.useState<VendorBooking[]>([]);
  const [eventDialogOpen, setEventDialogOpen] = React.useState(false);
  const [eventDraft, setEventDraft] = React.useState<Omit<WeddingEvent, "id">>(emptyEvent);

  const [bookingDialogOpen, setBookingDialogOpen] = React.useState(false);
  const [editingBookingId, setEditingBookingId] = React.useState<string | null>(null);
  const [bookingDraft, setBookingDraft] = React.useState<Omit<VendorBooking, "id">>(emptyBooking);

  React.useEffect(() => {
    const unsubEvents = onSnapshot(query(eventsCol, orderBy("order")), (snap) =>
      setEvents(snap.docs.map((d) => d.data()))
    );
    const unsubVendors = onSnapshot(vendorsCol, (snap) => setVendors(snap.docs.map((d) => d.data())));
    return () => {
      unsubEvents();
      unsubVendors();
    };
  }, []);

  async function saveEvent() {
    await addDoc(eventsCol, { ...eventDraft, order: events.length } as WeddingEvent);
    setEventDraft(emptyEvent);
    setEventDialogOpen(false);
  }

  async function removeEvent(id: string) {
    await deleteDoc(doc(eventsCol, id));
  }

  function openBookingDialog(booking?: VendorBooking) {
    if (booking) {
      setEditingBookingId(booking.id);
      const { id, ...rest } = booking;
      setBookingDraft(rest);
    } else {
      setEditingBookingId(null);
      setBookingDraft({ ...emptyBooking, eventId: events[0]?.id ?? "" });
    }
    setBookingDialogOpen(true);
  }

  async function saveBooking() {
    if (editingBookingId) {
      await updateDoc(doc(vendorsCol, editingBookingId), { ...bookingDraft });
    } else {
      await addDoc(vendorsCol, bookingDraft as VendorBooking);
    }
    setBookingDialogOpen(false);
  }

  const eventById = React.useMemo(() => new Map(events.map((e) => [e.id, e])), [events]);

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="font-display text-3xl font-semibold">Event Planning</h1>
        <p className="text-muted-foreground">
          Engagement, Haldi, Mehendi, Wedding &amp; Reception — plus every vendor booking that
          makes them happen.
        </p>
      </div>

      <Tabs defaultValue="milestones">
        <TabsList>
          <TabsTrigger value="milestones">Milestones</TabsTrigger>
          <TabsTrigger value="bookings">Vendor Bookings Tracker</TabsTrigger>
        </TabsList>

        <TabsContent value="milestones" className="space-y-4">
          {isAdmin && (
            <Button onClick={() => setEventDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" /> Add Event
            </Button>
          )}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <Card key={event.id}>
                <CardHeader className="flex flex-row items-start justify-between space-y-0">
                  <div>
                    <CardTitle>{event.name}</CardTitle>
                    <CardDescription className="capitalize">{event.type}</CardDescription>
                  </div>
                  {isAdmin && (
                    <Button variant="ghost" size="icon" onClick={() => removeEvent(event.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  )}
                </CardHeader>
                <CardContent className="space-y-1 text-sm text-muted-foreground">
                  <p className="flex items-center gap-2">
                    <CalendarDays className="h-3.5 w-3.5" /> {event.date}
                  </p>
                  {event.venue && (
                    <p className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5" /> {event.venue}
                    </p>
                  )}
                  {event.description && <p>{event.description}</p>}
                </CardContent>
              </Card>
            ))}
            {events.length === 0 && (
              <p className="text-muted-foreground">No events yet. Ask an admin to add one.</p>
            )}
          </div>
        </TabsContent>

        <TabsContent value="bookings" className="space-y-4">
          <Button onClick={() => openBookingDialog()}>
            <Plus className="mr-2 h-4 w-4" /> Add Booking
          </Button>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {vendors.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                event={eventById.get(booking.eventId)}
                onEdit={openBookingDialog}
              />
            ))}
            {vendors.length === 0 && (
              <p className="text-muted-foreground">
                No bookings tracked yet. Add one for each of the 14 vendor categories.
              </p>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Add Event dialog */}
      <Dialog open={eventDialogOpen} onOpenChange={setEventDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Event</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>Name</Label>
              <Input
                value={eventDraft.name}
                onChange={(e) => setEventDraft({ ...eventDraft, name: e.target.value })}
                placeholder="e.g. Haldi Ceremony"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select
                value={eventDraft.type}
                onValueChange={(v) => setEventDraft({ ...eventDraft, type: v as EventType })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EVENT_TYPES.map((t) => (
                    <SelectItem key={t} value={t} className="capitalize">
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Date</Label>
              <Input
                type="date"
                value={eventDraft.date}
                onChange={(e) => setEventDraft({ ...eventDraft, date: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Venue</Label>
              <Input
                value={eventDraft.venue}
                onChange={(e) => setEventDraft({ ...eventDraft, venue: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea
                value={eventDraft.description}
                onChange={(e) => setEventDraft({ ...eventDraft, description: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={saveEvent} disabled={!eventDraft.name || !eventDraft.date}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add/Edit Booking dialog */}
      <Dialog open={bookingDialogOpen} onOpenChange={setBookingDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingBookingId ? "Edit Booking" : "Add Booking"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Vendor Name</Label>
              <Input
                value={bookingDraft.vendorName}
                onChange={(e) => setBookingDraft({ ...bookingDraft, vendorName: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select
                value={bookingDraft.category}
                onValueChange={(v) => setBookingDraft({ ...bookingDraft, category: v as VendorCategory })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {VENDOR_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Event</Label>
              <Select
                value={bookingDraft.eventId}
                onValueChange={(v) => setBookingDraft({ ...bookingDraft, eventId: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select event" />
                </SelectTrigger>
                <SelectContent>
                  {events.map((e) => (
                    <SelectItem key={e.id} value={e.id}>
                      {e.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select
                value={bookingDraft.status}
                onValueChange={(v) => setBookingDraft({ ...bookingDraft, status: v as VendorBooking["status"] })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(["Not Booked", "Booked", "Confirmed", "Cancelled"] as const).map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Booking Date</Label>
              <Input
                type="date"
                value={bookingDraft.bookingDate}
                onChange={(e) => setBookingDraft({ ...bookingDraft, bookingDate: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Advance Paid</Label>
              <Input
                type="number"
                value={bookingDraft.advancePaid}
                onChange={(e) => setBookingDraft({ ...bookingDraft, advancePaid: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Balance Due</Label>
              <Input
                type="number"
                value={bookingDraft.balanceDue}
                onChange={(e) => setBookingDraft({ ...bookingDraft, balanceDue: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Contact Person</Label>
              <Input
                value={bookingDraft.contactPerson}
                onChange={(e) => setBookingDraft({ ...bookingDraft, contactPerson: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Phone</Label>
              <Input
                value={bookingDraft.phone}
                onChange={(e) => setBookingDraft({ ...bookingDraft, phone: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Trial Scheduled</Label>
              <Input
                type="date"
                value={bookingDraft.trialScheduled}
                onChange={(e) => setBookingDraft({ ...bookingDraft, trialScheduled: e.target.value })}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Notes</Label>
              <Textarea
                value={bookingDraft.notes}
                onChange={(e) => setBookingDraft({ ...bookingDraft, notes: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={saveBooking} disabled={!bookingDraft.vendorName || !bookingDraft.eventId}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
