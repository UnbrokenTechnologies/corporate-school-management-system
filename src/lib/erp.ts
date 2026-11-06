import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";

async function rows<T>(
  promise: PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
): Promise<T[]> {
  const { data, error } = await promise;
  if (error) throw new Error(error.message);
  return (data ?? []) as T[];
}

/** ₹ formatting with Indian digit grouping. */
export const inr = (value: unknown) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value ?? 0));

export const num = (value: unknown) => Number(value ?? 0);

export const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export const monthKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

export const lastMonthKeys = (count: number) => {
  const out: string[] = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i--) {
    out.push(monthKey(new Date(now.getFullYear(), now.getMonth() - i, 1)));
  }
  return out;
};

export const monthLabel = (key: string) => {
  const [y = 2020, m = 1] = key.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
};

export const gradeFor = (pct: number) =>
  pct >= 90 ? "A+" : pct >= 80 ? "A" : pct >= 70 ? "B" : pct >= 60 ? "C" : pct >= 50 ? "D" : pct >= 40 ? "E" : "F";

/* ---------- Fees & finance ---------- */

export const feeDuesQuery = queryOptions({
  queryKey: ["fee_dues"],
  queryFn: () =>
    rows(
      supabase
        .from("fee_dues")
        .select("*, students(full_name, admission_no, classes(name))")
        .order("due_on", { ascending: false })
        .limit(500),
    ),
});

export const feeStructuresQuery = queryOptions({
  queryKey: ["fee_structures"],
  queryFn: () =>
    rows(
      supabase
        .from("fee_structures")
        .select("*, classes(name)")
        .order("created_at", { ascending: false }),
    ),
});

export const feePaymentsQuery = queryOptions({
  queryKey: ["fee_payments"],
  queryFn: () =>
    rows(
      supabase
        .from("fee_payments")
        .select("*, students(full_name, admission_no)")
        .order("created_at", { ascending: false })
        .limit(300),
    ),
});

export const expensesQuery = queryOptions({
  queryKey: ["expenses"],
  queryFn: () =>
    rows(supabase.from("expenses").select("*").order("spent_on", { ascending: false }).limit(300)),
});

/* ---------- Attendance ---------- */

export const attendanceDayQuery = (date: string) =>
  queryOptions({
    queryKey: ["attendance_day", date],
    queryFn: () =>
      rows(
        supabase
          .from("attendance_records")
          .select("*, students(full_name, classes(name))")
          .eq("attendance_date", date),
      ),
  });

export const attendanceClassRangeQuery = (classId: string, fromISO: string) =>
  queryOptions({
    queryKey: ["attendance_range", classId, fromISO],
    queryFn: () =>
      rows(
        supabase
          .from("attendance_records")
          .select("status, attendance_date, students!inner(class_id)")
          .eq("students.class_id", classId)
          .gte("attendance_date", fromISO),
      ),
  });

/* ---------- Exams & marks ---------- */

export const examsQuery = queryOptions({
  queryKey: ["exams"],
  queryFn: () => rows(supabase.from("exams").select("*").order("created_at", { ascending: false })),
});

export const marksQuery = (examId: string) =>
  queryOptions({
    queryKey: ["marks", examId],
    queryFn: () =>
      rows(
        supabase
          .from("marks")
          .select("*, students(full_name, class_id)")
          .eq("exam_id", examId),
      ),
  });
