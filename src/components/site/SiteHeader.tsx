import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Menu, Phone, Mail, GraduationCap } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { siteSettingsQuery } from "@/lib/cms";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/academics", label: "Academics" },
  { to: "/faculty", label: "Faculty" },
  { to: "/facilities", label: "Facilities" },
  { to: "/gallery", label: "Gallery" },
  { to: "/events", label: "Events" },
  { to: "/notices", label: "Notices" },
  { to: "/downloads", label: "Downloads" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  const { data: settings } = useQuery(siteSettingsQuery);
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50">
      <div className="hidden bg-navy text-navy-foreground md:block">
        <div className="container-page flex h-9 items-center justify-between text-xs">
          <div className="flex items-center gap-6 opacity-90">
            <span className="flex items-center gap-2">
              <Phone className="size-3.5" /> {settings?.phone ?? "—"}
            </span>
            <span className="flex items-center gap-2">
              <Mail className="size-3.5" /> {settings?.email ?? "—"}
            </span>
          </div>
          <span className="text-eyebrow text-gold">{settings?.affiliation ?? ""}</span>
        </div>
      </div>

      <div className="border-b border-border bg-card/95 backdrop-blur">
        <div className="container-page grid min-h-18 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-3 sm:flex sm:justify-between sm:gap-4">
          <Link to="/" className="flex min-w-0 items-center gap-2 sm:gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-navy text-navy-foreground sm:size-11">
              <GraduationCap className="size-5 text-gold sm:size-6" />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block font-display text-sm font-semibold break-words sm:text-base md:text-lg">
                {settings?.school_name ?? "Springfield International School"}
              </span>
              <span className="hidden text-xs whitespace-nowrap text-muted-foreground 2xl:block">
                {settings?.tagline ?? ""}
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 2xl:flex">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === "/" }}
                activeProps={{ className: "bg-accent text-accent-foreground" }}
                className="rounded-md px-3 py-2 text-sm font-medium text-foreground/80 transition-colors hover:bg-muted"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
              <Link to="/auth">Portal Login</Link>
            </Button>
            <Button asChild size="sm">
              <Link to="/admissions">Apply Now</Link>
            </Button>

            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                 <Button variant="ghost" size="icon" className="shrink-0 2xl:hidden" aria-label="Open menu">
                  <Menu />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-72">
                <nav className="mt-10 flex flex-col gap-1">
                  {NAV.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setOpen(false)}
                      className="rounded-md px-3 py-2.5 text-sm font-medium hover:bg-muted"
                    >
                      {item.label}
                    </Link>
                  ))}
                  <Link
                    to="/auth"
                    onClick={() => setOpen(false)}
                    className="mt-3 rounded-md bg-navy px-3 py-2.5 text-sm font-medium text-navy-foreground"
                  >
                    Portal Login
                  </Link>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
