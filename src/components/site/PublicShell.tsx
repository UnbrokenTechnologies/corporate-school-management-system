import type { ReactNode } from "react";

import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { ScrollToTop } from "./ScrollToTop";
import { WhatsAppFloat } from "./WhatsAppFloat";

export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <ScrollToTop />
      <WhatsAppFloat />
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <section className="border-b border-border bg-navy py-16 text-navy-foreground">
      <div className="container-page">
        {eyebrow ? <p className="text-eyebrow text-gold">{eyebrow}</p> : null}
        <h1 className="mt-3 font-display text-4xl font-semibold md:text-5xl">{title}</h1>
        {description ? (
          <p className="mt-4 max-w-2xl text-sm leading-relaxed opacity-80 md:text-base">
            {description}
          </p>
        ) : null}
      </div>
    </section>
  );
}
