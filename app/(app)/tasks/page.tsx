"use client";

import * as React from "react";
import { addDoc, deleteDoc, doc, onSnapshot, updateDoc } from "firebase/firestore";
import { Plus, Trash2 } from "lucide-react";

import { tasksCol, usersCol, eventsCol } from "@/lib/firebase/converters";
import { useAuth } from "@/lib/auth/context";
import type { AppUser, PlannerTask, TaskPriority, TaskStatus, WeddingEvent } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

const PRIORITY_VARIANT: Record<TaskPriority, "success" | "warning" | "danger"> = {
  low: "success",
  medium: "warning",
  high: "danger",
};

const STATUS_LABEL: Record<TaskStatus, string> = {
  not_started: "Not Started",
  in_progress: "In Progress",
  done: "Done",
};

const emptyTask: Omit<PlannerTask, "id"> = {
  name: "",
  description: "",
  category: "General",
  eventId: "",
  assignedTo: "",
  assignedToName: "",
  priority: "medium",
  dueDate: "",
  status: "not_started",
};

export default function TasksPage() {
  const { profile } = useAuth();
  const isAdmin = profile?.role === "admin";

  const [tasks, setTasks] = React.useState<PlannerTask[]>([]);
  const [members, setMembers] = React.useState<AppUser[]>([]);
  const [events, setEvents] = React.useState<WeddingEvent[]>([]);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [draft, setDraft] = React.useState<Omit<PlannerTask, "id">>(emptyTask);

  React.useEffect(() => {
    const unsubTasks = onSnapshot(tasksCol, (snap) => setTasks(snap.docs.map((d) => d.data())));
    const unsubUsers = onSnapshot(usersCol, (snap) => setMembers(snap.docs.map((d) => d.data())));
    const unsubEvents = onSnapshot(eventsCol, (snap) => setEvents(snap.docs.map((d) => d.data())));
    return () => {
      unsubTasks();
      unsubUsers();
      unsubEvents();
    };
  }, []);

  function canEdit(task: PlannerTask) {
    return isAdmin || task.assignedTo === profile?.id;
  }

  async function saveTask() {
    await addDoc(tasksCol, draft as PlannerTask);
    setDraft(emptyTask);
    setDialogOpen(false);
  }

  async function updateStatus(task: PlannerTask, status: TaskStatus) {
    await updateDoc(doc(tasksCol, task.id), { status });
  }

  async function removeTask(id: string) {
    await deleteDoc(doc(tasksCol, id));
  }

  const grouped: Record<TaskStatus, PlannerTask[]> = {
    not_started: tasks.filter((t) => t.status === "not_started"),
    in_progress: tasks.filter((t) => t.status === "in_progress"),
    done: tasks.filter((t) => t.status === "done"),
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold">Tasks &amp; Checklists</h1>
          <p className="text-muted-foreground">Everything that needs doing, by whom, and by when.</p>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> Add Task
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {(["not_started", "in_progress", "done"] as TaskStatus[]).map((status) => (
          <div key={status} className="space-y-3">
            <h2 className="font-display text-lg font-semibold">{STATUS_LABEL[status]}</h2>
            {grouped[status].map((task) => (
              <Card key={task.id}>
                <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                  <CardTitle className="text-base">{task.name}</CardTitle>
                  {canEdit(task) && (
                    <Button variant="ghost" size="icon" onClick={() => removeTask(task.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  )}
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  {task.description && <p className="text-muted-foreground">{task.description}</p>}
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={PRIORITY_VARIANT[task.priority]}>{task.priority}</Badge>
                    <Badge variant="secondary">{task.category}</Badge>
                    {task.dueDate && <Badge variant="outline">Due {task.dueDate}</Badge>}
                  </div>
                  {task.assignedToName && (
                    <p className="text-xs text-muted-foreground">Assigned to {task.assignedToName}</p>
                  )}
                  {canEdit(task) && (
                    <Select value={task.status} onValueChange={(v) => updateStatus(task, v as TaskStatus)}>
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {(["not_started", "in_progress", "done"] as TaskStatus[]).map((s) => (
                          <SelectItem key={s} value={s}>
                            {STATUS_LABEL[s]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </CardContent>
              </Card>
            ))}
            {grouped[status].length === 0 && (
              <p className="text-sm text-muted-foreground">Nothing here yet.</p>
            )}
          </div>
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Task</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Name</Label>
              <Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Description</Label>
              <Textarea
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Input value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Event</Label>
              <Select value={draft.eventId} onValueChange={(v) => setDraft({ ...draft, eventId: v })}>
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
              <Label>Assigned To</Label>
              <Select
                value={draft.assignedTo}
                onValueChange={(v) => {
                  const member = members.find((m) => m.id === v);
                  setDraft({ ...draft, assignedTo: v, assignedToName: member?.name ?? "" });
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select person" />
                </SelectTrigger>
                <SelectContent>
                  {members.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Select
                value={draft.priority}
                onValueChange={(v) => setDraft({ ...draft, priority: v as TaskPriority })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(["low", "medium", "high"] as TaskPriority[]).map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Due Date</Label>
              <Input type="date" value={draft.dueDate} onChange={(e) => setDraft({ ...draft, dueDate: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={saveTask} disabled={!draft.name}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
