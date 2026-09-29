import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ImageIcon } from "lucide-react";

import { PublicShell, PageHeader } from "@/components/site/PublicShell";
import { Skeleton } from "@/components/ui/skeleton";
import { albumsQuery } from "@/lib/cms";

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Gallery — Springfield International School" },
      {
        name: "description",
        content: "Photo albums from school events, celebrations, sport and campus life at Springfield.",
      },
      { property: "og:title", content: "Photo Gallery" },
      { property: "og:description", content: "Photo albums from campus life and school events." },
    ],
  }),
  component: GalleryPage,
});

function GalleryPage() {
  const albums = useQuery(albumsQuery);

  return (
    <PublicShell>
      <PageHeader
        eyebrow="Campus Life"
        title="Photo Gallery"
        description="Moments from classrooms, stages, fields and celebrations across the school year."
      />
      <section className="container-page py-20">
        {albums.isLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-56 rounded-xl" />
            ))}
          </div>
        ) : albums.data?.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {albums.data.map((album) => (
              <article key={album.id} className="surface-card overflow-hidden">
                {album.cover_url ? (
                  <img
                    src={album.cover_url}
                    alt={album.title}
                    loading="lazy"
                    className="aspect-4/3 w-full object-cover"
                  />
                ) : (
                  <div className="grid aspect-4/3 w-full place-items-center bg-muted text-muted-foreground">
                    <ImageIcon className="size-8" />
                  </div>
                )}
                <div className="p-5">
                  <h2 className="text-base font-semibold">{album.title}</h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {album.gallery_images?.length ?? 0} photos
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="surface-card grid place-items-center gap-3 p-16 text-center">
            <ImageIcon className="size-8 text-muted-foreground" />
            <h2 className="text-lg font-semibold">No albums published yet</h2>
            <p className="max-w-sm text-sm text-muted-foreground">
              Photo albums added from the admin panel will appear here automatically.
            </p>
          </div>
        )}
      </section>
    </PublicShell>
  );
}
