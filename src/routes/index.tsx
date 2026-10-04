import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, CalendarDays, Quote, Star } from "lucide-react";

import heroImage from "@/assets/hero-campus.jpg";
import libraryImage from "@/assets/campus-library.jpg";
import principalImage from "@/assets/principal.jpg";
import { PublicShell } from "@/components/site/PublicShell";
import { Icon } from "@/components/site/Icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  achievementsQuery,
  eventsQuery,
  facilitiesQuery,
  noticesQuery,
  programsQuery,
  siteSettingsQuery,
  statsQuery,
  testimonialsQuery,
} from "@/lib/cms";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Springfield International School — Excellence in Education Since 1986" },
      {
        name: "description",
        content:
          "A premier CBSE co-educational school offering rigorous academics, world-class facilities and holistic development from Nursery to Grade 12.",
      },
      { property: "og:title", content: "Springfield International School" },
      {
        property: "og:description",
        content: "Rigorous academics, world-class facilities and holistic development since 1986.",
      },
    ],
  }),
  component: HomePage,
});

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function HomePage() {
  const settings = useQuery(siteSettingsQuery);
  const stats = useQuery(statsQuery);
  const programs = useQuery(programsQuery);
  const facilities = useQuery(facilitiesQuery);
  const notices = useQuery(noticesQuery(4));
  const events = useQuery(eventsQuery(3));
  const achievements = useQuery(achievementsQuery);
  const testimonials = useQuery(testimonialsQuery);

  return (
    <PublicShell>
      {/* HERO */}
      <section className="relative isolate overflow-hidden">
        <img
          src={heroImage}
          alt="Students walking through the Springfield campus"
          width={1920}
          height={1088}
          className="absolute inset-0 size-full object-cover"
        />
        <div className="hero-overlay absolute inset-0" />
        <div className="container-page relative py-24 md:py-32">
          <div className="max-w-2xl text-navy-foreground">
            <Badge className="bg-gold text-gold-foreground hover:bg-gold">
              Admissions open for 2026–27
            </Badge>
            <h1 className="mt-6 font-display text-4xl leading-tight font-semibold md:text-6xl">
              {settings.data?.tagline ?? "Excellence in Education"}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed opacity-85">
              {settings.data?.about_short}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/admissions">
                  Apply for Admission <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-navy-foreground/30 bg-transparent text-navy-foreground hover:bg-navy-foreground/10 hover:text-navy-foreground"
              >
                <Link to="/about">Explore the School</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="border-b border-border bg-card">
        <div className="container-page grid grid-cols-2 gap-6 py-10 lg:grid-cols-4">
          {stats.isLoading
            ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16" />)
            : stats.data?.map((s) => (
                <div key={s.id} className="flex items-center gap-4">
                  <span className="grid size-12 place-items-center rounded-xl bg-accent text-accent-foreground">
                    <Icon name={s.icon} className="size-5" />
                  </span>
                  <span>
                    <span className="block font-display text-2xl font-semibold">{s.value}</span>
                    <span className="block text-xs text-muted-foreground">{s.label}</span>
                  </span>
                </div>
              ))}
        </div>
      </section>

      {/* PRINCIPAL */}
      <section className="container-page grid items-center gap-12 py-20 lg:grid-cols-2">
        <div className="relative">
          <img
            src={principalImage}
            alt={settings.data?.principal_name ?? "Principal"}
            loading="lazy"
            width={912}
            height={1104}
            className="mx-auto aspect-4/5 w-full max-w-md rounded-2xl object-cover shadow-[var(--shadow-lift)]"
          />
        </div>
        <div>
          <p className="text-eyebrow text-primary">Principal's Message</p>
          <span className="gold-rule mt-3" />
          <h2 className="mt-5 font-display text-3xl font-semibold md:text-4xl">
            Character first, excellence always
          </h2>
          <p className="mt-5 text-muted-foreground leading-relaxed">
            {settings.data?.principal_message}
          </p>
          <p className="mt-6 font-semibold">{settings.data?.principal_name}</p>
          <p className="text-sm text-muted-foreground">Principal</p>
        </div>
      </section>

      {/* PROGRAMS */}
      <section className="bg-secondary/60 py-20">
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="text-eyebrow text-primary">Academics</p>
            <span className="gold-rule mt-3" />
            <h2 className="mt-5 font-display text-3xl font-semibold md:text-4xl">
              A curriculum built for depth, not just marks
            </h2>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {programs.data?.map((p) => (
              <article key={p.id} className="surface-card p-6 transition-shadow hover:shadow-[var(--shadow-lift)]">
                <span className="grid size-11 place-items-center rounded-xl bg-navy text-gold">
                  <Icon name={p.icon} className="size-5" />
                </span>
                <h3 className="mt-5 text-lg font-semibold">{p.title}</h3>
                <p className="mt-1 text-xs font-medium text-primary">{p.grade_range}</p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FACILITIES */}
      <section className="container-page grid items-center gap-12 py-20 lg:grid-cols-2">
        <div>
          <p className="text-eyebrow text-primary">Campus</p>
          <span className="gold-rule mt-3" />
          <h2 className="mt-5 font-display text-3xl font-semibold md:text-4xl">
            Facilities that make learning tangible
          </h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {facilities.data?.slice(0, 6).map((f) => (
              <li key={f.id} className="flex gap-3">
                <Icon name={f.icon} className="mt-0.5 size-5 shrink-0 text-primary" />
                <span>
                  <span className="block text-sm font-semibold">{f.title}</span>
                  <span className="block text-xs text-muted-foreground">{f.description}</span>
                </span>
              </li>
            ))}
          </ul>
          <Button asChild variant="outline" className="mt-8">
            <Link to="/facilities">See all facilities</Link>
          </Button>
        </div>
        <img
          src={libraryImage}
          alt="School library"
          loading="lazy"
          width={1280}
          height={960}
          className="aspect-4/3 w-full rounded-2xl object-cover shadow-[var(--shadow-lift)]"
        />
      </section>

      {/* NOTICES + EVENTS */}
      <section className="bg-secondary/60 py-20">
        <div className="container-page grid min-w-0 gap-10 lg:grid-cols-2">
          <div className="min-w-0">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
              <h2 className="font-display text-2xl font-semibold">Latest Notices</h2>
              <Link to="/notices" className="text-sm font-medium text-primary hover:underline">
                View all
              </Link>
            </div>
            <div className="mt-6 space-y-3">
              {notices.data?.map((n) => (
                 <article key={n.id} className="surface-card flex min-w-0 gap-3 p-4 sm:gap-4">
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-navy text-center text-navy-foreground">
                    <span className="text-xs leading-tight">
                      <span className="block font-display text-lg font-semibold">
                        {new Date(n.published_at).getDate()}
                      </span>
                      {new Date(n.published_at).toLocaleDateString(undefined, { month: "short" })}
                    </span>
                  </span>
                  <span className="min-w-0">
                     <span className="flex min-w-0 flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-semibold">{n.title}</span>
                      {n.is_pinned ? (
                        <Badge variant="secondary" className="shrink-0 text-[10px]">
                          Pinned
                        </Badge>
                      ) : null}
                    </span>
                    <span className="mt-1 block line-clamp-2 text-xs text-muted-foreground">
                      {n.body}
                    </span>
                  </span>
                </article>
              ))}
            </div>
          </div>

          <div className="min-w-0">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
              <h2 className="font-display text-2xl font-semibold">Upcoming Events</h2>
              <Link to="/events" className="text-sm font-medium text-primary hover:underline">
                View all
              </Link>
            </div>
            <div className="mt-6 space-y-3">
              {events.data?.map((e) => (
                <article key={e.id} className="surface-card p-5">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <CalendarDays className="size-3.5" />
                    {formatDate(e.starts_at)} · {e.venue}
                  </div>
                  <h3 className="mt-2 text-base font-semibold">{e.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{e.description}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ACHIEVEMENTS */}
      <section className="container-page py-20">
        <p className="text-eyebrow text-primary">Recognition</p>
        <span className="gold-rule mt-3" />
        <h2 className="mt-5 font-display text-3xl font-semibold md:text-4xl">
          Achievements we are proud of
        </h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {achievements.data?.map((a) => (
            <article key={a.id} className="surface-card p-6">
              <Star className="size-5 text-gold" />
              <h3 className="mt-4 text-base font-semibold">{a.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{a.description}</p>
              <p className="mt-4 text-xs font-medium text-primary">{a.achiever_name}</p>
            </article>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="bg-navy py-20 text-navy-foreground">
        <div className="container-page">
          <p className="text-eyebrow text-gold">Community Voices</p>
          <h2 className="mt-4 font-display text-3xl font-semibold md:text-4xl">
            What parents and alumni say
          </h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {testimonials.data?.map((t) => (
              <figure key={t.id} className="rounded-2xl bg-navy-muted p-6">
                <Quote className="size-6 text-gold" />
                <blockquote className="mt-4 text-sm leading-relaxed opacity-90">{t.quote}</blockquote>
                <figcaption className="mt-5 text-sm font-semibold">
                  {t.author_name}
                  <span className="block text-xs font-normal opacity-70">{t.author_role}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-page py-20">
        <div className="surface-card flex flex-col items-start justify-between gap-6 bg-accent p-10 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-2xl font-semibold md:text-3xl">
              Begin your child's Springfield journey
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Admissions for 2026–27 are open from Nursery to Grade 9.
            </p>
          </div>
          <Button asChild size="lg">
            <Link to="/admissions">
              Start an enquiry <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </section>
    </PublicShell>
  );
}
