import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Plus, ReceiptIndianRupee, Trash2 } from "lucide-react";

import { PortalShell } from "@/components/portal/PortalShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { expensesQuery, inr, lastMonthKeys, monthLabel, num } from "@/lib/erp";

export const Route = createFileRoute("/_authenticated/expenses")({
  head: () => ({ meta: [{ title: "Expenses — Springfield School ERP" }] }),
  component: ExpensesPage,
});

const CATEGORIES = ["salaries", "maintenance", "utilities", "transport", "events", "supplies", "other"];

function ExpensesPage() {
  const qc = useQueryClient();
  const { hasPermission } = useAuth();
  const expenses = useQuery(expensesQuery);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", category: "other", amount: "", spent_on: today(), note: "" });

  function today() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  const monthKeyOf = (iso: string) => iso.slice(0, 7);
  const thisMonth = today().slice(0, 7);

  const rows = expenses.data ?? [];
  const total = rows.reduce((s, e) => s + num(e.amount), 0);
  const monthTotal = rows.filter((e) => monthKeyOf(e.spent_on) === thisMonth).reduce((s, e) => s + num(e.amount), 0);

  const monthly = lastMonthKeys(6).map((m) => ({
    month: monthLabel(m),
    spent: rows.filter((e) => monthKeyOf(e.spent_on) === m).reduce((s, e) => s + num(e.amount), 0),
  }));

  const create = useMutation({
    mutationFn: async () => {
      if (!form.title.trim() || !form.amount) throw new Error("Title and amount are required.");
      const { error } = await supabase.from("expenses").insert({
        title: form.title.trim(),
        category: form.category,
        amount: Number(form.amount),
        spent_on: form.spent_on || today(),
        note: form.note || null,
      });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Expense recorded");
      setForm({ title: "", category: "other", amount: "", spent_on: today(), note: "" });
      setOpen(false);
      qc.invalidateQueries({ queryKey: ["expenses"] });
      qc.invalidateQueries({ queryKey: ["erp_dashboard"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("expenses").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Expense removed");
      qc.invalidateQueries({ queryKey: ["expenses"] });
      qc.invalidateQueries({ queryKey: ["erp_dashboard"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const canManage = hasPermission("expenses.manage");

  return (
    <PortalShell title="Expenses" description="School spending across all categories, in ₹.">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="surface-card border-t-2 border-t-primary p-5">
          <p className="font-display text-3xl font-semibold">{expenses.isLoading ? "—" : inr(monthTotal)}</p>
          <p className="mt-1 text-sm font-medium">This month</p>
        </div>
        <div className="surface-card border-t-2 border-t-warning p-5">
          <p className="font-display text-3xl font-semibold">{expenses.isLoading ? "—" : inr(total)}</p>
          <p className="mt-1 text-sm font-medium">All time</p>
        </div>
        <div className="surface-card border-t-2 border-t-border p-5">
          <p className="font-display text-3xl font-semibold">{expenses.isLoading ? "—" : rows.length}</p>
          <p className="mt-1 text-sm font-medium">Entries</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_1.6fr]">
        <section className="surface-card p-6">
          <h2 className="text-base font-semibold">Spending by month</h2>
          <div className="mt-6 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="var(--color-muted-foreground)" />
                <YAxis tick={{ fontSize: 11 }} stroke="var(--color-muted-foreground)" tickFormatter={(v: number) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))} />
                <Tooltip cursor={{ fill: "var(--color-muted)" }} formatter={(v) => inr(v as number)} />
                <Bar dataKey="spent" fill="var(--color-chart-3)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="space-y-4">
          {canManage ? (
            <div className="flex justify-end">
              <Dialog open={open} onOpenChange={setOpen}>
                <Button onClick={() => setOpen(true)}>
                  <Plus className="size-4" /> Add expense
                </Button>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Record expense</DialogTitle>
                  </DialogHeader>
                  <div className="grid gap-4">
                    <div>
                      <Label>Title</Label>
                      <Input className="mt-1.5" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Electricity bill" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Category</Label>
                        <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                          <SelectTrigger className="mt-1.5 capitalize">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {CATEGORIES.map((c) => (
                              <SelectItem key={c} value={c} className="capitalize">
                                {c}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Amount (₹)</Label>
                        <Input type="number" min={0} className="mt-1.5" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
                      </div>
                    </div>
                    <div>
                      <Label>Date</Label>
                      <Input type="date" className="mt-1.5" value={form.spent_on} onChange={(e) => setForm({ ...form, spent_on: e.target.value })} />
                    </div>
                    <div>
                      <Label>Note (optional)</Label>
                      <Textarea rows={2} className="mt-1.5" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
                    </div>
                    <Button onClick={() => create.mutate()} disabled={create.isPending}>
                      {create.isPending ? "Saving…" : "Save expense"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          ) : null}

          <div className="surface-card overflow-hidden">
            {expenses.isLoading ? (
              <div className="space-y-2 p-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-10" />
                ))}
              </div>
            ) : rows.length === 0 ? (
              <div className="grid place-items-center gap-2 p-14 text-center">
                <ReceiptIndianRupee className="size-8 text-muted-foreground" />
                <p className="font-semibold">No expenses recorded</p>
                <p className="text-sm text-muted-foreground">Record salaries, bills and other spending here.</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    {canManage ? <TableHead /> : null}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((e) => (
                    <TableRow key={e.id}>
                      <TableCell className="font-medium">
                        {e.title}
                        {e.note ? <span className="block text-xs text-muted-foreground">{e.note}</span> : null}
                      </TableCell>
                      <TableCell className="capitalize">{e.category}</TableCell>
                      <TableCell>{e.spent_on}</TableCell>
                      <TableCell className="text-right font-semibold">{inr(e.amount)}</TableCell>
                      {canManage ? (
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" aria-label="Delete expense" onClick={() => remove.mutate(e.id)}>
                            <Trash2 className="size-4" />
                          </Button>
                        </TableCell>
                      ) : null}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </section>
      </div>
    </PortalShell>
  );
}
