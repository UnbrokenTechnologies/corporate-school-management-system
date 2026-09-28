-- ============ ROLES & PERMISSIONS ============
CREATE TABLE public.roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  description text,
  is_system boolean NOT NULL DEFAULT true,
  portal text NOT NULL DEFAULT 'admin',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  module text NOT NULL,
  description text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.role_permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role_id uuid NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  permission_id uuid NOT NULL REFERENCES public.permissions(id) ON DELETE CASCADE,
  UNIQUE (role_id, permission_id)
);

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY,
  full_name text NOT NULL DEFAULT '',
  email text,
  phone text,
  avatar_url text,
  designation text,
  is_active boolean NOT NULL DEFAULT true,
  last_login_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  role_id uuid NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role_id)
);

GRANT SELECT ON public.roles TO authenticated, anon;
GRANT ALL ON public.roles TO service_role;
GRANT SELECT ON public.permissions TO authenticated;
GRANT ALL ON public.permissions TO service_role;
GRANT SELECT ON public.role_permissions TO authenticated;
GRANT ALL ON public.role_permissions TO service_role;
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;

ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- security definer helpers
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role_code text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles ur
    JOIN public.roles r ON r.id = ur.role_id
    WHERE ur.user_id = _user_id AND r.code = _role_code
  )
$$;

CREATE OR REPLACE FUNCTION public.has_permission(_user_id uuid, _permission_code text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles ur
    JOIN public.role_permissions rp ON rp.role_id = ur.role_id
    JOIN public.permissions p ON p.id = rp.permission_id
    WHERE ur.user_id = _user_id AND p.code = _permission_code
  )
$$;

CREATE OR REPLACE FUNCTION public.is_staff_admin(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles ur
    JOIN public.roles r ON r.id = ur.role_id
    WHERE ur.user_id = _user_id AND r.code IN ('super_admin','admin','principal')
  )
$$;

CREATE POLICY "roles readable" ON public.roles FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "permissions readable" ON public.permissions FOR SELECT TO authenticated USING (true);
CREATE POLICY "role_permissions readable" ON public.role_permissions FOR SELECT TO authenticated USING (true);
CREATE POLICY "own roles readable" ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_staff_admin(auth.uid()));
CREATE POLICY "profiles self read" ON public.profiles FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.is_staff_admin(auth.uid()));
CREATE POLICY "profiles self update" ON public.profiles FOR UPDATE TO authenticated
  USING (id = auth.uid()) WITH CHECK (id = auth.uid());
CREATE POLICY "profiles self insert" ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid());

-- auto profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''), NEW.email)
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============ WEBSITE CMS ============
CREATE TABLE public.site_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_name text NOT NULL DEFAULT 'Springfield International School',
  tagline text,
  about_short text,
  logo_url text,
  favicon_url text,
  phone text,
  alt_phone text,
  email text,
  address text,
  map_embed_url text,
  principal_name text,
  principal_message text,
  principal_photo_url text,
  established_year int,
  affiliation text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.hero_slides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  subtitle text,
  image_url text,
  cta_label text,
  cta_link text,
  sort_order int NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.site_stats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL,
  value text NOT NULL,
  icon text,
  sort_order int NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true
);

CREATE TABLE public.programs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  grade_range text,
  icon text,
  image_url text,
  sort_order int NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true
);

CREATE TABLE public.facilities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  icon text,
  image_url text,
  sort_order int NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true
);

CREATE TABLE public.notices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  body text,
  category text NOT NULL DEFAULT 'general',
  file_url text,
  is_pinned boolean NOT NULL DEFAULT false,
  is_published boolean NOT NULL DEFAULT true,
  published_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.news_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  excerpt text,
  body text,
  cover_url text,
  is_published boolean NOT NULL DEFAULT true,
  published_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  category text NOT NULL DEFAULT 'general',
  venue text,
  starts_at timestamptz NOT NULL DEFAULT now(),
  ends_at timestamptz,
  cover_url text,
  is_published boolean NOT NULL DEFAULT true
);

CREATE TABLE public.achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  achiever_name text,
  achieved_on date,
  image_url text,
  is_published boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0
);

CREATE TABLE public.testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_name text NOT NULL,
  author_role text,
  quote text NOT NULL,
  avatar_url text,
  is_published boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0
);

CREATE TABLE public.faculty_public (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  designation text,
  department text,
  qualification text,
  photo_url text,
  bio text,
  sort_order int NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true
);

CREATE TABLE public.gallery_albums (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  cover_url text,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.gallery_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  album_id uuid REFERENCES public.gallery_albums(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  caption text,
  sort_order int NOT NULL DEFAULT 0
);

CREATE TABLE public.downloads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text NOT NULL DEFAULT 'general',
  file_url text,
  download_count int NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  published_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.admission_enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_name text NOT NULL,
  parent_name text NOT NULL,
  email text,
  phone text NOT NULL,
  grade_applying text,
  message text,
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text,
  phone text,
  subject text,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============ ACADEMIC CORE ============
CREATE TABLE public.academic_years (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  starts_on date NOT NULL,
  ends_on date NOT NULL,
  is_current boolean NOT NULL DEFAULT false
);

CREATE TABLE public.classes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  level int NOT NULL DEFAULT 1,
  UNIQUE (name)
);

CREATE TABLE public.sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id uuid NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  name text NOT NULL,
  capacity int NOT NULL DEFAULT 40,
  UNIQUE (class_id, name)
);

CREATE TABLE public.students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  admission_no text NOT NULL UNIQUE,
  full_name text NOT NULL,
  gender text,
  dob date,
  class_id uuid REFERENCES public.classes(id) ON DELETE SET NULL,
  section_id uuid REFERENCES public.sections(id) ON DELETE SET NULL,
  roll_no int,
  guardian_name text,
  guardian_phone text,
  address text,
  photo_url text,
  status text NOT NULL DEFAULT 'active',
  admitted_on date NOT NULL DEFAULT current_date,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.teachers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  employee_no text NOT NULL UNIQUE,
  full_name text NOT NULL,
  designation text,
  department text,
  qualification text,
  phone text,
  email text,
  photo_url text,
  joined_on date,
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- grants for cms + academic
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['site_settings','hero_slides','site_stats','programs','facilities','notices','news_posts','events','achievements','testimonials','faculty_public','gallery_albums','gallery_images','downloads']
  LOOP
    EXECUTE format('GRANT SELECT ON public.%I TO anon, authenticated;', t);
    EXECUTE format('GRANT INSERT, UPDATE, DELETE ON public.%I TO authenticated;', t);
    EXECUTE format('GRANT ALL ON public.%I TO service_role;', t);
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', t);
    EXECUTE format('CREATE POLICY "public read %1$s" ON public.%1$I FOR SELECT TO anon, authenticated USING (true);', t);
    EXECUTE format('CREATE POLICY "admin manage %1$s" ON public.%1$I FOR ALL TO authenticated USING (public.is_staff_admin(auth.uid())) WITH CHECK (public.is_staff_admin(auth.uid()));', t);
  END LOOP;

  FOREACH t IN ARRAY ARRAY['academic_years','classes','sections','students','teachers']
  LOOP
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated;', t);
    EXECUTE format('GRANT ALL ON public.%I TO service_role;', t);
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', t);
    EXECUTE format('CREATE POLICY "staff read %1$s" ON public.%1$I FOR SELECT TO authenticated USING (true);', t);
    EXECUTE format('CREATE POLICY "admin manage %1$s" ON public.%1$I FOR ALL TO authenticated USING (public.is_staff_admin(auth.uid())) WITH CHECK (public.is_staff_admin(auth.uid()));', t);
  END LOOP;
END $$;

-- enquiries / contact: anyone may submit, only staff may read
GRANT INSERT ON public.admission_enquiries TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.admission_enquiries TO authenticated;
GRANT ALL ON public.admission_enquiries TO service_role;
ALTER TABLE public.admission_enquiries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anyone can enquire" ON public.admission_enquiries FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "staff read enquiries" ON public.admission_enquiries FOR SELECT TO authenticated USING (public.is_staff_admin(auth.uid()));
CREATE POLICY "staff manage enquiries" ON public.admission_enquiries FOR UPDATE TO authenticated USING (public.is_staff_admin(auth.uid())) WITH CHECK (public.is_staff_admin(auth.uid()));

GRANT INSERT ON public.contact_messages TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.contact_messages TO authenticated;
GRANT ALL ON public.contact_messages TO service_role;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anyone can contact" ON public.contact_messages FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "staff read messages" ON public.contact_messages FOR SELECT TO authenticated USING (public.is_staff_admin(auth.uid()));
CREATE POLICY "staff manage messages" ON public.contact_messages FOR UPDATE TO authenticated USING (public.is_staff_admin(auth.uid())) WITH CHECK (public.is_staff_admin(auth.uid()));

-- ============ SEED ============
INSERT INTO public.roles (code, name, portal) VALUES
 ('super_admin','Super Admin','admin'),('admin','Admin','admin'),('principal','Principal','admin'),
 ('vice_principal','Vice Principal','admin'),('academic_coordinator','Academic Coordinator','admin'),
 ('accountant','Accountant','accounts'),('hr','HR','hr'),('teacher','Teacher','teacher'),
 ('class_teacher','Class Teacher','teacher'),('student','Student','student'),('parent','Parent / Guardian','parent'),
 ('librarian','Librarian','library'),('receptionist','Receptionist','reception'),
 ('transport_manager','Transport Manager','transport'),('driver','Driver','transport'),('support_staff','Support Staff','admin');

INSERT INTO public.permissions (code, module) VALUES
 ('dashboard.view','dashboard'),
 ('students.view','students'),('students.create','students'),('students.edit','students'),('students.delete','students'),
 ('teachers.view','teachers'),('teachers.create','teachers'),('teachers.edit','teachers'),('teachers.delete','teachers'),
 ('website.manage','website'),('enquiries.view','admissions'),('settings.manage','settings'),
 ('fees.view','accounts'),('fees.manage','accounts'),('library.manage','library'),('transport.manage','transport');

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.roles r CROSS JOIN public.permissions p
WHERE r.code IN ('super_admin','admin');

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.roles r CROSS JOIN public.permissions p
WHERE r.code = 'teacher' AND p.code IN ('dashboard.view','students.view');

INSERT INTO public.site_settings (school_name, tagline, about_short, phone, email, address, principal_name, principal_message, established_year, affiliation)
VALUES ('Springfield International School',
 'Excellence in Education Since 1986',
 'A premier co-educational institution nurturing confident, compassionate and capable global citizens through rigorous academics and holistic development.',
 '+91 98765 43210','info@springfieldintl.edu','12 Academy Road, Green Park, New Delhi 110016',
 'Dr. Meera Krishnan',
 'At Springfield, we believe education is not merely the transfer of knowledge but the cultivation of character. Every child who walks through our gates is encouraged to question, create and lead.',
 1986,'Affiliated to CBSE, New Delhi');

INSERT INTO public.site_stats (label, value, icon, sort_order) VALUES
 ('Students','2,480','users',1),('Teachers','168','graduation-cap',2),('Years of Excellence','39','award',3),('Board Results','100%','trending-up',4);

INSERT INTO public.programs (title, description, grade_range, icon, sort_order) VALUES
 ('Early Years','Play-based foundational learning that builds curiosity, language and motor skills.','Nursery – KG','baby',1),
 ('Primary School','A concept-first curriculum blending literacy, numeracy, arts and inquiry.','Grades 1 – 5','book-open',2),
 ('Middle School','Interdisciplinary learning with labs, robotics, debate and sport.','Grades 6 – 8','flask-conical',3),
 ('Senior School','CBSE Science, Commerce and Humanities streams with career mentoring.','Grades 9 – 12','graduation-cap',4);

INSERT INTO public.facilities (title, description, icon, sort_order) VALUES
 ('Smart Classrooms','Air-conditioned digital classrooms with interactive panels.','monitor',1),
 ('Science & Robotics Labs','Six specialised labs including an AI and robotics studio.','flask-conical',2),
 ('Library & Reading Hall','32,000 titles, digital journals and quiet study zones.','library',3),
 ('Sports Complex','Olympic-size pool, cricket ground, courts and athletics track.','trophy',4),
 ('Performing Arts Centre','300-seat auditorium, music rooms and dance studio.','music',5),
 ('Safe Transport','GPS-tracked fleet with trained attendants on every route.','bus',6);

INSERT INTO public.notices (title, body, category, is_pinned) VALUES
 ('Admissions Open 2026-27','Applications for Nursery to Grade 9 are now open. Limited seats available.','admission',true),
 ('Parent-Teacher Meeting','PTM for Grades 6-12 will be held on Saturday from 9:00 AM to 1:00 PM.','academic',false),
 ('Annual Sports Day','Annual Sports Day will be held at the school ground. Parents are invited.','event',false),
 ('Winter Break Schedule','School remains closed for winter break. Classes resume on 2 January.','general',false);

INSERT INTO public.news_posts (title, excerpt, body) VALUES
 ('Springfield wins National Robotics Championship','Our senior robotics team secured first place among 240 schools.','The Springfield robotics team demonstrated an autonomous waste-sorting robot and took home the national trophy.'),
 ('New AI & Innovation Lab inaugurated','A 60-seat innovation lab opens for Grades 6 and above.','The new lab features 3D printers, IoT kits and a dedicated AI curriculum.');

INSERT INTO public.events (title, description, category, venue, starts_at) VALUES
 ('Annual Day 2026','An evening of music, theatre and dance by our students.','cultural','Main Auditorium', now() + interval '20 days'),
 ('Inter-School Science Expo','Hosting 40 schools for a two-day science exhibition.','academic','Science Block', now() + interval '38 days'),
 ('Alumni Homecoming','Reconnect with classmates and faculty.','community','School Lawns', now() + interval '55 days');

INSERT INTO public.achievements (title, description, achiever_name, sort_order) VALUES
 ('CBSE Grade 12 Topper – 99.2%','Highest score in the district for the Science stream.','Ananya Rao',1),
 ('National Chess Under-17 Gold','Represented the state and won gold at the nationals.','Vikram Shetty',2),
 ('Best School Award 2025','Recognised for academic excellence and innovation.','Springfield International',3);

INSERT INTO public.testimonials (author_name, author_role, quote, sort_order) VALUES
 ('Rajesh Menon','Parent, Grade 7','The teachers know my daughter as a person, not a roll number. Her confidence has transformed.',1),
 ('Dr. Sunita Iyer','Parent, Grade 12','Outstanding academic rigour balanced with genuine care for wellbeing.',2),
 ('Kabir Anand','Alumnus, Batch of 2018','Springfield taught me how to think. I still use those habits at university.',3);

INSERT INTO public.faculty_public (full_name, designation, department, qualification, sort_order) VALUES
 ('Dr. Meera Krishnan','Principal','Administration','Ph.D. Education, M.A. English',1),
 ('Mr. Arvind Sharma','Vice Principal','Administration','M.Sc. Physics, B.Ed.',2),
 ('Ms. Leena Thomas','Head of Primary','Primary','M.A. Education, B.Ed.',3),
 ('Mr. Faisal Khan','Head of Mathematics','Mathematics','M.Sc. Mathematics, B.Ed.',4),
 ('Ms. Priya Nair','Head of Sciences','Science','M.Sc. Chemistry, M.Ed.',5),
 ('Mr. Daniel Rozario','Director of Sports','Physical Education','M.P.Ed.',6);

INSERT INTO public.downloads (title, category) VALUES
 ('Admission Form 2026-27','admission'),('Academic Calendar','academic'),('Fee Structure','fees'),
 ('School Prospectus','general'),('Transfer Certificate Format','general'),('Mandatory Disclosure','compliance');

INSERT INTO public.academic_years (name, starts_on, ends_on, is_current) VALUES ('2026-27','2026-04-01','2027-03-31',true);

INSERT INTO public.classes (name, level) VALUES
 ('Nursery',0),('KG',1),('Grade 1',2),('Grade 2',3),('Grade 3',4),('Grade 4',5),('Grade 5',6),
 ('Grade 6',7),('Grade 7',8),('Grade 8',9),('Grade 9',10),('Grade 10',11),('Grade 11',12),('Grade 12',13);

INSERT INTO public.sections (class_id, name)
SELECT c.id, s.n FROM public.classes c CROSS JOIN (VALUES ('A'),('B')) AS s(n);
