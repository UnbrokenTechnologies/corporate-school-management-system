-- Reference-image modules: operational permissions, normalized academics, session history, payroll, audit and guarded workflows.

INSERT INTO public.permissions (code, module, description) VALUES
  ('admissions.manage', 'admissions', 'Convert verified admissions enquiries into student records'),
  ('students.promote', 'students', 'Promote active students into the next class and preserve session history'),
  ('students.archive', 'students', 'Mark students as passed out while retaining their history'),
  ('session_reports.view', 'reports', 'View academic session history reports'),
  ('fees.audit', 'fees', 'View fee change and deletion audit records'),
  ('reports.view', 'reports', 'View school operational and finance reports'),
  ('subjects.view', 'academics', 'View subject catalogue and class-subject mappings'),
  ('subjects.manage', 'academics', 'Manage subjects and class-subject mappings'),
  ('exam_schedule.view', 'academics', 'View scheduled examinations'),
  ('exam_schedule.manage', 'academics', 'Manage scheduled examinations'),
  ('staff.view', 'staff', 'View staff directory'),
  ('staff.manage', 'staff', 'Manage staff directory'),
  ('payroll.view', 'payroll', 'View salary records and reports'),
  ('payroll.manage', 'payroll', 'Create and update salary records'),
  ('users.manage', 'settings', 'Manage registered user roles'),
  ('admin.settings', 'settings', 'Manage academic sessions and administration settings'),
  ('attendance.report', 'attendance', 'View attendance reports')
ON CONFLICT (code) DO NOTHING;

-- Full access for school administrators and principals.
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r CROSS JOIN public.permissions p
WHERE r.code IN ('super_admin','admin','principal')
  AND p.code IN (
    'admissions.manage','students.promote','students.archive','session_reports.view',
    'fees.audit','reports.view','subjects.view','subjects.manage','exam_schedule.view',
    'exam_schedule.manage','staff.view','staff.manage','payroll.view','payroll.manage',
    'users.manage','admin.settings','attendance.report'
  )
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Existing specialists receive only the functions relevant to their work.
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r CROSS JOIN public.permissions p
WHERE (r.code = 'accountant' AND p.code IN ('reports.view','fees.audit','payroll.view'))
   OR (r.code IN ('teacher','class_teacher','academic_coordinator') AND p.code IN (
    'subjects.view','exam_schedule.view','attendance.report','session_reports.view'
  ))
   OR (r.code = 'hr' AND p.code IN ('staff.view','staff.manage','payroll.view','payroll.manage'))
   OR (r.code = 'receptionist' AND p.code IN ('admissions.manage'))
ON CONFLICT (role_id, permission_id) DO NOTHING;

CREATE TABLE public.subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  code text UNIQUE,
  description text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.subjects TO authenticated;
GRANT ALL ON public.subjects TO service_role;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "authorized staff manage subjects" ON public.subjects FOR ALL TO authenticated
  USING ((select public.has_permission((select auth.uid()), 'subjects.manage')) OR (select public.is_staff_admin((select auth.uid()))))
  WITH CHECK ((select public.has_permission((select auth.uid()), 'subjects.manage')) OR (select public.is_staff_admin((select auth.uid()))));
CREATE POLICY "authorized staff read subjects" ON public.subjects FOR SELECT TO authenticated
  USING ((select public.has_permission((select auth.uid()), 'subjects.view')) OR (select public.has_permission((select auth.uid()), 'subjects.manage')) OR (select public.is_staff_admin((select auth.uid()))));

CREATE TABLE public.class_subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id uuid NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  subject_id uuid NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  teacher_id uuid REFERENCES public.teachers(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (class_id, subject_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.class_subjects TO authenticated;
GRANT ALL ON public.class_subjects TO service_role;
ALTER TABLE public.class_subjects ENABLE ROW LEVEL SECURITY;
CREATE INDEX class_subjects_subject_id_idx ON public.class_subjects(subject_id);
CREATE INDEX class_subjects_teacher_id_idx ON public.class_subjects(teacher_id);
CREATE POLICY "authorized staff manage class subjects" ON public.class_subjects FOR ALL TO authenticated
  USING ((select public.has_permission((select auth.uid()), 'subjects.manage')) OR (select public.is_staff_admin((select auth.uid()))))
  WITH CHECK ((select public.has_permission((select auth.uid()), 'subjects.manage')) OR (select public.is_staff_admin((select auth.uid()))));
CREATE POLICY "authorized staff read class subjects" ON public.class_subjects FOR SELECT TO authenticated
  USING ((select public.has_permission((select auth.uid()), 'subjects.view')) OR (select public.has_permission((select auth.uid()), 'subjects.manage')) OR (select public.is_staff_admin((select auth.uid()))));

CREATE TABLE public.exam_schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id uuid NOT NULL REFERENCES public.exams(id) ON DELETE CASCADE,
  class_id uuid NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  subject_id uuid NOT NULL REFERENCES public.subjects(id) ON DELETE RESTRICT,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  venue text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT exam_schedules_time_order CHECK (ends_at > starts_at),
  UNIQUE (exam_id, class_id, subject_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.exam_schedules TO authenticated;
GRANT ALL ON public.exam_schedules TO service_role;
ALTER TABLE public.exam_schedules ENABLE ROW LEVEL SECURITY;
CREATE INDEX exam_schedules_class_id_idx ON public.exam_schedules(class_id);
CREATE INDEX exam_schedules_subject_id_idx ON public.exam_schedules(subject_id);
CREATE POLICY "authorized staff manage exam schedules" ON public.exam_schedules FOR ALL TO authenticated
  USING ((select public.has_permission((select auth.uid()), 'exam_schedule.manage')) OR (select public.is_staff_admin((select auth.uid()))))
  WITH CHECK ((select public.has_permission((select auth.uid()), 'exam_schedule.manage')) OR (select public.is_staff_admin((select auth.uid()))));
CREATE POLICY "authorized staff read exam schedules" ON public.exam_schedules FOR SELECT TO authenticated
  USING ((select public.has_permission((select auth.uid()), 'exam_schedule.view')) OR (select public.has_permission((select auth.uid()), 'exam_schedule.manage')) OR (select public.is_staff_admin((select auth.uid()))));

CREATE TABLE public.student_session_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE RESTRICT,
  academic_year_id uuid NOT NULL REFERENCES public.academic_years(id) ON DELETE RESTRICT,
  action text NOT NULL CHECK (action IN ('promoted','passed_out','admitted')),
  from_class_id uuid REFERENCES public.classes(id) ON DELETE SET NULL,
  from_class_name text,
  to_class_id uuid REFERENCES public.classes(id) ON DELETE SET NULL,
  to_class_name text,
  from_section_id uuid REFERENCES public.sections(id) ON DELETE SET NULL,
  from_section_name text,
  to_section_id uuid REFERENCES public.sections(id) ON DELETE SET NULL,
  to_section_name text,
  happened_on date NOT NULL DEFAULT current_date,
  actor_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.student_session_history TO authenticated;
GRANT ALL ON public.student_session_history TO service_role;
ALTER TABLE public.student_session_history ENABLE ROW LEVEL SECURITY;
CREATE INDEX student_session_history_student_id_idx ON public.student_session_history(student_id, happened_on DESC);
CREATE INDEX student_session_history_academic_year_id_idx ON public.student_session_history(academic_year_id);
CREATE POLICY "authorized staff manage student history" ON public.student_session_history FOR ALL TO authenticated
  USING ((select public.has_permission((select auth.uid()), 'students.promote')) OR (select public.has_permission((select auth.uid()), 'students.archive')) OR (select public.has_permission((select auth.uid()), 'session_reports.view')) OR (select public.is_staff_admin((select auth.uid()))))
  WITH CHECK ((select public.has_permission((select auth.uid()), 'students.promote')) OR (select public.has_permission((select auth.uid()), 'students.archive')) OR (select public.is_staff_admin((select auth.uid()))));
CREATE POLICY "authorized staff read student history" ON public.student_session_history FOR SELECT TO authenticated
  USING ((select public.has_permission((select auth.uid()), 'session_reports.view')) OR (select public.has_permission((select auth.uid()), 'students.promote')) OR (select public.has_permission((select auth.uid()), 'students.archive')) OR (select public.is_staff_admin((select auth.uid()))));

CREATE TABLE public.staff_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_no text NOT NULL UNIQUE,
  full_name text NOT NULL,
  designation text,
  department text,
  phone text,
  email text,
  joined_on date,
  is_active boolean NOT NULL DEFAULT true,
  profile_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.staff_members TO authenticated;
GRANT ALL ON public.staff_members TO service_role;
ALTER TABLE public.staff_members ENABLE ROW LEVEL SECURITY;
CREATE INDEX staff_members_profile_id_idx ON public.staff_members(profile_id);
CREATE POLICY "authorized staff manage staff directory" ON public.staff_members FOR ALL TO authenticated
  USING ((select public.has_permission((select auth.uid()), 'staff.manage')) OR (select public.is_staff_admin((select auth.uid()))))
  WITH CHECK ((select public.has_permission((select auth.uid()), 'staff.manage')) OR (select public.is_staff_admin((select auth.uid()))));
CREATE POLICY "authorized staff read staff directory" ON public.staff_members FOR SELECT TO authenticated
  USING ((select public.has_permission((select auth.uid()), 'staff.view')) OR (select public.has_permission((select auth.uid()), 'staff.manage')) OR (select public.is_staff_admin((select auth.uid()))));

CREATE TABLE public.salary_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  staff_id uuid NOT NULL REFERENCES public.staff_members(id) ON DELETE RESTRICT,
  period_start date NOT NULL,
  basic_pay numeric(12,2) NOT NULL DEFAULT 0 CHECK (basic_pay >= 0),
  allowances numeric(12,2) NOT NULL DEFAULT 0 CHECK (allowances >= 0),
  deductions numeric(12,2) NOT NULL DEFAULT 0 CHECK (deductions >= 0),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','paid')),
  paid_on date,
  payment_method text,
  note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (staff_id, period_start),
  CONSTRAINT salary_deductions_in_range CHECK (deductions <= basic_pay + allowances)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.salary_records TO authenticated;
GRANT ALL ON public.salary_records TO service_role;
ALTER TABLE public.salary_records ENABLE ROW LEVEL SECURITY;
CREATE INDEX salary_records_period_start_idx ON public.salary_records(period_start DESC);
CREATE POLICY "authorized staff manage salary records" ON public.salary_records FOR ALL TO authenticated
  USING ((select public.has_permission((select auth.uid()), 'payroll.manage')) OR (select public.is_staff_admin((select auth.uid()))))
  WITH CHECK ((select public.has_permission((select auth.uid()), 'payroll.manage')) OR (select public.is_staff_admin((select auth.uid()))));
CREATE POLICY "authorized staff read salary records" ON public.salary_records FOR SELECT TO authenticated
  USING ((select public.has_permission((select auth.uid()), 'payroll.view')) OR (select public.has_permission((select auth.uid()), 'payroll.manage')) OR (select public.is_staff_admin((select auth.uid()))));

CREATE TABLE public.fee_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  fee_due_id uuid,
  student_id uuid,
  operation text NOT NULL CHECK (operation IN ('created','updated','deleted')),
  old_values jsonb,
  new_values jsonb,
  actor_id uuid,
  recorded_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.fee_audit_log TO authenticated;
GRANT ALL ON public.fee_audit_log TO service_role;
ALTER TABLE public.fee_audit_log ENABLE ROW LEVEL SECURITY;
CREATE INDEX fee_audit_log_student_id_idx ON public.fee_audit_log(student_id, recorded_at DESC);
CREATE INDEX fee_audit_log_recorded_at_idx ON public.fee_audit_log(recorded_at DESC);
CREATE POLICY "authorized staff read fee audit" ON public.fee_audit_log FOR SELECT TO authenticated
  USING ((select public.has_permission((select auth.uid()), 'fees.audit')) OR (select public.is_staff_admin((select auth.uid()))));

CREATE OR REPLACE FUNCTION public.capture_fee_due_audit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.fee_audit_log (fee_due_id, student_id, operation, new_values, actor_id)
    VALUES (NEW.id, NEW.student_id, 'created', to_jsonb(NEW), auth.uid());
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    INSERT INTO public.fee_audit_log (fee_due_id, student_id, operation, old_values, new_values, actor_id)
    VALUES (NEW.id, NEW.student_id, 'updated', to_jsonb(OLD), to_jsonb(NEW), auth.uid());
    RETURN NEW;
  ELSE
    INSERT INTO public.fee_audit_log (fee_due_id, student_id, operation, old_values, actor_id)
    VALUES (OLD.id, OLD.student_id, 'deleted', to_jsonb(OLD), auth.uid());
    RETURN OLD;
  END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.capture_fee_due_audit() FROM public, anon, authenticated;
CREATE TRIGGER fee_dues_audit_changes
AFTER INSERT OR UPDATE OR DELETE ON public.fee_dues
FOR EACH ROW EXECUTE FUNCTION public.capture_fee_due_audit();

CREATE OR REPLACE FUNCTION public.app_manage_user_role(_target_user uuid, _role_id uuid, _grant boolean)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  target_role_code text;
  super_admin_count integer;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'super_admin') THEN
    RAISE EXCEPTION 'Only a super administrator can manage user roles';
  END IF;
  SELECT code INTO target_role_code FROM public.roles WHERE id = _role_id;
  IF target_role_code IS NULL THEN RAISE EXCEPTION 'Role not found'; END IF;
  IF _grant THEN
    INSERT INTO public.user_roles (user_id, role_id)
    VALUES (_target_user, _role_id)
    ON CONFLICT (user_id, role_id) DO NOTHING;
  ELSE
    IF target_role_code = 'super_admin' THEN
      SELECT count(*) INTO super_admin_count
      FROM public.user_roles ur JOIN public.roles r ON r.id = ur.role_id
      WHERE r.code = 'super_admin';
      IF super_admin_count <= 1 THEN RAISE EXCEPTION 'The last super administrator cannot be removed'; END IF;
    END IF;
    DELETE FROM public.user_roles WHERE user_id = _target_user AND role_id = _role_id;
  END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.app_manage_user_role(uuid, uuid, boolean) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.app_manage_user_role(uuid, uuid, boolean) TO authenticated;

CREATE OR REPLACE FUNCTION public.app_admit_enquiry(_enquiry_id uuid, _admission_no text, _class_id uuid, _section_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  enquiry public.admission_enquiries%ROWTYPE;
  new_student_id uuid;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_permission(auth.uid(), 'admissions.manage') THEN
    RAISE EXCEPTION 'You are not allowed to process admissions';
  END IF;
  IF length(btrim(coalesce(_admission_no,''))) NOT BETWEEN 1 AND 40 THEN
    RAISE EXCEPTION 'Enter a valid admission number';
  END IF;
  IF _section_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.sections WHERE id = _section_id AND class_id = _class_id
  ) THEN RAISE EXCEPTION 'The selected section does not belong to this class'; END IF;
  SELECT * INTO enquiry FROM public.admission_enquiries WHERE id = _enquiry_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Admission enquiry not found'; END IF;
  IF enquiry.status = 'admitted' THEN RAISE EXCEPTION 'This enquiry has already been admitted'; END IF;
  INSERT INTO public.students (admission_no, full_name, class_id, section_id, guardian_name, guardian_phone, status)
  VALUES (btrim(_admission_no), enquiry.student_name, _class_id, _section_id, enquiry.parent_name, enquiry.phone, 'active')
  RETURNING id INTO new_student_id;
  UPDATE public.admission_enquiries SET status = 'admitted' WHERE id = _enquiry_id;
  RETURN new_student_id;
END;
$$;
REVOKE ALL ON FUNCTION public.app_admit_enquiry(uuid, text, uuid, uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.app_admit_enquiry(uuid, text, uuid, uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.app_apply_student_lifecycle(
  _student_ids uuid[], _action text, _academic_year_id uuid, _to_class_id uuid DEFAULT NULL, _to_section_id uuid DEFAULT NULL
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  item record;
  changed_count integer := 0;
BEGIN
  IF auth.uid() IS NULL OR _action NOT IN ('promoted','passed_out') THEN
    RAISE EXCEPTION 'Invalid student lifecycle request';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.academic_years WHERE id = _academic_year_id) THEN
    RAISE EXCEPTION 'Select a valid academic session';
  END IF;
  IF _action = 'promoted' THEN
    IF NOT public.has_permission(auth.uid(), 'students.promote') THEN RAISE EXCEPTION 'You are not allowed to promote students'; END IF;
    IF _to_class_id IS NULL OR NOT EXISTS (SELECT 1 FROM public.classes WHERE id = _to_class_id) THEN
      RAISE EXCEPTION 'Select the next class';
    END IF;
    IF _to_section_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.sections WHERE id = _to_section_id AND class_id = _to_class_id) THEN
      RAISE EXCEPTION 'The selected section does not belong to the next class';
    END IF;
  ELSE
    IF NOT public.has_permission(auth.uid(), 'students.archive') THEN RAISE EXCEPTION 'You are not allowed to archive students'; END IF;
  END IF;
  IF coalesce(array_length(_student_ids,1),0) = 0 THEN RAISE EXCEPTION 'Select at least one active student'; END IF;
  FOR item IN SELECT s.id, s.class_id, c.name AS class_name, s.section_id, sec.name AS section_name
    FROM public.students s
    LEFT JOIN public.classes c ON c.id = s.class_id
    LEFT JOIN public.sections sec ON sec.id = s.section_id
    WHERE s.id = ANY(_student_ids) AND s.status = 'active'
    FOR UPDATE OF s
  LOOP
    INSERT INTO public.student_session_history (
      student_id, academic_year_id, action, from_class_id, from_class_name,
      to_class_id, to_class_name, from_section_id, from_section_name,
      to_section_id, to_section_name, actor_id
    )
    SELECT item.id, _academic_year_id, _action, item.class_id, item.class_name,
      CASE WHEN _action = 'promoted' THEN _to_class_id ELSE item.class_id END,
      CASE WHEN _action = 'promoted' THEN next_class.name ELSE item.class_name END,
      item.section_id, item.section_name,
      CASE WHEN _action = 'promoted' THEN _to_section_id ELSE item.section_id END,
      CASE WHEN _action = 'promoted' THEN next_section.name ELSE item.section_name END,
      auth.uid()
    FROM (SELECT _to_class_id AS id) selected
    LEFT JOIN public.classes next_class ON next_class.id = selected.id
    LEFT JOIN public.sections next_section ON next_section.id = _to_section_id;
    IF _action = 'promoted' THEN
      UPDATE public.students SET class_id = _to_class_id, section_id = _to_section_id WHERE id = item.id;
    ELSE
      UPDATE public.students SET status = 'passed_out' WHERE id = item.id;
    END IF;
    changed_count := changed_count + 1;
  END LOOP;
  IF changed_count <> cardinality(_student_ids) THEN RAISE EXCEPTION 'One or more selected students are no longer active'; END IF;
  RETURN changed_count;
END;
$$;
REVOKE ALL ON FUNCTION public.app_apply_student_lifecycle(uuid[], text, uuid, uuid, uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.app_apply_student_lifecycle(uuid[], text, uuid, uuid, uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.app_record_fee_payment(_fee_due_id uuid, _method text, _paid_on date DEFAULT current_date)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  due_row public.fee_dues%ROWTYPE;
  new_receipt text;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_permission(auth.uid(), 'fees.manage') THEN
    RAISE EXCEPTION 'You are not allowed to collect fees';
  END IF;
  IF _method NOT IN ('cash','upi','bank_transfer','cheque','card') THEN RAISE EXCEPTION 'Select a valid payment method'; END IF;
  SELECT * INTO due_row FROM public.fee_dues WHERE id = _fee_due_id FOR UPDATE;
  IF NOT FOUND OR due_row.status <> 'due' THEN RAISE EXCEPTION 'This fee is no longer pending'; END IF;
  INSERT INTO public.fee_payments (student_id, fee_due_id, amount, method, paid_on)
  VALUES (due_row.student_id, due_row.id, due_row.amount, _method, coalesce(_paid_on,current_date))
  RETURNING receipt_no INTO new_receipt;
  UPDATE public.fee_dues SET status = 'paid' WHERE id = due_row.id;
  RETURN new_receipt;
END;
$$;
REVOKE ALL ON FUNCTION public.app_record_fee_payment(uuid, text, date) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.app_record_fee_payment(uuid, text, date) TO authenticated;

CREATE OR REPLACE FUNCTION public.app_quick_collect_student(_student_id uuid, _method text, _paid_on date DEFAULT current_date)
RETURNS TABLE(receipt_no text, fee_due_id uuid, amount numeric)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  due_row public.fee_dues%ROWTYPE;
  new_receipt text;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_permission(auth.uid(), 'fees.manage') THEN
    RAISE EXCEPTION 'You are not allowed to collect fees';
  END IF;
  IF _method NOT IN ('cash','upi','bank_transfer','cheque','card') THEN RAISE EXCEPTION 'Select a valid payment method'; END IF;
  FOR due_row IN SELECT * FROM public.fee_dues WHERE student_id = _student_id AND status = 'due' ORDER BY due_on, id FOR UPDATE
  LOOP
    INSERT INTO public.fee_payments (student_id, fee_due_id, amount, method, paid_on)
    VALUES (_student_id, due_row.id, due_row.amount, _method, coalesce(_paid_on,current_date))
    RETURNING public.fee_payments.receipt_no INTO new_receipt;
    UPDATE public.fee_dues SET status = 'paid' WHERE id = due_row.id;
    receipt_no := new_receipt;
    fee_due_id := due_row.id;
    amount := due_row.amount;
    RETURN NEXT;
  END LOOP;
END;
$$;
REVOKE ALL ON FUNCTION public.app_quick_collect_student(uuid, text, date) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.app_quick_collect_student(uuid, text, date) TO authenticated;

CREATE OR REPLACE FUNCTION public.app_finance_summary(_from date, _to date)
RETURNS TABLE(fee_collected numeric, expenses_total numeric, billed_total numeric, outstanding_total numeric, net_total numeric)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_permission(auth.uid(), 'reports.view') THEN
    RAISE EXCEPTION 'You are not allowed to view finance reports';
  END IF;
  IF _from IS NULL OR _to IS NULL OR _from > _to THEN RAISE EXCEPTION 'Select a valid report period'; END IF;
  RETURN QUERY
  SELECT
    coalesce((SELECT sum(p.amount) FROM public.fee_payments p WHERE p.paid_on BETWEEN _from AND _to),0),
    coalesce((SELECT sum(e.amount) FROM public.expenses e WHERE e.spent_on BETWEEN _from AND _to),0),
    coalesce((SELECT sum(d.amount) FROM public.fee_dues d WHERE d.due_on BETWEEN _from AND _to),0),
    coalesce((SELECT sum(d.amount) FROM public.fee_dues d WHERE d.due_on BETWEEN _from AND _to AND d.status = 'due'),0),
    coalesce((SELECT sum(p.amount) FROM public.fee_payments p WHERE p.paid_on BETWEEN _from AND _to),0)
      - coalesce((SELECT sum(e.amount) FROM public.expenses e WHERE e.spent_on BETWEEN _from AND _to),0);
END;
$$;
REVOKE ALL ON FUNCTION public.app_finance_summary(date, date) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.app_finance_summary(date, date) TO authenticated;
