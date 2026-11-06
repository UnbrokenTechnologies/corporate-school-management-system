import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { CalendarPlus, Plus, Trash2, Wallet } from "lucide-react";

import { PortalShell } from "@/components/portal/PortalShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { classesQuery, studentsQuery } from "@/lib/academics";
import { feeDuesQuery, feePaymentsQuery, feeStructuresQuery, inr, monthKey, monthLabel, num, todayISO } from "@/lib/erp";

export const Route = createFileRoute("/_authenticated/fees")({
  head: () => ({ meta: [{ title: "Fees — Springfield School ERP" }] }),
  validateSearch: (search: Record<string, unknown>) => {
    const t = search["tab"];
    return t === "structure" || t === "history" ? { tab: t as string } : {};
  },
  component: FeesPage,
});

type DueRow = {
  id: string;
  student_id: string;
  title: string;
  amount: number | string;
  due_on: string;
  status: string;
  students: { full_name: string; admission_no: string; classes: { name: string } | null } | null;
};

type PayTarget = { id: string; studentId: string; name: string; title: string; amount: number };

function FeesPage() {
  const { tab: rawTab } = Route.useSearch();
  const tab = rawTab ?? "collect";
  const navigate = useNavigate();

  return (
    <PortalShell title="Fees" description="Fee structures, dues and collections — all amounts in ₹.">
      <Tabs
        value={tab}
        onValueChange={(v) => navigate({ to: "/fees", search: { tab: v }, replace: true })}
      >
        <TabsList>
          <TabsTrigger value="collect">Collect fees</TabsTrigger>
          <TabsTrigger value="structure">Fee structure</TabsTrigger>
          <TabsTrigger value="history">Payment history</TabsTrigger>
        </TabsList>
        <TabsContent value="collect" className="mt-5">
          <CollectTab />
        </TabsContent>
        <TabsContent value="structure" className="mt-5">
          <StructureTab />
        </TabsContent>
        <TabsContent value="history" className="mt-5">
          <HistoryTab />
        </TabsContent>
      </Tabs>
    </PortalShell>
  );
}

function CollectTab() {
  const qc = useQueryClient();
  const { hasPermission } = useAuth();
  const dues = useQuery(feeDuesQuery);
  const structures = useQuery(feeStructuresQuery);
  const students = useQuery(studentsQuery);
  const [search, setSearch] = useState("");
  const [month, setMonth] = useState(monthKey(new Date()));
  const [payTarget, setPayTarget] = useState<PayTarget | null>(null);
  const [payMethod, setPayMethod] = useState("cash");
  const [payDate, setPayDate] = useState(todayISO());

  const open = (dues.data ?? []).filter(
    (d: DueRow) =>
      d.status === "due" &&
      (d.students?.full_name ?? "").toLowerCase().includes(search.toLowerCase()),
  );

  const collect = useMutation({
    mutationFn: async (input: { target: PayTarget; method: string; paidOn: string }) => {
      const { error } = await supabase.from("fee_payments").insert({
        student_id: input.target.studentId,
        fee_due_id: input.target.id,
        amount: input.target.amount,
        method: input.method,
        paid_on: input.paidOn,
      });
      if (error) throw new Error(error.message);
      const { error: e2 } = await supabase.from("fee_dues").update({ status: "paid" }).eq("id", input.target.id);
      if (e2) throw new Error(e2.message);
    },
    onSuccess: () => {
      toast.success("Payment recorded");
      setPayTarget(null);
      qc.invalidateQueries({ queryKey: ["fee_dues"] });
      qc.invalidateQueries({ queryKey: ["fee_payments"] });
      qc.invalidateQueries({ queryKey: ["erp_dashboard"] });
    },
    onError: (e: Error) => toast.error("Could not record payment", { description: e.message }),
  });

  const waive = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("fee_dues").update({ status: "waived" }).eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Due waived");
      qc.invalidateQueries({ queryKey: ["fee_dues"] });
      qc.invalidateQueries({ queryKey: ["erp_dashboard"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const generate = useMutation({
    mutationFn: async (m: string) => {
      const active = (structures.data ?? []).filter((s) => s.is_active);
      if (!active.length) throw new Error("Add a fee structure first.");
      const roster = (students.data ?? []).filter((s) => s.status === "active");
      if (!roster.length) throw new Error("No active students found.");
      const existing = new Set((dues.data ?? []).map((d) => d.title));
      const dueOn = `${m}-10`;
      const payload = [];
      for (const st of active) {
        const title = `${st.title} — ${monthLabel(m)}`;
        if (existing.has(title)) continue;
        for (const s of roster) {
          if (st.class_id && s.class_id !== st.class_id) continue;
          payload.push({ student_id: s.id, title, amount: Number(st.amount), due_on: dueOn });
        }
      }
      if (!payload.length) throw new Error("Dues for this month already exist.");
      const { error } = await supabase.from("fee_dues").insert(payload);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Monthly dues generated");
      qc.invalidateQueries({ queryKey: ["fee_dues"] });
      qc.invalidateQueries({ queryKey: ["erp_dashboard"] });
    },
    onError: (e: Error) => toast.error("Could not generate dues", { description: e.message }),
  });

  const canManage = hasPermission("fees.manage");

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <Input
          placeholder="Search by student name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        {canManage ? (
          <div className="flex items-end gap-2 sm:ml-auto">
            <div>
              <Label htmlFor="gen-month" className="text-xs text-muted-foreground">
                Generate dues for
              </Label>
              <Input
                id="gen-month"
                type="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="mt-1 w-40"
              />
            </div>
            <Button variant="secondary" onClick={() => generate.mutate(month)} disabled={generate.isPending}>
              <CalendarPlus className="size-4" />
              {generate.isPending ? "Generating…" : "Generate"}
            </Button>
          </div>
        ) : null}
      </div>

      <div className="surface-card overflow-hidden">
        {dues.isLoading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10" />
            ))}
          </div>
        ) : open.length === 0 ? (
          <div className="grid place-items-center gap-2 p-14 text-center">
            <Wallet className="size-8 text-muted-foreground" />
            <p className="font-semibold">No pending dues</p>
            <p className="text-sm text-muted-foreground">
              Generate monthly dues from the fee structure, or add one-off dues here.
            </p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Class</TableHead>
                <TableHead>Particulars</TableHead>
                <TableHead>Due date</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {open.map((d: DueRow) => (
                <TableRow key={d.id}>
                  <TableCell className="font-medium">
                    {d.students?.full_name ?? "—"}
                    <span className="block font-mono text-xs text-muted-foreground">
                      {d.students?.admission_no}
                    </span>
                  </TableCell>
                  <TableCell>{d.students?.classes?.name ?? "—"}</TableCell>
                  <TableCell>{d.title}</TableCell>
                  <TableCell>{d.due_on}</TableCell>
                  <TableCell className="text-right font-semibold">{inr(d.amount)}</TableCell>
                  <TableCell className="text-right">
                    {canManage ? (
                      <div className="flex justify-end gap-1">
                        <Button size="sm" onClick={() => setPayTarget({ id: d.id, studentId: d.student_id, name: d.students?.full_name ?? "Student", title: d.title, amount: num(d.amount) })}>
                          Collect
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Waive due"
                          onClick={() => waive.mutate(d.id)}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    ) : null}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <Dialog open={payTarget !== null} onOpenChange={(o) => !o && setPayTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Collect fee — {payTarget?.name}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">{payTarget?.title}</p>
          <div className="grid gap-4">
            <div>
              <Label>Amount (₹)</Label>
              <Input readOnly className="mt-1.5" value={payTarget ? inr(payTarget.amount) : ""} />
            </div>
            <div>
              <Label>Method</Label>
              <Select value={payMethod} onValueChange={setPayMethod}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="upi">UPI</SelectItem>
                  <SelectItem value="bank_transfer">Bank transfer</SelectItem>
                  <SelectItem value="cheque">Cheque</SelectItem>
                  <SelectItem value="card">Card</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Payment date</Label>
              <Input type="date" className="mt-1.5" value={payDate} onChange={(e) => setPayDate(e.target.value)} />
            </div>
            <Button
              onClick={() => payTarget && collect.mutate({ target: payTarget, method: payMethod, paidOn: payDate })}
              disabled={collect.isPending}
            >
              {collect.isPending ? "Recording…" : "Record payment"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StructureTab() {
  const qc = useQueryClient();
  const { hasPermission } = useAuth();
  const structures = useQuery(feeStructuresQuery);
  const classes = useQuery(classesQuery);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ class_id: "", title: "", amount: "", frequency: "monthly", is_active: true });

  const create = useMutation({
    mutationFn: async () => {
      if (!form.title.trim() || !form.amount) throw new Error("Title and amount are required.");
      const { error } = await supabase.from("fee_structures").insert({
        class_id: form.class_id || null,
        title: form.title.trim(),
        amount: Number(form.amount),
        frequency: form.frequency,
        is_active: form.is_active,
      });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Fee structure saved");
      setForm({ class_id: "", title: "", amount: "", frequency: "monthly", is_active: true });
      setOpen(false);
      qc.invalidateQueries({ queryKey: ["fee_structures"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("fee_structures").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Fee structure removed");
      qc.invalidateQueries({ queryKey: ["fee_structures"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const canManage = hasPermission("fees.manage");

  return (
    <div className="space-y-4">
      {canManage ? (
        <div className="flex justify-end">
          <Dialog open={open} onOpenChange={setOpen}>
            <Button onClick={() => setOpen(true)}>
              <Plus className="size-4" /> Add fee head
            </Button>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>New fee head</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4">
                <div>
                  <Label>Applies to</Label>
                  <Select value={form.class_id || "all"} onValueChange={(v) => setForm({ ...form, class_id: v === "all" ? "" : v })}>
                    <SelectTrigger className="mt-1.5">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All classes</SelectItem>
                      {classes.data?.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Title</Label>
                  <Input className="mt-1.5" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Tuition fee" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Amount (₹)</Label>
                    <Input type="number" min={0} className="mt-1.5" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
                  </div>
                  <div>
                    <Label>Frequency</Label>
                    <Select value={form.frequency} onValueChange={(v) => setForm({ ...form, frequency: v })}>
                      <SelectTrigger className="mt-1.5">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="monthly">Monthly</SelectItem>
                        <SelectItem value="term">Per term</SelectItem>
                        <SelectItem value="annual">Annual</SelectItem>
                        <SelectItem value="one_time">One time</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Switch id="fs-active" checked={form.is_active} onCheckedChange={(v) => setForm({ ...form, is_active: v })} />
                  <Label htmlFor="fs-active">Active</Label>
                </div>
                <Button onClick={() => create.mutate()} disabled={create.isPending}>
                  {create.isPending ? "Saving…" : "Save fee head"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      ) : null}

      <div className="surface-card overflow-hidden">
        {structures.isLoading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-10" />
            ))}
          </div>
        ) : (structures.data ?? []).length === 0 ? (
          <div className="grid place-items-center gap-2 p-14 text-center">
            <Wallet className="size-8 text-muted-foreground" />
            <p className="font-semibold">No fee heads yet</p>
            <p className="text-sm text-muted-foreground">Define tuition, transport and other charges here.</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Applies to</TableHead>
                <TableHead>Frequency</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
                {canManage ? <TableHead /> : null}
              </TableRow>
            </TableHeader>
            <TableBody>
              {(structures.data ?? []).map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="font-medium">{s.title}</TableCell>
                  <TableCell>{s.classes?.name ?? "All classes"}</TableCell>
                  <TableCell className="capitalize">{s.frequency.replace("_", " ")}</TableCell>
                  <TableCell className="text-right font-semibold">{inr(s.amount)}</TableCell>
                  <TableCell>
                    <Badge variant={s.is_active ? "secondary" : "outline"}>
                      {s.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  {canManage ? (
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" aria-label="Delete fee head" onClick={() => remove.mutate(s.id)}>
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
    </div>
  );
}

function HistoryTab() {
  const payments = useQuery(feePaymentsQuery);

  return (
    <div className="surface-card overflow-hidden">
      {payments.isLoading ? (
        <div className="space-y-2 p-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-10" />
          ))}
        </div>
      ) : (payments.data ?? []).length === 0 ? (
        <div className="grid place-items-center gap-2 p-14 text-center">
          <Wallet className="size-8 text-muted-foreground" />
          <p className="font-semibold">No payments recorded yet</p>
          <p className="text-sm text-muted-foreground">Collect a fee to see receipts here.</p>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Receipt</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Student</TableHead>
              <TableHead>Method</TableHead>
              <TableHead className="text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(payments.data ?? []).map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-mono text-xs">{p.receipt_no}</TableCell>
                <TableCell>{p.paid_on}</TableCell>
                <TableCell className="font-medium">{p.students?.full_name ?? "—"}</TableCell>
                <TableCell className="capitalize">{p.method.replace("_", " ")}</TableCell>
                <TableCell className="text-right font-semibold">{inr(p.amount)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
