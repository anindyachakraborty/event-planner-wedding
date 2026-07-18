"use client";

import * as React from "react";
import { addDoc, deleteDoc, doc, onSnapshot, orderBy, query, updateDoc } from "firebase/firestore";
import { Plus, Trash2, Music, X } from "lucide-react";

import { entriesCol } from "@/lib/firebase/converters";
import { useAuth } from "@/lib/auth/context";
import type { EntryPlan } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

const empty: Omit<EntryPlan, "id"> = {
  personName: "Bride",
  song: "",
  props: [],
  logistics: "",
  order: 0,
};

export default function EntriesPage() {
  const { profile } = useAuth();
  const isAdmin = profile?.role === "admin";
  const [items, setItems] = React.useState<EntryPlan[]>([]);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [draft, setDraft] = React.useState<Omit<EntryPlan, "id">>(empty);
  const [propInput, setPropInput] = React.useState("");

  React.useEffect(
    () => onSnapshot(query(entriesCol, orderBy("order")), (snap) => setItems(snap.docs.map((d) => d.data()))),
    []
  );

  function openDialog(item?: EntryPlan) {
    if (item) {
      const { id, ...rest } = item;
      setEditingId(id);
      setDraft(rest);
    } else {
      setEditingId(null);
      setDraft({ ...empty, order: items.length });
    }
    setPropInput("");
    setDialogOpen(true);
  }

  async function save() {
    if (editingId) await updateDoc(doc(entriesCol, editingId), { ...draft });
    else await addDoc(entriesCol, draft as EntryPlan);
    setDialogOpen(false);
  }

  async function remove(id: string) {
    await deleteDoc(doc(entriesCol, id));
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold">Bride &amp; Groom Entry</h1>
          <p className="text-muted-foreground">Logistics, songs, and props for every grand entry.</p>
        </div>
        {isAdmin && (
          <Button onClick={() => openDialog()}>
            <Plus className="mr-2 h-4 w-4" /> Add Entry
          </Button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <Card key={item.id}>
            <CardHeader className="flex flex-row items-start justify-between space-y-0">
              <CardTitle className="text-base">{item.personName}</CardTitle>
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
              {item.song && (
                <p className="flex items-center gap-2 text-muted-foreground">
                  <Music className="h-3.5 w-3.5" /> {item.song}
                </p>
              )}
              {item.props.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {item.props.map((prop, i) => (
                    <Badge key={i} variant="outline">
                      {prop}
                    </Badge>
                  ))}
                </div>
              )}
              {item.logistics && <p className="text-muted-foreground">{item.logistics}</p>}
            </CardContent>
          </Card>
        ))}
        {items.length === 0 && <p className="text-muted-foreground">No entries planned yet.</p>}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Entry" : "Add Entry"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Who</Label>
              <Select
                value={draft.personName}
                onValueChange={(v) => setDraft({ ...draft, personName: v as EntryPlan["personName"] })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(["Bride", "Groom", "Couple"] as const).map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Song</Label>
              <Input value={draft.song} onChange={(e) => setDraft({ ...draft, song: e.target.value })} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Props</Label>
              <div className="flex gap-2">
                <Input value={propInput} onChange={(e) => setPropInput(e.target.value)} placeholder="e.g. sparklers" />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    if (!propInput) return;
                    setDraft({ ...draft, props: [...draft.props, propInput] });
                    setPropInput("");
                  }}
                >
                  Add
                </Button>
              </div>
              <div className="flex flex-wrap gap-1">
                {draft.props.map((prop, i) => (
                  <Badge key={i} variant="outline">
                    {prop}
                    <button onClick={() => setDraft({ ...draft, props: draft.props.filter((_, idx) => idx !== i) })}>
                      <X className="ml-1 h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Logistics</Label>
              <Textarea value={draft.logistics} onChange={(e) => setDraft({ ...draft, logistics: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={save}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
