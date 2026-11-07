import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  Bell,
  CalendarCheck2,
  ClipboardList,
  Download,
  IndianRupee,
  ReceiptIndianRupee,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
  Zap,
} from "lucide-react";

import { PortalShell } from "@/components/portal/PortalShell";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { inr, lastMonthKeys, monthLabel, num, todayISO } from "@/lib/erp";
import { noticesQuery } from "@/lib/cms";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — Springfield School ERP" }] }),
  component: DashboardPage,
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

type PaymentRow = {
  id: string;
  receipt_no: string;
  amount: number | string;
  paid_on: string;
  method: string;
  students: { full_name: string } | null;
};

type Defaulter = { studentId: string; dueId: string; name: string; className: string; due: number };

async function countActiveStudents() {
  const { count, error } = await supabase
    .from("students")
    .select("id", { count: "exact", head: true })
    .eq("status", "active");
  if (error) return 0;
  return count ?? 0;
}

function DashboardPage() {
  const { roles, loading, user } = useAuth();
  const queryClient = useQueryClient();
  const [payTarget, setPayTarget] = useState<Defaulter | null>(null);
  const [payMethod, setPayMethod] = useState("cash");
  const [payDate, setPayDate] = useState(todayISO());

  const adminExists = useQuery({
    queryKey: ["admin_exists"],
    queryFn: async () => {
      const { data } = await supabase.rpc("admin_exists");
      return Boolean(data);
    },
  });

  const claim = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc("claim_first_admin");
      if (error) throw new Error(error.message);
      if (!data) throw new Error("An administrator already exists.");
    },
    onSuccess: () => {
      toast.success("You are now the Super Admin");
      queryClient.invalidateQueries();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const kpis = useQuery({
    queryKey: ["erp_dashboard", user?.id, roles.length],
    enabled: roles.length > 0,
    queryFn: async () => {
      const [active, dues, payments, expenses, classes, studentClasses] = await Promise.all([
        countActiveStudents(),
        supabase
          .from("fee_dues")
          .select("id, amount, status, due_on, student_id, students(full_name, admission_no, classes(name))")
          .limit(500),
        supabase
          .from("fee_payments")
          .select("amount, paid_on, receipt_no, method, students(full_name)")
          .order("created_at", { ascending: false })
          .limit(300),
        supabase.from("expenses").select("amount, spent_on").limit(500),
        supabase.from("classes").select("id, name, level").order("level"),
        supabase.from("students").select("class_id").eq("status", "active"),
      ]);

      const dueRows = (dues.data ?? []) as DueRow[];
      const payRows = (payments.data ?? []) as PaymentRow[];

      const pending = dueRows
        .filter((d) => d.status === "due")
        .reduce((s, d) => s + num(d.amount), 0);
      const collected = payRows.reduce((s, p) => s + num(p.amount), 0);
      const spent = (expenses.data ?? []).reduce((s, e) => s + num(e.amount), 0);

      const months = lastMonthKeys(6);
      const monthly = months.map((m) => ({
        month: monthLabel(m),
        collected: payRows
          .filter((p) => (p.paid_on ?? "").startsWith(m))
          .reduce((s, p) => s + num(p.amount), 0),
      }));

      const byStudent = new Map<string, Defaulter>();
      for (const d of dueRows.filter((x) => x.status === "due")) {
        const entry = byStudent.get(d.student_id) ?? {
          studentId: d.student_id,
          dueId: d.id,
          name: d.students?.full_name ?? "Unknown",
          className: d.students?.classes?.name ?? "—",
          due: 0,
        };
        entry.due += num(d.amount);
        byStudent.set(d.student_id, entry);
      }
      const defaulters = [...byStudent.values()].sort((a, b) => b.due - a.due).slice(0, 4);

      const byClass = (classes.data ?? []).map((c) => ({
        name: c.name.replace("Grade ", "G"),
        students: (studentClasses.data ?? []).filter((s) => s.class_id === c.id).length,
      }));

      return {
        active,
        collected,
        pending,
        spent,
        monthly,
        defaulters,
        recent: payRows.slice(0, 5),
        byClass,
      };
    },
  });

  const notices = useQuery({ ...noticesQuery(3), enabled: roles.length > 0 });

  const collect = useMutation({
    mutationFn: async (input: { target: Defaulter; amount: number; method: string; paidOn: string }) => {
      const { data: open, error: e0 } = await supabase
        .from("fee_dues")
        .select("id, amount")
        .eq("student_id", input.target.studentId)
        .eq("status", "due");
      if (e0) throw new Error(e0.message);
      if (!open?.length) throw new Error("No open dues for this student.");
      const { error } = await supabase.from("fee_payments").insert(
        open.map((d) => ({
          student_id: input.target.studentId,
          fee_due_id: d.id,
          amount: Number(d.amount),
          method: input.method,
          paid_on: input.paidOn,
        })),
      );
      if (error) throw new Error(error.message);
      const { error: e2 } = await supabase
        .from("fee_dues")
        .update({ status: "paid" })
        .in("id", open.map((d) => d.id));
      if (e2) throw new Error(e2.message);
    },
    onSuccess: () => {
      toast.success("Payment recorded");
      setPayTarget(null);
      queryClient.invalidateQueries({ queryKey: ["fee_dues"] });
      queryClient.invalidateQueries({ queryKey: ["fee_payments"] });
      queryClient.invalidateQueries({ queryKey: ["erp_dashboard"] });
    },
    onError: (e: Error) => toast.error("Could not record payment", { description: e.message }),
  });

  const exportCsv = async () => {
    const { data, error } = await supabase
      .from("students")
      .select("admission_no, full_name, gender, guardian_name, guardian_phone, status, admitted_on")
      .order("full_name");
    if (error) {
      toast.error("Could not export", { description: error.message });
      return;
    }
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [
      "Admission No,Name,Gender,Guardian,Guardian Phone,Status,Admitted On",
      ...(data ?? []).map((r: Record<string, unknown>) =>
        [r["admission_no"], r["full_name"], r["gender"], r["guardian_name"], r["guardian_phone"], r["status"], r["admitted_on"]]
          .map(esc)
          .join(","),
      ),
    ].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "students.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <PortalShell title="Dashboard">
        <div className="grid gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      </PortalShell>
    );
  }

  if (roles.length === 0) {
    return (
      <PortalShell title="Welcome" description="Your account is active but has no school role yet.">
        <div className="surface-card max-w-xl p-8">
          <AlertTriangle className="size-8 text-warning" />
          {adminExists.data === false ? (
            <>
              <h2 className="mt-4 text-lg font-semibold">Set up your school</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                No administrator exists yet. As the first user you can claim the Super Admin role and
                then assign roles to other staff.
              </p>
              <Button className="mt-6" onClick={() => claim.mutate()} disabled={claim.isPending}>
                {claim.isPending ? "Setting up…" : "Become Super Admin"}
              </Button>
            </>
          ) : (
            <>
              <h2 className="mt-4 text-lg font-semibold">Awaiting role assignment</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Please ask the school administrator to assign your role (teacher, parent, student or
                staff). You'll see your portal here as soon as it's done.
              </p>
            </>
          )}
        </div>
      </PortalShell>
    );
  }

  const cards = [
    { label: "Active students", value: kpis.data?.active, sub: "Enrolled right now", icon: Users, tone: "bg-accent text-primary" },
    { label: "Total collected", value: inr(kpis.data?.collected ?? 0), sub: "All fee receipts", icon: IndianRupee, tone: "bg-success/10 text-success" },
    { label: "Pending fees", value: inr(kpis.data?.pending ?? 0), sub: "Needs collection", icon: AlertTriangle, tone: "bg-destructive/10 text-destructive" },
    { label: "Total expenses", value: inr(kpis.data?.spent ?? 0), sub: "All time", icon: ReceiptIndianRupee, tone: "bg-warning/10 text-warning-foreground" },
  ];

  const actions = [
    { label: "New admission", icon: UserPlus, to: "/students" as const },
    { label: "Quick collect", icon: Zap, to: "/fees" as const },
    { label: "Attendance", icon: CalendarCheck2, to: "/attendance" as const },
    { label: "Fee structure", icon: Wallet, to: "/fees" as const, search: { tab: "structure" } },
    { label: "Add expense", icon: ReceiptIndianRupee, to: "/expenses" as const },
    { label: "Marks & results", icon: ClipboardList, to: "/exams" as const },
    { label: "Post notice", icon: Bell, to: "/website" as const },
  ] as const;

  return (
    <PortalShell title="Dashboard" description={`Welcome back, ${roles.map((r) => r.name).join(", ")}`}>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="surface-card border-t-2 border-t-primary p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-display text-3xl font-semibold">{kpis.isLoading ? "—" : c.value}</p>
                <p className="mt-1 text-sm font-medium">{c.label}</p>
                <p className="text-xs text-muted-foreground">{c.sub}</p>
              </div>
              <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${c.tone}`}>
                <c.icon className="size-5" />
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <section className="surface-card p-6">
          <div className="flex items-center gap-2">
            <TrendingUp className="size-4 text-primary" />
            <h2 className="text-base font-semibold">Monthly fee collection</h2>
          </div>
          <div className="mt-6 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={kpis.data?.monthly ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="var(--color-muted-foreground)" />
                <YAxis
                  tick={{ fontSize: 11 }}
                  stroke="var(--color-muted-foreground)"
                  tickFormatter={(v: number) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))}
                />
                <Tooltip cursor={{ fill: "var(--color-muted)" }} formatter={(v) => inr(v as number)} />
                <Bar dataKey="collected" fill="var(--color-chart-1)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="surface-card p-6">
          <h2 className="text-base font-semibold">Students by class</h2>
          <div className="mt-6 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={kpis.data?.byClass ?? []} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} stroke="var(--color-muted-foreground)" />
                <YAxis type="category" dataKey="name" width={64} tick={{ fontSize: 11 }} stroke="var(--color-muted-foreground)" />
                <Tooltip cursor={{ fill: "var(--color-muted)" }} />
                <Bar dataKey="students" fill="var(--color-chart-2)" radius={[0, 6, 6, 0]} barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section className="surface-card mt-6 p-6">
        <div className="flex items-center gap-2">
          <Zap className="size-4 text-gold" />
          <h2 className="text-base font-semibold">Quick actions</h2>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
          {actions.map((a) =>
            "search" in a ? (
              <Link
                key={a.label}
                to={a.to}
                search={{ tab: a.search.tab }}
                className="flex flex-col items-center gap-2 rounded-xl border border-border bg-secondary/60 px-3 py-4 text-center text-xs font-semibold transition-colors hover:bg-secondary"
              >
                <a.icon className="size-5 text-primary" />
                {a.label}
              </Link>
            ) : (
              <Link
                key={a.label}
                to={a.to}
                className="flex flex-col items-center gap-2 rounded-xl border border-border bg-secondary/60 px-3 py-4 text-center text-xs font-semibold transition-colors hover:bg-secondary"
              >
                <a.icon className="size-5 text-primary" />
                {a.label}
              </Link>
            ),
          )}
          <button
            type="button"
            onClick={exportCsv}
            className="flex flex-col items-center gap-2 rounded-xl border border-border bg-secondary/60 px-3 py-4 text-center text-xs font-semibold transition-colors hover:bg-secondary"
          >
            <Download className="size-5 text-primary" />
            Export data
          </button>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="surface-card p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="size-4 text-destructive" />
              <h2 className="text-base font-semibold">Top fee defaulters</h2>
            </div>
            <Link to="/fees" className="text-xs font-medium text-primary hover:underline">
              View all
            </Link>
          </div>
          <ul className="mt-3 divide-y divide-border">
            {(kpis.data?.defaulters ?? []).length ? (
              kpis.data!.defaulters.map((d) => (
                <li key={d.studentId} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{d.name}</p>
                    <p className="text-xs text-muted-foreground">{d.className}</p>
                  </div>
                  <p className="text-sm font-semibold text-destructive">{inr(d.due)}</p>
                  <Button size="sm" onClick={() => setPayTarget(d)}>
                    Collect
                  </Button>
                </li>
              ))
            ) : (
              <li className="py-6 text-center text-sm text-muted-foreground">No pending dues.</li>
            )}
          </ul>
        </section>

        <section className="surface-card p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Recent payments</h2>
            <Link to="/fees" search={{ tab: "history" }} className="text-xs font-medium text-primary hover:underline">
              View all
            </Link>
          </div>
          <ul className="mt-3 divide-y divide-border">
            {(kpis.data?.recent ?? []).length ? (
              kpis.data!.recent.map((p) => (
                <li key={p.receipt_no} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-mono text-xs text-muted-foreground">{p.receipt_no}</p>
                    <p className="truncate text-sm font-medium">{p.students?.full_name ?? "—"}</p>
                  </div>
                  <Badge variant="secondary" className="capitalize">
                    {p.method.replace("_", " ")}
                  </Badge>
                  <p className="text-sm font-semibold">{inr(p.amount)}</p>
                </li>
              ))
            ) : (
              <li className="py-6 text-center text-sm text-muted-foreground">No payments yet.</li>
            )}
          </ul>
        </section>
      </div>

      <section className="surface-card mt-6 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="size-4 text-gold" />
            <h2 className="text-base font-semibold">Latest notices</h2>
          </div>
          <Link to="/website" className="text-xs font-medium text-primary hover:underline">
            Manage
          </Link>
        </div>
        <ul className="mt-3 divide-y divide-border">
          {(notices.data ?? []).length ? (
            notices.data!.map((n) => (
              <li key={n.id} className="py-3">
                <p className="text-sm font-medium">{n.title}</p>
                <p className="text-xs text-muted-foreground">{n.body}</p>
              </li>
            ))
          ) : (
            <li className="py-6 text-center text-sm text-muted-foreground">No notices yet.</li>
          )}
        </ul>
      </section>

      <Dialog open={payTarget !== null} onOpenChange={(o) => !o && setPayTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Collect fee — {payTarget?.name}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4">
            <div>
              <Label>Amount (₹)</Label>
              <Input
                type="number"
                min={1}
                className="mt-1.5"
                value={payTarget ? String(payTarget.due) : ""}
                onChange={() => {}}
                readOnly
              />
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
              onClick={() =>
                payTarget &&
                collect.mutate({ target: payTarget, amount: Number(payTarget.due), method: payMethod, paidOn: payDate })
              }
              disabled={collect.isPending}
            >
              {collect.isPending ? "Recording…" : "Record payment"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </PortalShell>
  );
}
