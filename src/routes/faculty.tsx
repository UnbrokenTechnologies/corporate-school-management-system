import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { PublicShell, PageHeader } from "@/components/site/PublicShell";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { facultyQuery } from "@/lib/cms";

export const Route = createFileRoute("/faculty")({
  head: () => ({
    meta: [
      { title: "Faculty — Springfield International School" },
      {
        name: "description",
        content:
          "Meet the leadership team and department heads who guide teaching and learning at Springfield International School.",
      },
      { property: "og:title", content: "Our Faculty" },
      { property: "og:description", content: "Leadership and department heads at Springfield." },
    ],
  }),
  component: FacultyPage,
});

function initials(name: string) {
  return name
    .replace(/^(Dr|Mr|Ms|Mrs)\.?\s+/i, "")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("");
}

function FacultyPage() {
  const faculty = useQuery(facultyQuery);

  return (
    <PublicShell>
      <PageHeader
        eyebrow="People"
        title="Our Faculty"
        description="Subject specialists, mentors and pastoral leads — the people who make the school what it is."
      />
      <section className="container-page grid gap-5 py-20 sm:grid-cols-2 lg:grid-cols-3">
        {faculty.isLoading
          ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-40 rounded-xl" />)
          : faculty.data?.map((f) => (
              <article key={f.id} className="surface-card flex gap-4 p-6">
                <Avatar className="size-14">
                  <AvatarImage src={f.photo_url ?? undefined} alt={f.full_name} />
                  <AvatarFallback className="bg-navy text-navy-foreground">
                    {initials(f.full_name)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h2 className="text-base font-semibold">{f.full_name}</h2>
                  <p className="text-sm text-primary">{f.designation}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{f.department}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{f.qualification}</p>
                </div>
              </article>
            ))}
      </section>
    </PublicShell>
  );
}
