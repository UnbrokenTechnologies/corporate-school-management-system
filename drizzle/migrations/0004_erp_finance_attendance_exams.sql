-- ERP phase 2: fees, expenses, attendance, exams & marks

CREATE TABLE public.fee_structures (
  id uuid primary key default gen_random_uuid(),
  class_id uuid references public.classes(id) on delete cascade,
  title text not null,
  amount numeric(12,2) not null check (amount >= 0),
  frequency text not null default 'monthly' check (frequency in ('monthly','term','annual','one_time')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

CREATE TABLE public.fee_dues (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  title text not null,
  amount numeric(12,2) not null check (amount >= 0),
  due_on date not null,
  status text not null default 'due' check (status in ('due','paid','waived')),
  created_at timestamptz not null default now()
);

CREATE TABLE public.fee_payments (
  id uuid primary key default gen_random_uuid(),
  receipt_no text not null,
  student_id uuid not null references public.students(id) on delete cascade,
  fee_due_id uuid references public.fee_dues(id) on delete set null,
  amount numeric(12,2) not null check (amount > 0),
  method text not null default 'cash' check (method in ('cash','upi','bank_transfer','cheque','card')),
  paid_on date not null default current_date,
  note text,
  created_at timestamptz not null default now()
);

CREATE TABLE public.expenses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  amount numeric(12,2) not null check (amount >= 0),
  spent_on date not null default current_date,
  note text,
  created_at timestamptz not null default now()
);

CREATE TABLE public.attendance_records (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  attendance_date date not null,
  status text not null check (status in ('present','absent','late','leave')),
  note text,
  created_at timestamptz not null default now(),
  unique (student_id, attendance_date)
);

CREATE TABLE public.exams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  start_date date,
  end_date date,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

CREATE TABLE public.marks (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  subject text not null,
  max_marks numeric(6,1) not null default 100 check (max_marks > 0),
  marks_obtained numeric(6,1) check (marks_obtained IS NULL OR (marks_obtained >= 0 AND marks_obtained <= max_marks)),
  created_at timestamptz not null default now(),
  unique (exam_id, student_id, subject)
);

CREATE INDEX idx_fee_dues_student ON public.fee_dues(student_id);
CREATE INDEX idx_fee_dues_status ON public.fee_dues(status);
CREATE INDEX idx_fee_payments_student ON public.fee_payments(student_id, paid_on);
CREATE INDEX idx_attendance_date ON public.attendance_records(attendance_date);
CREATE INDEX idx_marks_exam ON public.marks(exam_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.fee_structures TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.fee_dues TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.fee_payments TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.expenses TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.attendance_records TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.exams TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.marks TO authenticated;
GRANT ALL ON public.fee_structures TO service_role;
GRANT ALL ON public.fee_dues TO service_role;
GRANT ALL ON public.fee_payments TO service_role;
GRANT ALL ON public.expenses TO service_role;
GRANT ALL ON public.attendance_records TO service_role;
GRANT ALL ON public.exams TO service_role;
GRANT ALL ON public.marks TO service_role;

ALTER TABLE public.fee_structures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fee_dues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fee_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marks ENABLE ROW LEVEL SECURITY;

-- Accounts data: staff admins, accountants and teachers read; admins & accountants write.
CREATE POLICY "staff read fee_structures" ON public.fee_structures FOR SELECT TO authenticated
  USING (public.is_staff_admin(auth.uid()) OR public.has_role(auth.uid(),'accountant') OR public.has_role(auth.uid(),'teacher'));
CREATE POLICY "accounts manage fee_structures" ON public.fee_structures FOR ALL TO authenticated
  USING (public.is_staff_admin(auth.uid()) OR public.has_role(auth.uid(),'accountant'))
  WITH CHECK (public.is_staff_admin(auth.uid()) OR public.has_role(auth.uid(),'accountant'));

CREATE POLICY "staff read fee_dues" ON public.fee_dues FOR SELECT TO authenticated
  USING (public.is_staff_admin(auth.uid()) OR public.has_role(auth.uid(),'accountant') OR public.has_role(auth.uid(),'teacher'));
CREATE POLICY "accounts manage fee_dues" ON public.fee_dues FOR ALL TO authenticated
  USING (public.is_staff_admin(auth.uid()) OR public.has_role(auth.uid(),'accountant'))
  WITH CHECK (public.is_staff_admin(auth.uid()) OR public.has_role(auth.uid(),'accountant'));

CREATE POLICY "staff read fee_payments" ON public.fee_payments FOR SELECT TO authenticated
  USING (public.is_staff_admin(auth.uid()) OR public.has_role(auth.uid(),'accountant') OR public.has_role(auth.uid(),'teacher'));
CREATE POLICY "accounts manage fee_payments" ON public.fee_payments FOR ALL TO authenticated
  USING (public.is_staff_admin(auth.uid()) OR public.has_role(auth.uid(),'accountant'))
  WITH CHECK (public.is_staff_admin(auth.uid()) OR public.has_role(auth.uid(),'accountant'));

CREATE POLICY "staff read expenses" ON public.expenses FOR SELECT TO authenticated
  USING (public.is_staff_admin(auth.uid()) OR public.has_role(auth.uid(),'accountant') OR public.has_role(auth.uid(),'teacher'));
CREATE POLICY "accounts manage expenses" ON public.expenses FOR ALL TO authenticated
  USING (public.is_staff_admin(auth.uid()) OR public.has_role(auth.uid(),'accountant'))
  WITH CHECK (public.is_staff_admin(auth.uid()) OR public.has_role(auth.uid(),'accountant'));

-- Attendance & exams: staff admins and teachers read; teachers mark, admins manage.
CREATE POLICY "staff read attendance" ON public.attendance_records FOR SELECT TO authenticated
  USING (
    public.is_staff_admin(auth.uid())
    OR public.has_role(auth.uid(),'teacher')
    OR public.has_role(auth.uid(),'accountant')
    OR EXISTS (SELECT 1 FROM public.students s WHERE s.id = attendance_records.student_id AND s.user_id = auth.uid())
  );
CREATE POLICY "teachers mark attendance" ON public.attendance_records FOR INSERT TO authenticated
  WITH CHECK (public.is_staff_admin(auth.uid()) OR public.has_role(auth.uid(),'teacher'));
CREATE POLICY "teachers update attendance" ON public.attendance_records FOR UPDATE TO authenticated
  USING (public.is_staff_admin(auth.uid()) OR public.has_role(auth.uid(),'teacher'))
  WITH CHECK (public.is_staff_admin(auth.uid()) OR public.has_role(auth.uid(),'teacher'));
CREATE POLICY "admins delete attendance" ON public.attendance_records FOR DELETE TO authenticated
  USING (public.is_staff_admin(auth.uid()));

CREATE POLICY "staff read exams" ON public.exams FOR SELECT TO authenticated
  USING (public.is_staff_admin(auth.uid()) OR public.has_role(auth.uid(),'teacher'));
CREATE POLICY "academics manage exams" ON public.exams FOR ALL TO authenticated
  USING (public.is_staff_admin(auth.uid()) OR public.has_role(auth.uid(),'teacher'))
  WITH CHECK (public.is_staff_admin(auth.uid()) OR public.has_role(auth.uid(),'teacher'));

CREATE POLICY "staff read marks" ON public.marks FOR SELECT TO authenticated
  USING (public.is_staff_admin(auth.uid()) OR public.has_role(auth.uid(),'teacher'));
CREATE POLICY "teachers manage marks" ON public.marks FOR ALL TO authenticated
  USING (public.is_staff_admin(auth.uid()) OR public.has_role(auth.uid(),'teacher'))
  WITH CHECK (public.is_staff_admin(auth.uid()) OR public.has_role(auth.uid(),'teacher'));

-- Accountants and teachers need class rosters to collect fees and mark attendance.
CREATE POLICY "finance and teaching staff read students" ON public.students
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(),'accountant') OR public.has_role(auth.uid(),'teacher'));

-- Auto receipt numbers: RCP-YYMM-00001
CREATE SEQUENCE public.fee_receipt_seq START 1;
GRANT USAGE ON SEQUENCE public.fee_receipt_seq TO authenticated;

CREATE OR REPLACE FUNCTION public.set_fee_receipt_no()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.receipt_no IS NULL OR NEW.receipt_no = '' THEN
    NEW.receipt_no := 'RCP-' || to_char(now(),'YYMM') || '-' || lpad(nextval('public.fee_receipt_seq')::text, 5, '0');
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER fee_payments_set_receipt
BEFORE INSERT ON public.fee_payments
FOR EACH ROW EXECUTE FUNCTION public.set_fee_receipt_no();

CREATE UNIQUE INDEX idx_fee_payments_receipt ON public.fee_payments(receipt_no);
