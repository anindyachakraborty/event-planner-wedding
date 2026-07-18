"use client";

import * as React from "react";
import { addDoc, deleteDoc, doc, onSnapshot, updateDoc } from "firebase/firestore";
import { Plus, Trash2, Camera, X } from "lucide-react";

import { photoBoardsCol } from "@/lib/firebase/converters";
import { useAuth } from "@/lib/auth/context";
import type { PhotoBoardItem } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

const empty: Omit<PhotoBoardItem, "id"> = {
  title: "",
  imageUrls: [],
  shotList: [],
  vendorName: "",
  vendorContact: "",
  notes: "",
};

export default function PhotographyPage() {
  const { profile } = useAuth();
  const isAdmin = profile?.role === "admin";
  const [items, setItems] = React.useState<PhotoBoardItem[]>([]);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [draft, setDraft] = React.useState<Omit<PhotoBoardItem, "id">>(empty);
  const [shotInput, setShotInput] = React.useState("");
  const [imageInput, setImageInput] = React.useState("");

  React.useEffect(
    () => onSnapshot(photoBoardsCol, (snap) => setItems(snap.docs.map((d) => d.data()))),
    []
  );

  function openDialog(item?: PhotoBoardItem) {
    if (item) {
      const { id, ...rest } = item;
      setEditingId(id);
      setDraft(rest);
    } else {
      setEditingId(null);
      setDraft(empty);
    }
    setShotInput("");
    setImageInput("");
    setDialogOpen(true);
  }

  async function save() {
    if (editingId) await updateDoc(doc(photoBoardsCol, editingId), { ...draft });
    else await addDoc(photoBoardsCol, draft as PhotoBoardItem);
    setDialogOpen(false);
  }

  async function remove(id: string) {
    await deleteDoc(doc(photoBoardsCol, id));
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold">Photographer &amp; Poses</h1>
          <p className="text-muted-foreground">Mood boards, shot lists, and vendor details.</p>
        </div>
        {isAdmin && (
          <Button onClick={() => openDialog()}>
            <Plus className="mr-2 h-4 w-4" /> Add Board
          </Button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <Card key={item.id}>
            <CardHeader className="flex flex-row items-start justify-between space-y-0">
              <CardTitle className="flex items-center gap-2 text-base">
                <Camera className="h-4 w-4 text-primary" /> {item.title}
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
              {item.imageUrls.length > 0 && (
                <div className="grid grid-cols-3 gap-1">
                  {item.imageUrls.slice(0, 3).map((url, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={i} src={url} alt="" className="h-16 w-full rounded object-cover" />
                  ))}
                </div>
              )}
              {item.vendorName && <p className="text-muted-foreground">Vendor: {item.vendorName}</p>}
              {item.vendorContact && <p className="text-muted-foreground">Contact: {item.vendorContact}</p>}
              {item.shotList.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {item.shotList.map((shot, i) => (
                    <Badge key={i} variant="outline">
                      {shot}
                    </Badge>
                  ))}
                </div>
              )}
              {item.notes && <p className="text-muted-foreground">{item.notes}</p>}
            </CardContent>
          </Card>
        ))}
        {items.length === 0 && <p className="text-muted-foreground">No mood boards yet.</p>}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Board" : "Add Board"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Title</Label>
              <Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Vendor Name</Label>
              <Input value={draft.vendorName} onChange={(e) => setDraft({ ...draft, vendorName: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Vendor Contact</Label>
              <Input
                value={draft.vendorContact}
                onChange={(e) => setDraft({ ...draft, vendorContact: e.target.value })}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Mood Board Image URLs</Label>
              <div className="flex gap-2">
                <Input value={imageInput} onChange={(e) => setImageInput(e.target.value)} placeholder="https://…" />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    if (!imageInput) return;
                    setDraft({ ...draft, imageUrls: [...draft.imageUrls, imageInput] });
                    setImageInput("");
                  }}
                >
                  Add
                </Button>
              </div>
              <div className="flex flex-wrap gap-1">
                {draft.imageUrls.map((url, i) => (
                  <Badge key={i} variant="outline" className="max-w-[200px] truncate">
                    {url}
                    <button
                      onClick={() =>
                        setDraft({ ...draft, imageUrls: draft.imageUrls.filter((_, idx) => idx !== i) })
                      }
                    >
                      <X className="ml-1 h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Shot List</Label>
              <div className="flex gap-2">
                <Input value={shotInput} onChange={(e) => setShotInput(e.target.value)} placeholder="e.g. Ring exchange close-up" />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    if (!shotInput) return;
                    setDraft({ ...draft, shotList: [...draft.shotList, shotInput] });
                    setShotInput("");
                  }}
                >
                  Add
                </Button>
              </div>
              <div className="flex flex-wrap gap-1">
                {draft.shotList.map((shot, i) => (
                  <Badge key={i} variant="outline">
                    {shot}
                    <button
                      onClick={() => setDraft({ ...draft, shotList: draft.shotList.filter((_, idx) => idx !== i) })}
                    >
                      <X className="ml-1 h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Notes</Label>
              <Textarea value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={save} disabled={!draft.title}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
