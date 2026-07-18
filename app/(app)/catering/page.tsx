"use client";

import * as React from "react";
import { addDoc, deleteDoc, doc, onSnapshot, updateDoc } from "firebase/firestore";
import { Plus, Trash2, UtensilsCrossed, Check } from "lucide-react";

import { cateringCol } from "@/lib/firebase/converters";
import { useAuth } from "@/lib/auth/context";
import type { CateringItem } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

const empty: Omit<CateringItem, "id"> = {
  dishName: "",
  category: "Starters",
  tastingDate: "",
  finalized: false,
  notes: "",
};

export default function CateringPage() {
  const { profile } = useAuth();
  const isAdmin = profile?.role === "admin";
  const [items, setItems] = React.useState<CateringItem[]>([]);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [draft, setDraft] = React.useState<Omit<CateringItem, "id">>(empty);

  React.useEffect(
    () => onSnapshot(cateringCol, (snap) => setItems(snap.docs.map((d) => d.data()))),
    []
  );

  function openDialog(item?: CateringItem) {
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
    if (editingId) await updateDoc(doc(cateringCol, editingId), { ...draft });
    else await addDoc(cateringCol, draft as CateringItem);
    setDialogOpen(false);
  }

  async function remove(id: string) {
    await deleteDoc(doc(cateringCol, id));
  }

  async function toggleFinalized(item: CateringItem) {
    await updateDoc(doc(cateringCol, item.id), { finalized: !item.finalized });
  }

  const byCategory = items.reduce<Record<string, CateringItem[]>>((acc, item) => {
    (acc[item.category] ??= []).push(item);
    return acc;
  }, {});

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold">Catering Menu</h1>
          <p className="text-muted-foreground">Food items, tastings, and the finalized menu.</p>
        </div>
        {isAdmin && (
          <Button onClick={() => openDialog()}>
            <Plus className="mr-2 h-4 w-4" /> Add Dish
          </Button>
        )}
      </div>

      {Object.entries(byCategory).map(([category, dishes]) => (
        <div key={category} className="space-y-3">
          <h2 className="font-display text-lg font-semibold">{category}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {dishes.map((item) => (
              <Card key={item.id}>
                <CardHeader className="flex flex-row items-start justify-between space-y-0">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <UtensilsCrossed className="h-4 w-4 text-primary" /> {item.dishName}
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
                  <button onClick={() => isAdmin && toggleFinalized(item)} className="inline-flex">
                    <Badge variant={item.finalized ? "success" : "secondary"} className="cursor-pointer">
                      {item.finalized && <Check className="mr-1 h-3 w-3" />}
                      {item.finalized ? "Finalized" : "Tasting Pending"}
                    </Badge>
                  </button>
                  {item.tastingDate && (
                    <p className="text-xs text-muted-foreground">Tasting: {item.tastingDate}</p>
                  )}
                  {item.notes && <p className="text-muted-foreground">{item.notes}</p>}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ))}
      {items.length === 0 && <p className="text-muted-foreground">No dishes added yet.</p>}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Dish" : "Add Dish"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Dish Name</Label>
              <Input value={draft.dishName} onChange={(e) => setDraft({ ...draft, dishName: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Input value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Tasting Date</Label>
              <Input
                type="date"
                value={draft.tastingDate}
                onChange={(e) => setDraft({ ...draft, tastingDate: e.target.value })}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Notes</Label>
              <Textarea value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={save} disabled={!draft.dishName}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
