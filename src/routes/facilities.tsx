import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { PublicShell, PageHeader } from "@/components/site/PublicShell";
import { Icon } from "@/components/site/Icon";
import { Skeleton } from "@/components/ui/skeleton";
import { facilitiesQuery } from "@/lib/cms";

export const Route = createFileRoute("/facilities")({
  head: () => ({
    meta: [
      { title: "Facilities — Springfield International School" },
      {
        name: "description",
        content:
          "Smart classrooms, science and robotics labs, library, sports complex, performing arts centre and GPS-tracked transport.",
      },
      { property: "og:title", content: "Campus Facilities" },
      {
        property: "og:description",
        content: "Labs, library, sports complex, arts centre and safe transport at Springfield.",
      },
    ],
  }),
  component: FacilitiesPage,
});

function FacilitiesPage() {
  const facilities = useQuery(facilitiesQuery);

  return (
    <PublicShell>
      <PageHeader
        eyebrow="Campus"
        title="Facilities"
        description="Spaces designed so that learning happens as much outside the classroom as inside it."
      />
      <section className="container-page grid gap-5 py-20 sm:grid-cols-2 lg:grid-cols-3">
        {facilities.isLoading
          ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-48 rounded-xl" />)
          : facilities.data?.map((f) => (
              <article key={f.id} className="surface-card p-7">
                <span className="grid size-11 place-items-center rounded-xl bg-navy text-gold">
                  <Icon name={f.icon} className="size-5" />
                </span>
                <h2 className="mt-5 text-lg font-semibold">{f.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{f.description}</p>
              </article>
            ))}
      </section>
    </PublicShell>
  );
}
