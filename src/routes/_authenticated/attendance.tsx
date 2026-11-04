import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { CalendarCheck2, CircleCheck, Clock, Plane, XCircle } from "lucide-react";

import { PortalShell } from "@/components/portal/PortalShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { classesQuery, studentsQuery } from "@/lib/academics";
import { attendanceClassRangeQuery, attendanceDayQuery, todayISO } from "@/lib/erp";

export const Route = createFileRoute("/_authenticated/attendance")({
  head: () => ({ meta: [{ title: "Attendance — Springfield School ERP" }] }),
  component: AttendancePage,
});

const STATUSES = [
  { key: "present", label: "Present", icon: CircleCheck, active: "bg-success text-success-foreground" },
  { key: "absent", label: "Absent", icon: XCircle, active: "bg-destructive text-destructive-foreground" },
  { key: "late", label: "Late", icon: Clock, active: "bg-warning text-warning-foreground" },
  { key: "leave", label: "Leave", icon: Plane, active: "bg-navy text-navy-foreground" },
] as const;

function AttendancePage() {
  return (
    <PortalShell title="Attendance" description="Mark the daily register and review attendance summaries.">
      <Tabs defaultValue="register">
        <TabsList>
          <TabsTrigger value="register">Daily register</TabsTrigger>
          <TabsTrigger value="report">Summary</TabsTrigger>
        </TabsList>
        <TabsContent value="register" className="mt-5">
          <RegisterTab />
        </TabsContent>
        <TabsContent value="report" className="mt-5">
          <ReportTab />
        </TabsContent>
      </Tabs>
    </PortalShell>
  );
}

function RegisterTab() {
  const qc = useQueryClient();
  const { hasPermission } = useAuth();
  const classes = useQuery(classesQuery);
  const [classId, setClassId] = useState("");
  const [date, setDate] = useState(todayISO());

  const students = useQuery(studentsQuery);
  const day = useQuery({ ...attendanceDayQuery(date), enabled: Boolean(classId) });

  const roster = useMemo(
    () => (students.data ?? []).filter((s) => s.status === "active" && s.class_id === classId),
    [students.data, classId],
  );

  const byStudent = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of day.data ?? []) map.set(r.student_id, r.status);
    return map;
  }, [day.data]);

  const counts = useMemo(() => {
    const c = { present: 0, absent: 0, late: 0, leave: 0 };
    for (const s of roster) {
      const st = byStudent.get(s.id);
      if (st && st in c) c[st as keyof typeof c] += 1;
    }
    return c;
  }, [roster, byStudent]);

  const mark = useMutation({
    mutationFn: async (p: { studentId: string; status: string }) => {
      const { error } = await supabase.from("attendance_records").upsert(
        { student_id: p.studentId, attendance_date: date, status: p.status },
        { onConflict: "student_id,attendance_date" },
      );
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["attendance_day"] });
      qc.invalidateQueries({ queryKey: ["attendance_range"] });
    },
    onError: (e: Error) => toast.error("Could not save attendance", { description: e.message }),
  });

  const canMark = hasPermission("attendance.mark");

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="max-w-xs">
          <Label>Class</Label>
          <Select value={classId} onValueChange={setClassId}>
            <SelectTrigger className="mt-1.5">
              <SelectValue placeholder="Select a class" />
            </SelectTrigger>
            <SelectContent>
              {classes.data?.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="att-date">Date</Label>
          <Input id="att-date" type="date" className="mt-1.5 w-44" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        {classId ? (
          <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
            {STATUSES.map((s) => (
              <Badge key={s.key} variant="secondary" className="gap-1.5 capitalize">
                <s.icon className="size-3" /> {counts[s.key as keyof typeof counts]}
              </Badge>
            ))}
            <Badge variant="outline">Unmarked {roster.length - (counts.present + counts.absent + counts.late + counts.leave)}</Badge>
          </div>
        ) : null}
      </div>

      {!classId ? (
        <div className="surface-card grid place-items-center gap-2 p-14 text-center">
          <CalendarCheck2 className="size-8 text-muted-foreground" />
          <p className="font-semibold">Select a class</p>
          <p className="text-sm text-muted-foreground">The class roster appears here for marking.</p>
        </div>
      ) : students.isLoading || day.isLoading ? (
        <div className="surface-card space-y-2 p-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-10" />
          ))}
        </div>
      ) : roster.length === 0 ? (
        <div className="surface-card grid place-items-center gap-2 p-14 text-center">
          <CalendarCheck2 className="size-8 text-muted-foreground" />
          <p className="font-semibold">No active students in this class</p>
        </div>
      ) : (
        <div className="surface-card overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Admission no.</TableHead>
                <TableHead>Student</TableHead>
                <TableHead className="text-right">Mark for {date}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {roster.map((s) => {
                const current = byStudent.get(s.id);
                return (
                  <TableRow key={s.id}>
                    <TableCell className="font-mono text-xs">{s.admission_no}</TableCell>
                    <TableCell className="font-medium">{s.full_name}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap justify-end gap-1.5">
                        {STATUSES.map((st) => (
                          <button
                            key={st.key}
                            type="button"
                            disabled={!canMark || mark.isPending}
                            onClick={() => mark.mutate({ studentId: s.id, status: st.key })}
                            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
                              current === st.key
                                ? st.active
                                : "border border-border bg-secondary/60 text-muted-foreground hover:bg-secondary"
                            }`}
                          >
                            <st.icon className="size-3.5" /> {st.label}
                          </button>
                        ))}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
      {!canMark ? (
        <p className="text-xs text-muted-foreground">
          You have view access; ask an administrator or the class teacher to mark the register.
        </p>
      ) : null}
    </div>
  );
}

function ReportTab() {
  const classes = useQuery(classesQuery);
  const [classId, setClassId] = useState("");
  const from = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }, []);

  const range = useQuery({ ...attendanceClassRangeQuery(classId || "none", from), enabled: Boolean(classId) });

  const summary = useMemo(() => {
    const c = { present: 0, absent: 0, late: 0, leave: 0 };
    for (const r of range.data ?? []) {
      if (r.status in c) c[r.status as keyof typeof c] += 1;
    }
    const total = c.present + c.absent + c.late + c.leave;
    const pct = total ? Math.round(((c.present + c.late) / total) * 100) : 0;
    return { ...c, total, pct };
  }, [range.data]);

  return (
    <div className="space-y-4">
      <div className="max-w-xs">
        <Label>Class</Label>
        <Select value={classId} onValueChange={setClassId}>
          <SelectTrigger className="mt-1.5">
            <SelectValue placeholder="Select a class" />
          </SelectTrigger>
          <SelectContent>
            {classes.data?.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {classId && !range.isLoading ? (
        <>
          <div className="grid gap-4 sm:grid-cols-3 xl:grid-cols-5">
            {STATUSES.map((s) => (
              <div key={s.key} className="surface-card p-5">
                <p className="font-display text-3xl font-semibold">{summary[s.key as keyof typeof summary] as number}</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-medium">
                  <s.icon className="size-4 text-primary" /> {s.label}
                </p>
              </div>
            ))}
            <div className="surface-card bg-navy p-5 text-navy-foreground">
              <p className="font-display text-3xl font-semibold">{summary.pct}%</p>
              <p className="mt-1 text-sm font-medium">Attendance rate</p>
              <p className="text-xs opacity-70">Last 30 days</p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">Counts across {summary.total} marked entries since {from}.</p>
        </>
      ) : range.isLoading ? (
        <div className="surface-card space-y-2 p-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-16" />
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Select a class to see its 30-day summary.</p>
      )}
    </div>
  );
}
