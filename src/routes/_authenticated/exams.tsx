import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ClipboardList, Plus, Trash2 } from "lucide-react";

import { PortalShell } from "@/components/portal/PortalShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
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
import { examsQuery, gradeFor, marksQuery, num } from "@/lib/erp";

export const Route = createFileRoute("/_authenticated/exams")({
  head: () => ({ meta: [{ title: "Exams & Marks — Springfield School ERP" }] }),
  component: ExamsPage,
});

function ExamsPage() {
  const { hasPermission } = useAuth();
  const canManage = hasPermission("exams.manage");

  return (
    <PortalShell title="Exams & Marks" description="Exam schedule, marks entry and class results.">
      <Tabs defaultValue="exams">
        <TabsList>
          <TabsTrigger value="exams">Exams</TabsTrigger>
          <TabsTrigger value="entry">Marks entry</TabsTrigger>
          <TabsTrigger value="results">Class result</TabsTrigger>
        </TabsList>
        <TabsContent value="exams" className="mt-5">
          <ExamsTab canManage={canManage} />
        </TabsContent>
        <TabsContent value="entry" className="mt-5">
          <EntryTab canManage={canManage} />
        </TabsContent>
        <TabsContent value="results" className="mt-5">
          <ResultsTab />
        </TabsContent>
      </Tabs>
    </PortalShell>
  );
}

function ExamsTab({ canManage }: { canManage: boolean }) {
  const qc = useQueryClient();
  const exams = useQuery(examsQuery);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", start_date: "", end_date: "" });

  const create = useMutation({
    mutationFn: async () => {
      if (!form.name.trim()) throw new Error("Exam name is required.");
      const { error } = await supabase.from("exams").insert({
        name: form.name.trim(),
        start_date: form.start_date || null,
        end_date: form.end_date || null,
      });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Exam created");
      setForm({ name: "", start_date: "", end_date: "" });
      setOpen(false);
      qc.invalidateQueries({ queryKey: ["exams"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const togglePublish = useMutation({
    mutationFn: async (p: { id: string; is_published: boolean }) => {
      const { error } = await supabase.from("exams").update({ is_published: p.is_published }).eq("id", p.id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["exams"] }),
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("exams").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Exam deleted");
      qc.invalidateQueries({ queryKey: ["exams"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-4">
      {canManage ? (
        <div className="flex justify-end">
          <Dialog open={open} onOpenChange={setOpen}>
            <Button onClick={() => setOpen(true)}>
              <Plus className="size-4" /> Add exam
            </Button>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>New exam</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4">
                <div>
                  <Label>Name</Label>
                  <Input className="mt-1.5" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Mid-term examination" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Starts on</Label>
                    <Input type="date" className="mt-1.5" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} />
                  </div>
                  <div>
                    <Label>Ends on</Label>
                    <Input type="date" className="mt-1.5" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} />
                  </div>
                </div>
                <Button onClick={() => create.mutate()} disabled={create.isPending}>
                  {create.isPending ? "Saving…" : "Create exam"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      ) : null}

      <div className="surface-card overflow-hidden">
        {exams.isLoading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-10" />
            ))}
          </div>
        ) : (exams.data ?? []).length === 0 ? (
          <div className="grid place-items-center gap-2 p-14 text-center">
            <ClipboardList className="size-8 text-muted-foreground" />
            <p className="font-semibold">No exams yet</p>
            <p className="text-sm text-muted-foreground">Create an exam, then enter marks per class and subject.</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Exam</TableHead>
                <TableHead>Window</TableHead>
                <TableHead>Published</TableHead>
                {canManage ? <TableHead /> : null}
              </TableRow>
            </TableHeader>
            <TableBody>
              {(exams.data ?? []).map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="font-medium">{e.name}</TableCell>
                  <TableCell>
                    {e.start_date ? `${e.start_date}${e.end_date ? ` → ${e.end_date}` : ""}` : "—"}
                  </TableCell>
                  <TableCell>
                    {canManage ? (
                      <Switch checked={e.is_published} onCheckedChange={(v) => togglePublish.mutate({ id: e.id, is_published: v })} />
                    ) : (
                      <Badge variant={e.is_published ? "secondary" : "outline"}>{e.is_published ? "Published" : "Draft"}</Badge>
                    )}
                  </TableCell>
                  {canManage ? (
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" aria-label="Delete exam" onClick={() => remove.mutate(e.id)}>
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

function EntryTab({ canManage }: { canManage: boolean }) {
  const qc = useQueryClient();
  const classes = useQuery(classesQuery);
  const exams = useQuery(examsQuery);
  const [examId, setExamId] = useState("");
  const [classId, setClassId] = useState("");
  const [subject, setSubject] = useState("");
  const [maxMarks, setMaxMarks] = useState("100");

  const marks = useQuery({ ...marksQuery(examId || "none"), enabled: Boolean(examId) });
  const students = useQuery(studentsQuery);

  const roster = useMemo(
    () => (students.data ?? []).filter((s) => s.status === "active" && s.class_id === classId),
    [students.data, classId],
  );

  const existing = useMemo(() => {
    const map = new Map<string, number | null>();
    for (const m of marks.data ?? []) {
      if (m.subject.toLowerCase() === subject.trim().toLowerCase()) map.set(m.student_id, m.marks_obtained === null ? null : num(m.marks_obtained));
    }
    return map;
  }, [marks.data, subject]);

  const [draft, setDraft] = useState<Record<string, string>>({});

  const save = useMutation({
    mutationFn: async () => {
      const sub = subject.trim();
      if (!sub) throw new Error("Enter a subject name.");
      const max = Number(maxMarks);
      if (!max || max <= 0) throw new Error("Enter valid maximum marks.");
      const payload = [];
      for (const s of roster) {
        const raw = draft[s.id]?.trim();
        if (raw === undefined || raw === "") continue;
        const value = Number(raw);
        if (Number.isNaN(value) || value < 0 || value > max) {
          throw new Error(`Marks for ${s.full_name} must be between 0 and ${max}.`);
        }
        payload.push({ exam_id: examId, student_id: s.id, subject: sub, max_marks: max, marks_obtained: value });
      }
      if (!payload.length) throw new Error("Enter at least one mark.");
      const { error } = await supabase.from("marks").upsert(payload, { onConflict: "exam_id,student_id,subject" });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Marks saved");
      setDraft({});
      qc.invalidateQueries({ queryKey: ["marks"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="max-w-xs">
          <Label>Exam</Label>
          <Select value={examId} onValueChange={setExamId}>
            <SelectTrigger className="mt-1.5">
              <SelectValue placeholder="Select exam" />
            </SelectTrigger>
            <SelectContent>
              {(exams.data ?? []).map((e) => (
                <SelectItem key={e.id} value={e.id}>
                  {e.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="max-w-xs">
          <Label>Class</Label>
          <Select value={classId} onValueChange={setClassId}>
            <SelectTrigger className="mt-1.5">
              <SelectValue placeholder="Select class" />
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
          <Label>Subject</Label>
          <Input className="mt-1.5 w-40" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Mathematics" />
        </div>
        <div>
          <Label>Max marks</Label>
          <Input type="number" min={1} className="mt-1.5 w-28" value={maxMarks} onChange={(e) => setMaxMarks(e.target.value)} />
        </div>
      </div>

      {!examId || !classId ? (
        <div className="surface-card grid place-items-center gap-2 p-14 text-center">
          <ClipboardList className="size-8 text-muted-foreground" />
          <p className="font-semibold">Pick an exam and class</p>
          <p className="text-sm text-muted-foreground">The marks sheet appears here.</p>
        </div>
      ) : roster.length === 0 ? (
        <div className="surface-card grid place-items-center gap-2 p-14 text-center">
          <p className="font-semibold">No active students in this class</p>
        </div>
      ) : (
        <div className="surface-card overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead className="w-40 text-right">Marks (0–{maxMarks || "?"})</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {roster.map((s) => {
                const saved = existing.get(s.id);
                return (
                  <TableRow key={s.id}>
                    <TableCell className="font-medium">{s.full_name}</TableCell>
                    <TableCell className="text-right">
                      <Input
                        type="number"
                        min={0}
                        max={Number(maxMarks) || undefined}
                        className="ml-auto w-28 text-right"
                        value={draft[s.id] ?? (saved === undefined || saved === null ? "" : String(saved))}
                        onChange={(e) => setDraft({ ...draft, [s.id]: e.target.value })}
                        disabled={!canManage}
                      />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          {canManage ? (
            <div className="flex justify-end border-t border-border p-4">
              <Button onClick={() => save.mutate()} disabled={save.isPending}>
                {save.isPending ? "Saving…" : "Save marks"}
              </Button>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

function ResultsTab() {
  const classes = useQuery(classesQuery);
  const exams = useQuery(examsQuery);
  const [examId, setExamId] = useState("");
  const [classId, setClassId] = useState("");

  const marks = useQuery({ ...marksQuery(examId || "none"), enabled: Boolean(examId) });
  const students = useQuery(studentsQuery);

  const roster = useMemo(
    () => (students.data ?? []).filter((s) => s.status === "active" && s.class_id === classId),
    [students.data, classId],
  );

  const subjects = useMemo(() => {
    const set = new Map<string, number>();
    for (const m of marks.data ?? []) {
      if (m.students?.class_id !== classId) continue;
      if (!set.has(m.subject)) set.set(m.subject, num(m.max_marks));
    }
    return [...set.entries()].map(([name, max]) => ({ name, max }));
  }, [marks.data, classId]);

  const rows = useMemo(() => {
    return roster
      .map((s) => {
        const cells = subjects.map((sub) => {
          const m = (marks.data ?? []).find((x) => x.student_id === s.id && x.subject === sub.name);
          return m && m.marks_obtained !== null ? num(m.marks_obtained) : null;
        });
        const scored = cells.filter((c): c is number => c !== null);
        const total = scored.reduce((a, b) => a + b, 0);
        const outOf = subjects.reduce((a, b) => a + num(b.max), 0);
        const pct = outOf ? Math.round((total / outOf) * 100) : null;
        return { student: s, cells, total, outOf, pct };
      })
      .sort((a, b) => (b.pct ?? -1) - (a.pct ?? -1));
  }, [roster, subjects, marks.data]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="max-w-xs">
          <Label>Exam</Label>
          <Select value={examId} onValueChange={setExamId}>
            <SelectTrigger className="mt-1.5">
              <SelectValue placeholder="Select exam" />
            </SelectTrigger>
            <SelectContent>
              {(exams.data ?? []).map((e) => (
                <SelectItem key={e.id} value={e.id}>
                  {e.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="max-w-xs">
          <Label>Class</Label>
          <Select value={classId} onValueChange={setClassId}>
            <SelectTrigger className="mt-1.5">
              <SelectValue placeholder="Select class" />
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
      </div>

      {!examId || !classId ? (
        <p className="text-sm text-muted-foreground">Select an exam and class to see the compiled result sheet.</p>
      ) : marks.isLoading ? (
        <div className="surface-card space-y-2 p-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-10" />
          ))}
        </div>
      ) : rows.length === 0 || subjects.length === 0 ? (
        <div className="surface-card grid place-items-center gap-2 p-14 text-center">
          <ClipboardList className="size-8 text-muted-foreground" />
          <p className="font-semibold">No marks for this exam and class yet</p>
          <p className="text-sm text-muted-foreground">Enter marks under the Marks entry tab first.</p>
        </div>
      ) : (
        <div className="surface-card overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Rank</TableHead>
                <TableHead>Student</TableHead>
                {subjects.map((s) => (
                  <TableHead key={s.name} className="text-right">
                    {s.name}
                    <span className="block text-xs font-normal text-muted-foreground">/ {s.max}</span>
                  </TableHead>
                ))}
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-right">%</TableHead>
                <TableHead className="text-right">Grade</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r, i) => (
                <TableRow key={r.student.id}>
                  <TableCell className="font-medium">{i + 1}</TableCell>
                  <TableCell className="font-medium">{r.student.full_name}</TableCell>
                  {r.cells.map((c, idx) => (
                    <TableCell key={idx} className="text-right">
                      {c === null ? <span className="text-muted-foreground">—</span> : c}
                    </TableCell>
                  ))}
                  <TableCell className="text-right font-semibold">
                    {r.total}
                    <span className="text-xs font-normal text-muted-foreground"> / {r.outOf}</span>
                  </TableCell>
                  <TableCell className="text-right font-semibold">{r.pct ?? "—"}</TableCell>
                  <TableCell className="text-right">
                    {r.pct === null ? (
                      "—"
                    ) : (
                      <Badge variant={r.pct >= 40 ? "secondary" : "destructive"}>{gradeFor(r.pct)}</Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
