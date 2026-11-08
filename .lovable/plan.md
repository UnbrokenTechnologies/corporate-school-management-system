# Build the school modules shown in the reference

## Goal
Complete the admin menu shown in the uploaded image using the existing School ERP, with working database-backed workflows and role-appropriate access. Preserve and extend existing screens rather than rebuilding them.

## Plan
1. **Secure access and navigation**
   - Seed permissions for every reference module and action; assign sensible presets to the existing admin, principal, accountant, teacher, HR, and reception roles.
   - Correct the empty-permissions navigation fallback and protect direct page access and database writes, not just sidebar visibility.
   - Add safe user/role assignment, staff directory, and account password change; prevent privilege escalation and removal of the last super-admin.
2. **Admissions and student lifecycle**
   - Turn enquiries into an admission workflow; provide a complete student register, passed-out archive, promotion to the next class/session, academic-session reporting, and records that preserve prior class/session history.
3. **Fees and finance operations**
   - Extend fee collection with quick collection and printable receipts; add WhatsApp reminders that open a prefilled message for staff to send, and an audit log for fee changes/deletions.
   - Add date-filtered reports, income-vs-expense summaries, and exports using complete data rather than capped dashboard samples.
4. **Academics**
   - Add a subject catalogue, class-subject assignments, exam schedules, and attendance reports; connect subjects and schedules to marks entry and class results.
5. **Staff and administration**
   - Add staff management and salary entry/monthly salary reports, notices management, and school/admin settings.
   - Keep the existing public-site settings separate from protected ERP settings where appropriate.
6. **Finish and verify**
   - Update the admin navigation and roadmap, use existing design components, add migrations with explicit grants/RLS, and verify core create/update/report flows plus narrow-screen usability.

## Assumptions and boundaries
- Existing dashboard, students, fees, attendance, exams, expenses, enquiries, and website screens are reused and completed where needed.
- WhatsApp reminders use a click-to-chat link with editable prefilled text; automatic sending requires an approved messaging provider and is not implied by the image.
- Salary records are school-entered amounts and payments; statutory payroll/tax calculations, biometric attendance, payment gateways, and live vehicle tracking are outside the reference.
- No student or payroll records are removed; archival and audit history are retained.

## Technical approach
- Additive Lovable Cloud migrations; public tables receive explicit grants, RLS policies, and database-side permission checks.
- TanStack Start authenticated routes, existing Supabase client and TanStack Query patterns, and permission-scoped navigation.
- New application tables use plain UUID/profile references as required; generated database types are refreshed only if the migration tool cannot refresh them.
