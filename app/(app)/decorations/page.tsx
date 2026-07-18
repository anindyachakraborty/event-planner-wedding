"use client";

import * as React from "react";
import { addDoc, deleteDoc, doc, onSnapshot, updateDoc } from "firebase/firestore";
import { Plus, Trash2, Sparkles } from "lucide-react";

import { decorationsCol } from "@/lib/firebase/converters";
import { useAuth } from "@/lib/auth/context";
import type { DecorationItem } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

const STATUS_VARIANT: Record<DecorationItem["status"], "secondary" | "gold" | "success"> = {
  idea: "secondary",
  ordered: "gold",
  confirmed: "success",
};

const empty: Omit<DecorationItem, "id"> = {
  name: "",
  vendor: "",
  budget: 0,
  actualCost: 0,
  status: "idea",
  notes: "",
};

export default function DecorationsPage() {
  const { profile } = useAuth();
  const isAdmin = profile?.role === "admin";
  const [items, setItems] = React.useState<DecorationItem[]>([]);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [draft, setDraft] = React.useState<Omit<DecorationItem, "id">>(empty);

  React.useEffect(
    () => onSnapshot(decorationsCol, (snap) => setItems(snap.docs.map((d) => d.data()))),
    []
  );

  function openDialog(item?: DecorationItem) {
    if (item) {
      const { id, ...rest } = item;
      setEditingId(id);
      setDraft(rest);
    } else {
      setEditingId(null);
      setDraft(empty);
    }
    setDialogOpen(true);
  }

  async function save() {
    if (editingId) await updateDoc(doc(decorationsCol, editingId), { ...draft });
    else await addDoc(decorationsCol, draft as DecorationItem);
    setDialogOpen(false);
  }

  async function remove(id: string) {
    await deleteDoc(doc(decorationsCol, id));
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold">Decorations</h1>
          <p className="text-muted-foreground">Themes, florals, and vendor decor for every event.</p>
        </div>
        {isAdmin && (
          <Button onClick={() => openDialog()}>
            <Plus className="mr-2 h-4 w-4" /> Add Decoration
          </Button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <Card key={item.id}>
            <CardHeader className="flex flex-row items-start justify-between space-y-0">
              <CardTitle className="flex items-center gap-2 text-base">
                <Sparkles className="h-4 w-4 text-gold" /> {item.name}
              </CardTitle>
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
              {item.vendor && <p className="text-muted-foreground">Vendor: {item.vendor}</p>}
              <div className="flex justify-between text-xs">
                <span>Budget: ₹{item.budget.toLocaleString()}</span>
                <span>Actual: ₹{(item.actualCost ?? 0).toLocaleString()}</span>
              </div>
              {item.notes && <p className="text-muted-foreground">{item.notes}</p>}
            </CardContent>
          </Card>
        ))}
        {items.length === 0 && <p className="text-muted-foreground">No decoration ideas yet.</p>}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Decoration" : "Add Decoration"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Name</Label>
              <Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Vendor</Label>
              <Input value={draft.vendor} onChange={(e) => setDraft({ ...draft, vendor: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select value={draft.status} onValueChange={(v) => setDraft({ ...draft, status: v as DecorationItem["status"] })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(["idea", "ordered", "confirmed"] as const).map((s) => (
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
              <Label>Notes</Label>
              <Textarea value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={save} disabled={!draft.name}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
