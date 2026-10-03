CREATE OR REPLACE FUNCTION public.has_any_role(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id)
$$;

-- Public CMS content: only published rows are public
DROP POLICY IF EXISTS "public read achievements" ON public.achievements;
CREATE POLICY "public read achievements" ON public.achievements FOR SELECT TO anon, authenticated USING (is_published);
DROP POLICY IF EXISTS "public read downloads" ON public.downloads;
CREATE POLICY "public read downloads" ON public.downloads FOR SELECT TO anon, authenticated USING (is_published);
DROP POLICY IF EXISTS "public read events" ON public.events;
CREATE POLICY "public read events" ON public.events FOR SELECT TO anon, authenticated USING (is_published);
DROP POLICY IF EXISTS "public read facilities" ON public.facilities;
CREATE POLICY "public read facilities" ON public.facilities FOR SELECT TO anon, authenticated USING (is_published);
DROP POLICY IF EXISTS "public read faculty_public" ON public.faculty_public;
CREATE POLICY "public read faculty_public" ON public.faculty_public FOR SELECT TO anon, authenticated USING (is_published);
DROP POLICY IF EXISTS "public read gallery_albums" ON public.gallery_albums;
CREATE POLICY "public read gallery_albums" ON public.gallery_albums FOR SELECT TO anon, authenticated USING (is_published);
DROP POLICY IF EXISTS "public read gallery_images" ON public.gallery_images;
CREATE POLICY "public read gallery_images" ON public.gallery_images FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.gallery_albums a WHERE a.id = album_id AND a.is_published));
DROP POLICY IF EXISTS "public read hero_slides" ON public.hero_slides;
CREATE POLICY "public read hero_slides" ON public.hero_slides FOR SELECT TO anon, authenticated USING (is_published);
DROP POLICY IF EXISTS "public read news_posts" ON public.news_posts;
CREATE POLICY "public read news_posts" ON public.news_posts FOR SELECT TO anon, authenticated USING (is_published);
DROP POLICY IF EXISTS "public read notices" ON public.notices;
CREATE POLICY "public read notices" ON public.notices FOR SELECT TO anon, authenticated USING (is_published);
DROP POLICY IF EXISTS "public read programs" ON public.programs;
CREATE POLICY "public read programs" ON public.programs FOR SELECT TO anon, authenticated USING (is_published);
DROP POLICY IF EXISTS "public read site_stats" ON public.site_stats;
CREATE POLICY "public read site_stats" ON public.site_stats FOR SELECT TO anon, authenticated USING (is_published);
DROP POLICY IF EXISTS "public read testimonials" ON public.testimonials;
CREATE POLICY "public read testimonials" ON public.testimonials FOR SELECT TO anon, authenticated USING (is_published);

-- Public forms: validate submissions
DROP POLICY IF EXISTS "anyone can enquire" ON public.admission_enquiries;
CREATE POLICY "anyone can enquire" ON public.admission_enquiries FOR INSERT TO anon, authenticated
  WITH CHECK (
    status = 'new'
    AND length(btrim(student_name)) BETWEEN 1 AND 120
    AND length(btrim(parent_name)) BETWEEN 1 AND 120
    AND length(btrim(phone)) BETWEEN 5 AND 30
    AND (email IS NULL OR length(email) <= 255)
    AND (grade_applying IS NULL OR length(grade_applying) <= 60)
    AND (message IS NULL OR length(message) <= 2000)
  );
DROP POLICY IF EXISTS "anyone can contact" ON public.contact_messages;
CREATE POLICY "anyone can contact" ON public.contact_messages FOR INSERT TO anon, authenticated
  WITH CHECK (
    status = 'new'
    AND length(btrim(name)) BETWEEN 1 AND 120
    AND length(btrim(message)) BETWEEN 1 AND 3000
    AND (email IS NULL OR length(email) <= 255)
    AND (phone IS NULL OR length(phone) <= 30)
    AND (subject IS NULL OR length(subject) <= 200)
  );

-- Roles & permissions: only what the user holds (staff admins see all)
DROP POLICY IF EXISTS "roles readable" ON public.roles;
CREATE POLICY "roles readable" ON public.roles FOR SELECT TO authenticated
  USING (public.is_staff_admin(auth.uid()) OR EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.role_id = roles.id AND ur.user_id = auth.uid()));
DROP POLICY IF EXISTS "role_permissions readable" ON public.role_permissions;
CREATE POLICY "role_permissions readable" ON public.role_permissions FOR SELECT TO authenticated
  USING (public.is_staff_admin(auth.uid()) OR EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.role_id = role_permissions.role_id AND ur.user_id = auth.uid()));
DROP POLICY IF EXISTS "permissions readable" ON public.permissions;
CREATE POLICY "permissions readable" ON public.permissions FOR SELECT TO authenticated
  USING (public.is_staff_admin(auth.uid()) OR public.has_permission(auth.uid(), code));

-- Academics
DROP POLICY IF EXISTS "staff read academic_years" ON public.academic_years;
CREATE POLICY "staff read academic_years" ON public.academic_years FOR SELECT TO authenticated USING (public.has_any_role(auth.uid()));
DROP POLICY IF EXISTS "staff read classes" ON public.classes;
CREATE POLICY "staff read classes" ON public.classes FOR SELECT TO authenticated USING (public.has_any_role(auth.uid()));
DROP POLICY IF EXISTS "staff read sections" ON public.sections;
CREATE POLICY "staff read sections" ON public.sections FOR SELECT TO authenticated USING (public.has_any_role(auth.uid()));
DROP POLICY IF EXISTS "staff read students" ON public.students;
CREATE POLICY "staff read students" ON public.students FOR SELECT TO authenticated USING (public.is_staff_admin(auth.uid()) OR user_id = auth.uid());
DROP POLICY IF EXISTS "staff read teachers" ON public.teachers;
CREATE POLICY "staff read teachers" ON public.teachers FOR SELECT TO authenticated USING (public.is_staff_admin(auth.uid()) OR user_id = auth.uid());