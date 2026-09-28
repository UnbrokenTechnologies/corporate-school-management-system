import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

async function rows<T>(promise: PromiseLike<{ data: T[] | null; error: { message: string } | null }>) {
  const { data, error } = await promise;
  if (error) throw new Error(error.message);
  return data ?? [];
}

export const siteSettingsQuery = queryOptions({
  queryKey: ["site_settings"],
  queryFn: async () => {
    const { data, error } = await supabase.from("site_settings").select("*").limit(1).maybeSingle();
    if (error) throw new Error(error.message);
    return data;
  },
  staleTime: 5 * 60 * 1000,
});

export const statsQuery = queryOptions({
  queryKey: ["site_stats"],
  queryFn: () =>
    rows(supabase.from("site_stats").select("*").eq("is_published", true).order("sort_order")),
});

export const programsQuery = queryOptions({
  queryKey: ["programs"],
  queryFn: () =>
    rows(supabase.from("programs").select("*").eq("is_published", true).order("sort_order")),
});

export const facilitiesQuery = queryOptions({
  queryKey: ["facilities"],
  queryFn: () =>
    rows(supabase.from("facilities").select("*").eq("is_published", true).order("sort_order")),
});

export const noticesQuery = (limit?: number) =>
  queryOptions({
    queryKey: ["notices", limit ?? "all"],
    queryFn: () => {
      let q = supabase
        .from("notices")
        .select("*")
        .eq("is_published", true)
        .order("is_pinned", { ascending: false })
        .order("published_at", { ascending: false });
      if (limit) q = q.limit(limit);
      return rows(q);
    },
  });

export const newsQuery = (limit?: number) =>
  queryOptions({
    queryKey: ["news", limit ?? "all"],
    queryFn: () => {
      let q = supabase
        .from("news_posts")
        .select("*")
        .eq("is_published", true)
        .order("published_at", { ascending: false });
      if (limit) q = q.limit(limit);
      return rows(q);
    },
  });

export const eventsQuery = (limit?: number) =>
  queryOptions({
    queryKey: ["events", limit ?? "all"],
    queryFn: () => {
      let q = supabase
        .from("events")
        .select("*")
        .eq("is_published", true)
        .order("starts_at", { ascending: true });
      if (limit) q = q.limit(limit);
      return rows(q);
    },
  });

export const achievementsQuery = queryOptions({
  queryKey: ["achievements"],
  queryFn: () =>
    rows(supabase.from("achievements").select("*").eq("is_published", true).order("sort_order")),
});

export const testimonialsQuery = queryOptions({
  queryKey: ["testimonials"],
  queryFn: () =>
    rows(supabase.from("testimonials").select("*").eq("is_published", true).order("sort_order")),
});

export const facultyQuery = queryOptions({
  queryKey: ["faculty_public"],
  queryFn: () =>
    rows(supabase.from("faculty_public").select("*").eq("is_published", true).order("sort_order")),
});

export const albumsQuery = queryOptions({
  queryKey: ["gallery_albums"],
  queryFn: () =>
    rows(
      supabase
        .from("gallery_albums")
        .select("*, gallery_images(*)")
        .eq("is_published", true)
        .order("created_at", { ascending: false }),
    ),
});

export const downloadsQuery = queryOptions({
  queryKey: ["downloads"],
  queryFn: () =>
    rows(
      supabase
        .from("downloads")
        .select("*")
        .eq("is_published", true)
        .order("published_at", { ascending: false }),
    ),
});
