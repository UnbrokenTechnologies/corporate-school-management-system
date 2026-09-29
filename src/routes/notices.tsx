import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { PublicShell, PageHeader } from "@/components/site/PublicShell";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { noticesQuery, newsQuery } from "@/lib/cms";

export const Route = createFileRoute("/notices")({
  head: () => ({
    meta: [
      { title: "Notices & News — Springfield International School" },
      {
        name: "description",
        content:
          "Official school notices, circulars and the latest news from Springfield International School.",
      },
      { property: "og:title", content: "Notices & News" },
      { property: "og:description", content: "Official notices, circulars and school news." },
    ],
  }),
  component: NoticesPage,
});

function NoticesPage() {
  const notices = useQuery(noticesQuery());
  const news = useQuery(newsQuery());

  return (
    <PublicShell>
      <PageHeader
        eyebrow="Announcements"
        title="Notices & News"
        description="Everything the school community needs to know, published as it happens."
      />

      <section className="container-page grid gap-12 py-20 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <h2 className="font-display text-2xl font-semibold">Notice Board</h2>
          <div className="mt-6 space-y-3">
            {notices.isLoading ? (
              Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)
            ) : notices.data?.length ? (
              notices.data.map((n) => (
                <article key={n.id} className="surface-card p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary" className="capitalize">
                      {n.category}
                    </Badge>
                    {n.is_pinned ? <Badge className="bg-gold text-gold-foreground">Pinned</Badge> : null}
                    <span className="text-xs text-muted-foreground">
                      {new Date(n.published_at).toLocaleDateString(undefined, {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-semibold">{n.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{n.body}</p>
                </article>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No notices published yet.</p>
            )}
          </div>
        </div>

        <aside>
          <h2 className="font-display text-2xl font-semibold">School News</h2>
          <div className="mt-6 space-y-3">
            {news.data?.map((n) => (
              <article key={n.id} className="surface-card p-5">
                <span className="text-xs text-muted-foreground">
                  {new Date(n.published_at).toLocaleDateString(undefined, {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
                <h3 className="mt-2 text-base font-semibold">{n.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{n.excerpt}</p>
              </article>
            ))}
          </div>
        </aside>
      </section>
    </PublicShell>
  );
}
