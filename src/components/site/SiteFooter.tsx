import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { GraduationCap, MapPin, Phone, Mail } from "lucide-react";

import { siteSettingsQuery } from "@/lib/cms";

const QUICK = [
  { to: "/about", label: "About Us" },
  { to: "/academics", label: "Academics" },
  { to: "/admissions", label: "Admissions" },
  { to: "/faculty", label: "Faculty" },
] as const;

const RESOURCES = [
  { to: "/notices", label: "Notices" },
  { to: "/events", label: "Events" },
  { to: "/downloads", label: "Downloads" },
  { to: "/gallery", label: "Gallery" },
] as const;

export function SiteFooter() {
  const { data: settings } = useQuery(siteSettingsQuery);

  return (
    <footer className="mt-24 bg-navy text-navy-foreground">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-navy-muted">
              <GraduationCap className="size-5 text-gold" />
            </span>
            <span className="font-display text-lg font-semibold">
              {settings?.school_name ?? "Springfield International School"}
            </span>
          </div>
          <p className="mt-4 max-w-xs text-sm opacity-75">{settings?.about_short}</p>
        </div>

        <div>
          <h3 className="text-eyebrow text-gold">Quick Links</h3>
          <ul className="mt-4 space-y-2 text-sm opacity-85">
            {QUICK.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="hover:text-gold">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-eyebrow text-gold">Resources</h3>
          <ul className="mt-4 space-y-2 text-sm opacity-85">
            {RESOURCES.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="hover:text-gold">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-eyebrow text-gold">Reach Us</h3>
          <ul className="mt-4 space-y-3 text-sm opacity-85">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0" /> {settings?.address}
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 size-4 shrink-0" /> {settings?.phone}
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 size-4 shrink-0" /> {settings?.email}
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-sidebar-border">
        <div className="container-page flex flex-col gap-2 py-5 text-xs opacity-70 sm:flex-row sm:items-center sm:justify-between">
          <span>
            © {new Date().getFullYear()} {settings?.school_name ?? "Springfield International School"}. All rights reserved.
          </span>
          <span>{settings?.affiliation}</span>
        </div>
      </div>
    </footer>
  );
}
