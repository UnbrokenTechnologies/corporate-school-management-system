import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Download, FileText } from "lucide-react";

import { PublicShell, PageHeader } from "@/components/site/PublicShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { downloadsQuery } from "@/lib/cms";

export const Route = createFileRoute("/downloads")({
  head: () => ({
    meta: [
      { title: "Downloads — Springfield International School" },
      {
        name: "description",
        content:
          "Admission forms, academic calendar, fee structure, prospectus and mandatory disclosure documents.",
      },
      { property: "og:title", content: "Downloads & Forms" },
      { property: "og:description", content: "Forms, calendar, fee structure and prospectus." },
    ],
  }),
  component: DownloadsPage,
});

function DownloadsPage() {
  const downloads = useQuery(downloadsQuery);

  return (
    <PublicShell>
      <PageHeader
        eyebrow="Resources"
        title="Downloads"
        description="Official forms and documents for parents, applicants and current students."
      />
      <section className="container-page py-20">
        <div className="grid gap-4 md:grid-cols-2">
          {downloads.isLoading
            ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)
            : downloads.data?.map((d) => (
                <article key={d.id} className="surface-card flex items-center gap-4 p-5">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
                    <FileText className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-sm font-semibold">{d.title}</h2>
                    <Badge variant="secondary" className="mt-1 capitalize">
                      {d.category}
                    </Badge>
                  </div>
                  <Button
                    asChild={Boolean(d.file_url)}
                    variant="outline"
                    size="sm"
                    disabled={!d.file_url}
                  >
                    {d.file_url ? (
                      <a href={d.file_url} target="_blank" rel="noreferrer">
                        <Download className="size-4" /> Download
                      </a>
                    ) : (
                      <span>
                        <Download className="size-4" /> Coming soon
                      </span>
                    )}
                  </Button>
                </article>
              ))}
        </div>
      </section>
    </PublicShell>
  );
}
