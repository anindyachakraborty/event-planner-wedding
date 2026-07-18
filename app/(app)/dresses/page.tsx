"use client";

import * as React from "react";
import { addDoc, deleteDoc, doc, onSnapshot, updateDoc } from "firebase/firestore";
import { Plus, Trash2, Shirt } from "lucide-react";

import { dressesCol } from "@/lib/firebase/converters";
import { useAuth } from "@/lib/auth/context";
import type { DressItem } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

const STATUS_VARIANT: Record<DressItem["status"], "secondary" | "gold" | "warning" | "success"> = {
  idea: "secondary",
  ordered: "gold",
  fitting: "warning",
  ready: "success",
};

const emptyDress: Omit<DressItem, "id"> = {
  outfitName: "",
  wearer: "",
  store: "",
  budget: 0,
  actualCost: 0,
  fittingDates: [],
  status: "idea",
  notes: "",
};

export default function DressesPage() {
  const { profile } = useAuth();
  const isAdmin = profile?.role === "admin";
  const [dresses, setDresses] = React.useState<DressItem[]>([]);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [draft, setDraft] = React.useState<Omit<DressItem, "id">>(emptyDress);
  const [fittingDateInput, setFittingDateInput] = React.useState("");

  React.useEffect(
    () => onSnapshot(dressesCol, (snap) => setDresses(snap.docs.map((d) => d.data()))),
    []
  );

  function openDialog(item?: DressItem) {
    if (item) {
      const { id, ...rest } = item;
      setEditingId(id);
      setDraft(rest);
    } else {
      setEditingId(null);
      setDraft(emptyDress);
    }
    setFittingDateInput("");
    setDialogOpen(true);
  }

  async function save() {
    if (editingId) await updateDoc(doc(dressesCol, editingId), { ...draft });
    else await addDoc(dressesCol, draft as DressItem);
    setDialogOpen(false);
  }

  async function remove(id: string) {
    await deleteDoc(doc(dressesCol, id));
  }

  function addFittingDate() {
    if (!fittingDateInput) return;
    setDraft({ ...draft, fittingDates: [...draft.fittingDates, fittingDateInput] });
    setFittingDateInput("");
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold">Dresses &amp; Attire</h1>
          <p className="text-muted-foreground">Outfits, fittings, stores, and budgets for every event.</p>
        </div>
        {isAdmin && (
          <Button onClick={() => openDialog()}>
            <Plus className="mr-2 h-4 w-4" /> Add Outfit
          </Button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {dresses.map((item) => (
          <Card key={item.id}>
            <CardHeader className="flex flex-row items-start justify-between space-y-0">
              <div>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Shirt className="h-4 w-4 text-primary" /> {item.outfitName}
                </CardTitle>
                <CardDescription>{item.wearer}</CardDescription>
              </div>
              {isAdmin && (
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" onClick={() => openDialog(item)}>
                    Edit
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => remove(item.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              )}
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <Badge variant={STATUS_VARIANT[item.status]}>{item.status}</Badge>
              {item.store && <p className="text-muted-foreground">Store: {item.store}</p>}
              <div className="flex justify-between text-xs">
                <span>Budget: ₹{item.budget.toLocaleString()}</span>
                <span>Actual: ₹{(item.actualCost ?? 0).toLocaleString()}</span>
              </div>
              {item.fittingDates.length > 0 && (
                <p className="text-xs text-muted-foreground">
                  Fittings: {item.fittingDates.join(", ")}
                </p>
              )}
              {item.notes && <p className="text-muted-foreground">{item.notes}</p>}
            </CardContent>
          </Card>
        ))}
        {dresses.length === 0 && <p className="text-muted-foreground">No outfits added yet.</p>}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Outfit" : "Add Outfit"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Outfit Name</Label>
              <Input value={draft.outfitName} onChange={(e) => setDraft({ ...draft, outfitName: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Wearer</Label>
              <Input value={draft.wearer} onChange={(e) => setDraft({ ...draft, wearer: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Store</Label>
              <Input value={draft.store} onChange={(e) => setDraft({ ...draft, store: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select value={draft.status} onValueChange={(v) => setDraft({ ...draft, status: v as DressItem["status"] })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(["idea", "ordered", "fitting", "ready"] as const).map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Budget</Label>
              <Input type="number" value={draft.budget} onChange={(e) => setDraft({ ...draft, budget: Number(e.target.value) })} />
            </div>
            <div className="space-y-1.5">
              <Label>Actual Cost</Label>
              <Input
                type="number"
                value={draft.actualCost}
                onChange={(e) => setDraft({ ...draft, actualCost: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Fitting Dates</Label>
              <div className="flex gap-2">
                <Input type="date" value={fittingDateInput} onChange={(e) => setFittingDateInput(e.target.value)} />
                <Button type="button" variant="outline" onClick={addFittingDate}>
                  Add
                </Button>
              </div>
              {draft.fittingDates.length > 0 && (
                <p className="text-xs text-muted-foreground">{draft.fittingDates.join(", ")}</p>
              )}
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Notes</Label>
              <Textarea value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={save} disabled={!draft.outfitName}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
