import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { PublicShell, PageHeader } from "@/components/site/PublicShell";
import { Icon } from "@/components/site/Icon";
import { Skeleton } from "@/components/ui/skeleton";
import { programsQuery } from "@/lib/cms";

export const Route = createFileRoute("/academics")({
  head: () => ({
    meta: [
      { title: "Academics — Springfield International School" },
      {
        name: "description",
        content:
          "Our academic programme from Early Years to Senior School: curriculum, streams, assessment philosophy and learning support.",
      },
      { property: "og:title", content: "Academics at Springfield International School" },
      {
        property: "og:description",
        content: "Curriculum, streams and assessment philosophy from Nursery to Grade 12.",
      },
    ],
  }),
  component: AcademicsPage,
});

const APPROACH = [
  ["Concept-first teaching", "Every unit begins with a question, not a chapter number."],
  ["Continuous assessment", "Regular low-stakes checks replace one high-stakes exam culture."],
  ["Learning support", "In-class differentiation plus a dedicated remedial and enrichment cell."],
  ["Career guidance", "Stream counselling from Grade 9 and university mentoring in Grades 11–12."],
];

function AcademicsPage() {
  const programs = useQuery(programsQuery);

  return (
    <PublicShell>
      <PageHeader
        eyebrow="Learning"
        title="Academics"
        description="A structured progression from playful early learning to specialised senior streams, taught by subject experts."
      />

      <section className="container-page py-20">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {programs.isLoading
            ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-56 rounded-xl" />)
            : programs.data?.map((p) => (
                <article key={p.id} className="surface-card p-6">
                  <span className="grid size-11 place-items-center rounded-xl bg-accent text-accent-foreground">
                    <Icon name={p.icon} className="size-5" />
                  </span>
                  <h2 className="mt-5 text-lg font-semibold">{p.title}</h2>
                  <p className="mt-1 text-xs font-medium text-primary">{p.grade_range}</p>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {p.description}
                  </p>
                </article>
              ))}
        </div>
      </section>

      <section className="bg-secondary/60 py-20">
        <div className="container-page">
          <h2 className="font-display text-3xl font-semibold">How we teach</h2>
          <span className="gold-rule mt-4" />
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {APPROACH.map(([title, body]) => (
              <div key={title} className="surface-card p-6">
                <h3 className="text-base font-semibold">{title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
