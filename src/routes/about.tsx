import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Compass, HeartHandshake, Target } from "lucide-react";

import libraryImage from "@/assets/campus-library.jpg";
import principalImage from "@/assets/principal.jpg";
import { PublicShell, PageHeader } from "@/components/site/PublicShell";
import { Icon } from "@/components/site/Icon";
import { siteSettingsQuery, statsQuery } from "@/lib/cms";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Us — Springfield International School" },
      {
        name: "description",
        content:
          "Our history, vision, mission and values: how Springfield International School has shaped confident learners since 1986.",
      },
      { property: "og:title", content: "About Springfield International School" },
      {
        property: "og:description",
        content: "History, vision, mission and values of Springfield International School.",
      },
    ],
  }),
  component: AboutPage,
});

const PILLARS = [
  {
    icon: Target,
    title: "Our Mission",
    body: "To develop thoughtful, resilient learners who pursue understanding with integrity and serve their communities with empathy.",
  },
  {
    icon: Compass,
    title: "Our Vision",
    body: "To be the region's most trusted school for academic depth, creative confidence and character education.",
  },
  {
    icon: HeartHandshake,
    title: "Our Values",
    body: "Respect, curiosity, discipline, inclusion and service — practised daily, not merely displayed on walls.",
  },
];

function AboutPage() {
  const settings = useQuery(siteSettingsQuery);
  const stats = useQuery(statsQuery);

  return (
    <PublicShell>
      <PageHeader
        eyebrow="Our Story"
        title="About the School"
        description={settings.data?.about_short ?? ""}
      />

      <section className="container-page grid items-center gap-12 py-20 lg:grid-cols-2">
        <img
          src={libraryImage}
          alt="Students studying in the school library"
          loading="lazy"
          width={1280}
          height={960}
          className="aspect-4/3 w-full rounded-2xl object-cover shadow-[var(--shadow-lift)]"
        />
        <div>
          <p className="text-eyebrow text-primary">Since {settings.data?.established_year ?? "1986"}</p>
          <span className="gold-rule mt-3" />
          <h2 className="mt-5 font-display text-3xl font-semibold">
            Four decades of steady, deliberate excellence
          </h2>
          <p className="mt-5 leading-relaxed text-muted-foreground">
            What began as a single-building school with 84 students has grown into a full campus
            serving Nursery through Grade 12. Through every phase of growth, one principle has held:
            small enough to know every child, ambitious enough to stretch every child.
          </p>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            {settings.data?.affiliation}, our academic programme combines a rigorous board
            curriculum with laboratories, studios, sport and service learning.
          </p>
        </div>
      </section>

      <section className="bg-secondary/60 py-20">
        <div className="container-page grid gap-5 md:grid-cols-3">
          {PILLARS.map((p) => (
            <article key={p.title} className="surface-card p-7">
              <span className="grid size-11 place-items-center rounded-xl bg-navy text-gold">
                <p.icon className="size-5" />
              </span>
              <h3 className="mt-5 text-lg font-semibold">{p.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="container-page grid items-center gap-12 py-20 lg:grid-cols-2">
        <div>
          <p className="text-eyebrow text-primary">From the Principal</p>
          <span className="gold-rule mt-3" />
          <p className="mt-6 font-display text-xl leading-relaxed">
            “{settings.data?.principal_message}”
          </p>
          <p className="mt-6 font-semibold">{settings.data?.principal_name}</p>
          <p className="text-sm text-muted-foreground">Principal</p>
        </div>
        <img
          src={principalImage}
          alt={settings.data?.principal_name ?? "Principal"}
          loading="lazy"
          width={912}
          height={1104}
          className="mx-auto aspect-4/5 w-full max-w-md rounded-2xl object-cover shadow-[var(--shadow-lift)]"
        />
      </section>

      <section className="bg-navy py-16 text-navy-foreground">
        <div className="container-page grid grid-cols-2 gap-8 lg:grid-cols-4">
          {stats.data?.map((s) => (
            <div key={s.id}>
              <Icon name={s.icon} className="size-5 text-gold" />
              <p className="mt-4 font-display text-3xl font-semibold">{s.value}</p>
              <p className="text-xs opacity-75">{s.label}</p>
            </div>
          ))}
        </div>
      </section>
    </PublicShell>
  );
}
