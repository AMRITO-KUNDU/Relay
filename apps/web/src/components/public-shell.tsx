import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Wordmark } from "@/components/logo";

/**
 * Everything a stranger sees: the landing page and any page about the product.
 * Deliberately separate from the app shell — a marketing page has a header, a
 * footer and a call to action, not a sidebar and a dock.
 */
type FooterLink = { to: string; label: string; hash?: string };

/** Every page a brand keeps in the footer, grouped the way people look for them. */
const FOOTER_COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: "Product",
    links: [
      { to: "/discover", label: "Discover" },
      { to: "/community", label: "Local" },
      { to: "/", label: "How it works", hash: "how" },
    ],
  },
  {
    title: "Company",
    links: [
      { to: "/about", label: "About" },
      { to: "/contact", label: "Contact" },
      { to: "/faq", label: "FAQ" },
      { to: "/changelog", label: "Changelog" },
    ],
  },
  {
    title: "Legal",
    links: [
      { to: "/privacy", label: "Privacy policy" },
      { to: "/terms", label: "Terms of use" },
      { to: "/cookies", label: "Cookie policy" },
      { to: "/accessibility", label: "Accessibility" },
      { to: "/licences", label: "Licences" },
    ],
  },
];

function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b-thick border-ink bg-paper/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <Link to="/" aria-label="Relay home" className="shrink-0">
          <Wordmark compact />
        </Link>
        <nav aria-label="Site" className="flex shrink-0 items-center gap-4">
          <Link to="/" hash="how" className="hidden text-sm font-bold underline-offset-4 hover:underline md:inline">
            How it works
          </Link>
          <Link to="/about" className="hidden text-sm font-bold underline-offset-4 hover:underline md:inline">
            About
          </Link>
          <Link to="/faq" className="hidden text-sm font-bold underline-offset-4 hover:underline md:inline">
            FAQ
          </Link>
          <Link
            to="/discover"
            className="press inline-flex min-h-10 items-center gap-1.5 rounded-[12px] border-thick bg-moss px-3 text-sm font-bold shadow-hard-sm"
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
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-8">
        <div>
          <Wordmark />
          <p className="mt-3 max-w-xs text-sm font-bold uppercase">The useful person is already nearby.</p>
        </div>

        {FOOTER_COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title} className="grid h-max gap-2">
            <p className="text-xs font-bold uppercase">{column.title}</p>
            {column.links.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                hash={item.hash}
                className="text-sm font-bold underline underline-offset-4 hover:text-forest"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        ))}
      </div>

      <div className="border-t-thick border-ink">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-4 text-xs font-bold uppercase sm:flex-row sm:items-center sm:justify-between md:px-8">
          <p>© 2026 Relay. All rights reserved.</p>
          <Link to="/contact" className="underline underline-offset-4 hover:text-forest">
            Contact us
          </Link>
        </div>
      </div>
    </footer>
  );
}

export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-paper text-text">
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}

/** The closing band every marketing page ends on. */
export function CtaBand({ title, body, to, label }: { title: string; body: string; to: "/discover"; label: string }) {
  return (
    <section className="border-t-thick border-ink bg-band px-4 py-12 text-paper">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-3xl md:text-4xl">{title}</h2>
          <p className="mt-2 max-w-xl text-sm text-paper/80">{body}</p>
        </div>
        <Link to={to} className="chunky inline-flex min-h-12 items-center gap-2 border-thick border-paper bg-moss px-5 font-bold text-text shadow-hard">
          {label} <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
