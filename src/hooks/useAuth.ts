import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Session } from "@supabase/supabase-js";

import { supabase } from "@/integrations/supabase/client";

export function useSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setLoading(false);
    });
    supabase.auth.getSession().then(({ data: { session: current } }) => {
      setSession(current);
      setLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return { session, user: session?.user ?? null, loading };
}

export function useAuth() {
  const { session, user, loading } = useSession();

  const profile = useQuery({
    queryKey: ["profile", user?.id],
    enabled: Boolean(user?.id),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user!.id)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data;
    },
  });

  const access = useQuery({
    queryKey: ["access", user?.id],
    enabled: Boolean(user?.id),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_roles")
        .select("roles(code, name, portal, role_permissions(permissions(code)))")
        .eq("user_id", user!.id);
      if (error) throw new Error(error.message);

      const roles = (data ?? []).flatMap((row) => (row.roles ? [row.roles] : []));
      const permissions = new Set<string>();
      for (const role of roles) {
        for (const rp of role.role_permissions ?? []) {
          if (rp.permissions?.code) permissions.add(rp.permissions.code);
        }
      }
      return {
        roles: roles.map((r) => ({ code: r.code, name: r.name, portal: r.portal })),
        permissions: [...permissions],
      };
    },
  });

  const roles = access.data?.roles ?? [];
  const permissions = access.data?.permissions ?? [];

  return {
    session,
    user,
    loading: loading || profile.isLoading || access.isLoading,
    profile: profile.data ?? null,
    roles,
    permissions,
    hasRole: (code: string) => roles.some((r) => r.code === code),
    hasPermission: (code: string) => permissions.includes(code),
  };
}
