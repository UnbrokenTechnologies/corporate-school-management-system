import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, MapPin } from "lucide-react";

import { PublicShell, PageHeader } from "@/components/site/PublicShell";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { eventsQuery } from "@/lib/cms";

export const Route = createFileRoute("/events")({
  head: () => ({
    meta: [
      { title: "Events — Springfield International School" },
      {
        name: "description",
        content:
          "Annual day, science expos, sports meets and community events on the Springfield school calendar.",
      },
      { property: "og:title", content: "School Events" },
      { property: "og:description", content: "Upcoming events on the Springfield school calendar." },
    ],
  }),
  component: EventsPage,
});

function EventsPage() {
  const events = useQuery(eventsQuery());

  return (
    <PublicShell>
      <PageHeader
        eyebrow="Calendar"
        title="Upcoming Events"
        description="Performances, competitions, exhibitions and community gatherings through the academic year."
      />
      <section className="container-page grid gap-5 py-20 md:grid-cols-2 lg:grid-cols-3">
        {events.isLoading ? (
          Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-48 rounded-xl" />)
        ) : events.data?.length ? (
          events.data.map((e) => (
            <article key={e.id} className="surface-card p-6">
              <Badge variant="secondary" className="capitalize">
                {e.category}
              </Badge>
              <h2 className="mt-4 text-lg font-semibold">{e.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{e.description}</p>
              <div className="mt-5 space-y-2 text-xs text-muted-foreground">
                <p className="flex items-center gap-2">
                  <CalendarDays className="size-3.5" />
                  {new Date(e.starts_at).toLocaleString(undefined, {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="size-3.5" />
                  {e.venue}
                </p>
              </div>
            </article>
          ))
        ) : (
          <p className="text-sm text-muted-foreground">No events scheduled right now.</p>
        )}
      </section>
    </PublicShell>
  );
}
