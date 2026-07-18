"use client";

import * as React from "react";
import { addDoc, deleteDoc, doc, onSnapshot, updateDoc } from "firebase/firestore";
import { Plus, Trash2, Wallet } from "lucide-react";

import { budgetCol, vendorsCol } from "@/lib/firebase/converters";
import { useAuth } from "@/lib/auth/context";
import { BUDGET_SIDES, type BudgetEntry, type BudgetSide, type VendorBooking } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { BudgetBarChart, BudgetSplitChart } from "@/components/charts/BudgetCharts";

const empty: Omit<BudgetEntry, "id"> = {
  category: "",
  side: "Shared",
  estimated: 0,
  actual: 0,
  paid: 0,
  dueDate: "",
  notes: "",
};

export default function BudgetPage() {
  const { profile } = useAuth();
  const isAdmin = profile?.role === "admin";
  const [entries, setEntries] = React.useState<BudgetEntry[]>([]);
  const [vendors, setVendors] = React.useState<VendorBooking[]>([]);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [draft, setDraft] = React.useState<Omit<BudgetEntry, "id">>(empty);

  React.useEffect(() => {
    const unsubBudget = onSnapshot(budgetCol, (snap) => setEntries(snap.docs.map((d) => d.data())));
    const unsubVendors = onSnapshot(vendorsCol, (snap) => setVendors(snap.docs.map((d) => d.data())));
    return () => {
      unsubBudget();
      unsubVendors();
    };
  }, []);

  function openDialog(item?: BudgetEntry) {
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
    if (editingId) await updateDoc(doc(budgetCol, editingId), { ...draft });
    else await addDoc(budgetCol, draft as BudgetEntry);
    setDialogOpen(false);
  }

  async function remove(id: string) {
    await deleteDoc(doc(budgetCol, id));
  }

  const totalEstimated = entries.reduce((s, e) => s + e.estimated, 0);
  const totalActual = entries.reduce((s, e) => s + e.actual, 0);
  const totalPaid = entries.reduce((s, e) => s + e.paid, 0);
  const vendorAdvances = vendors.reduce((s, v) => s + v.advancePaid, 0);
  const vendorBalance = vendors.reduce((s, v) => s + v.balanceDue, 0);

  const brideTotal = entries
    .filter((e) => e.side === "Bride's Family")
    .reduce((s, e) => s + e.estimated, 0);
  const groomTotal = entries
    .filter((e) => e.side === "Groom's Family")
    .reduce((s, e) => s + e.estimated, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold">Budget</h1>
          <p className="text-muted-foreground">Estimates vs. actuals, vendor advances, and what&apos;s left to pay.</p>
        </div>
        {isAdmin && (
          <Button onClick={() => openDialog()}>
            <Plus className="mr-2 h-4 w-4" /> Add Budget Line
          </Button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Estimated</CardDescription>
            <CardTitle className="text-2xl">₹{totalEstimated.toLocaleString()}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Actual</CardDescription>
            <CardTitle className="text-2xl">₹{totalActual.toLocaleString()}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Vendor Advances Paid</CardDescription>
            <CardTitle className="text-2xl">₹{vendorAdvances.toLocaleString()}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Vendor Balance Due</CardDescription>
            <CardTitle className="text-2xl">₹{vendorBalance.toLocaleString()}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Bride&apos;s Family — Total Budgeted</CardDescription>
            <CardTitle className="text-2xl">₹{brideTotal.toLocaleString()}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Groom&apos;s Family — Total Budgeted</CardDescription>
            <CardTitle className="text-2xl">₹{groomTotal.toLocaleString()}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Estimated vs. Actual by Category</CardTitle>
          </CardHeader>
          <CardContent>
            {entries.length > 0 ? (
              <BudgetBarChart entries={entries} />
            ) : (
              <p className="text-muted-foreground">Add a budget line to see this chart.</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Paid vs. Remaining</CardTitle>
          </CardHeader>
          <CardContent>
            {entries.length > 0 ? (
              <BudgetSplitChart entries={entries} />
            ) : (
              <p className="text-muted-foreground">Add a budget line to see this chart.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {entries.map((entry) => (
          <Card key={entry.id}>
            <CardHeader className="flex flex-row items-start justify-between space-y-0">
              <CardTitle className="flex items-center gap-2 text-base">
                <Wallet className="h-4 w-4 text-primary" /> {entry.category}
              </CardTitle>
              {isAdmin && (
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" onClick={() => openDialog(entry)}>
                    Edit
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => remove(entry.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              )}
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              {entry.side && entry.side !== "Shared" && (
                <Badge variant="outline" className="mb-1">
                  {entry.side}
                </Badge>
              )}
              <div className="flex justify-between">
                <span>Estimated</span>
                <span>₹{entry.estimated.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Actual</span>
                <span>₹{entry.actual.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Paid</span>
                <span>₹{entry.paid.toLocaleString()}</span>
              </div>
              <div className="flex justify-between font-medium">
                <span>Remaining</span>
                <span>₹{Math.max(entry.actual - entry.paid, 0).toLocaleString()}</span>
              </div>
              {entry.dueDate && <p className="text-xs text-muted-foreground">Due {entry.dueDate}</p>}
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Budget Line" : "Add Budget Line"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Category</Label>
              <Input value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Whose budget is this?</Label>
              <Select value={draft.side} onValueChange={(v) => setDraft({ ...draft, side: v as BudgetSide })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {BUDGET_SIDES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Estimated</Label>
              <Input
                type="number"
                value={draft.estimated}
                onChange={(e) => setDraft({ ...draft, estimated: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Actual</Label>
              <Input type="number" value={draft.actual} onChange={(e) => setDraft({ ...draft, actual: Number(e.target.value) })} />
            </div>
            <div className="space-y-1.5">
              <Label>Paid</Label>
              <Input type="number" value={draft.paid} onChange={(e) => setDraft({ ...draft, paid: Number(e.target.value) })} />
            </div>
            <div className="space-y-1.5">
              <Label>Due Date</Label>
              <Input type="date" value={draft.dueDate} onChange={(e) => setDraft({ ...draft, dueDate: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={save} disabled={!draft.category}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
