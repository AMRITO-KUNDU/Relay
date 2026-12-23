import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Wordmark } from "@/components/logo";

/**
 * Everything a stranger sees: the landing page and any page about the product.
 * Deliberately separate from the app shell — a marketing page has a header, a
 * footer and a call to action, not a sidebar and a dock.
 */
const FOOTER_LINKS = [
  { to: "/discover" as const, label: "Discover" },
  { to: "/community" as const, label: "Community" },
];

function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b-thick border-ink bg-paper/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <Link to="/" aria-label="Relay home" className="shrink-0">
          <Wordmark compact />
        </Link>
        <nav aria-label="Site" className="flex shrink-0 items-center gap-2">
          <Link
            to="/discover"
            className="chunky hidden min-h-10 items-center border-thick bg-paper px-3 text-sm font-bold shadow-hard-sm sm:inline-flex"
          >
            Discover
          </Link>
          <Link
            to="/discover"
            className="chunky inline-flex min-h-10 items-center gap-1.5 border-thick bg-moss px-3 text-sm font-bold shadow-hard-sm"
          >
            Open Relay <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </nav>
      </div>
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="border-t-thick border-ink bg-paper">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-display text-sm font-black uppercase tracking-tight">
          The useful person is already nearby.
        </p>
        <nav className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Footer">
          {FOOTER_LINKS.map((item) => (
            <Link key={item.to} to={item.to} className="text-sm font-bold underline underline-offset-4">
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}

export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-paper text-ink">
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}

/** The closing band every marketing page ends on. */
export function CtaBand({ title, body, to, label }: { title: string; body: string; to: "/discover"; label: string }) {
  return (
    <section className="border-t-thick border-ink bg-ink px-4 py-12 text-paper">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-3xl md:text-4xl">{title}</h2>
          <p className="mt-2 max-w-xl text-sm text-paper/80">{body}</p>
        </div>
        <Link to={to} className="chunky inline-flex min-h-12 items-center gap-2 border-thick border-paper bg-moss px-5 font-bold text-ink shadow-hard">
          {label} <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
