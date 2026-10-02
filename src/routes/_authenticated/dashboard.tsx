import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Inbox, ShieldAlert, UserSquare2, Users, Megaphone } from "lucide-react";

import { PortalShell } from "@/components/portal/PortalShell";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — Springfield School ERP" }] }),
  component: DashboardPage,
});

async function count(table: "students" | "teachers" | "admission_enquiries" | "notices") {
  const { count: c, error } = await supabase.from(table).select("*", { count: "exact", head: true });
  if (error) return 0;
  return c ?? 0;
}

function DashboardPage() {
  const { roles, loading, user } = useAuth();
  const queryClient = useQueryClient();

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
    queryKey: ["dashboard_kpis", user?.id, roles.length],
    enabled: roles.length > 0,
    queryFn: async () => {
      const [students, teachers, enquiries, notices] = await Promise.all([
        count("students"),
        count("teachers"),
        count("admission_enquiries"),
        count("notices"),
      ]);
      return { students, teachers, enquiries, notices };
    },
  });

  const byClass = useQuery({
    queryKey: ["students_by_class"],
    enabled: roles.length > 0,
    queryFn: async () => {
      const { data: classes } = await supabase.from("classes").select("id, name, level").order("level");
      const { data: students } = await supabase.from("students").select("class_id");
      return (classes ?? []).map((c) => ({
        name: c.name.replace("Grade ", "G"),
        students: (students ?? []).filter((s) => s.class_id === c.id).length,
      }));
    },
  });

  const recentEnquiries = useQuery({
    queryKey: ["recent_enquiries"],
    enabled: roles.length > 0,
    queryFn: async () => {
      const { data } = await supabase
        .from("admission_enquiries")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(5);
      return data ?? [];
    },
  });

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
          <ShieldAlert className="size-8 text-warning" />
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
    { label: "Students", value: kpis.data?.students, icon: Users, to: "/students" },
    { label: "Teachers", value: kpis.data?.teachers, icon: UserSquare2, to: "/teachers" },
    { label: "Admission enquiries", value: kpis.data?.enquiries, icon: Inbox, to: "/enquiries" },
    { label: "Published notices", value: kpis.data?.notices, icon: Megaphone, to: "/website" },
  ] as const;

  return (
    <PortalShell title="School overview" description={`Signed in as ${roles.map((r) => r.name).join(", ")}`}>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c, i) => (
          <Link
            key={c.label}
            to={c.to}
            className={`surface-card p-5 transition-shadow hover:shadow-[var(--shadow-lift)] ${
              i === 0 ? "bg-navy text-navy-foreground" : ""
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-xs ${i === 0 ? "opacity-75" : "text-muted-foreground"}`}>
                {c.label}
              </span>
              <c.icon className={`size-4 ${i === 0 ? "text-gold" : "text-primary"}`} />
            </div>
            <p className="mt-4 font-display text-3xl font-semibold">
              {kpis.isLoading ? "—" : (c.value ?? 0)}
            </p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section className="surface-card p-6">
          <h2 className="text-base font-semibold">Students by class</h2>
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byClass.data ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="var(--color-muted-foreground)" />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} stroke="var(--color-muted-foreground)" />
                <Tooltip cursor={{ fill: "var(--color-muted)" }} />
                <Bar dataKey="students" fill="var(--color-chart-1)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="surface-card p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Recent enquiries</h2>
            <Link to="/enquiries" className="text-xs font-medium text-primary hover:underline">
              View all
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-border">
            {recentEnquiries.data?.length ? (
              recentEnquiries.data.map((e) => (
                <li key={e.id} className="flex items-center justify-between py-3">
                  <span>
                    <span className="block text-sm font-medium">{e.student_name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {e.grade_applying} · {e.parent_name}
                    </span>
                  </span>
                  <Badge variant="secondary" className="capitalize">
                    {e.status}
                  </Badge>
                </li>
              ))
            ) : (
              <li className="py-6 text-center text-sm text-muted-foreground">No enquiries yet.</li>
            )}
          </ul>
        </section>
      </div>
    </PortalShell>
  );
}
