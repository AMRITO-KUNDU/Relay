import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { PublicShell } from "@/components/public-shell";

export type LegalSection = { id: string; heading: string; body: ReactNode };

/** Every page a brand keeps in its footer, so each one links to the rest. */
export const SITE_PAGES = [
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
  { to: "/faq", label: "FAQ" },
  { to: "/changelog", label: "Changelog" },
  { to: "/accessibility", label: "Accessibility" },
  { to: "/licences", label: "Licences" },
  { to: "/privacy", label: "Privacy policy" },
  { to: "/terms", label: "Terms of use" },
  { to: "/cookies", label: "Cookie policy" },
] as const;

/**
 * Shared layout for the pages a brand keeps at the bottom of the footer:
 * one readable column, a numbered contents list, and the same PublicShell.
 */
export function LegalPage({
  eyebrow = "Legal",
  title,
  updated,
  intro,
  sections,
}: {
  eyebrow?: string;
  title: string;
  updated?: string;
  intro: string;
  sections: LegalSection[];
}) {
  return (
    <PublicShell>
      <div className="mx-auto w-full max-w-6xl px-4 py-12 md:px-8 md:py-16">
        <p className="inline-block border-thick rounded-full bg-moss px-3 py-1 text-xs font-bold uppercase shadow-hard-sm">
          {eyebrow}
        </p>
        <h1 className="mt-5 text-5xl md:text-7xl">{title}</h1>
        {updated ? <p className="mt-3 text-sm font-bold uppercase">Last updated: {updated}</p> : null}
        <p className="mt-6 max-w-3xl text-lg font-medium">{intro}</p>

        <div className="mt-10 grid gap-10 md:grid-cols-[220px_1fr]">
          <nav aria-label="On this page" className="h-max border-thick rounded-[22px] bg-card p-5 shadow-hard md:sticky md:top-24">
            <p className="text-xs font-bold uppercase">On this page</p>
            <ol className="mt-3 grid gap-2 text-sm font-bold">
              {sections.map((section, index) => (
                <li key={section.id}>
                  <a href={`#${section.id}`} className="underline underline-offset-4 hover:text-forest">
                    {index + 1}. {section.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="grid gap-8">
            {sections.map((section, index) => (
              <section key={section.id} id={section.id} className="scroll-mt-24">
                <h2 className="text-3xl md:text-4xl">
                  <span className="text-forest">{String(index + 1).padStart(2, "0")}</span> {section.heading}
                </h2>
                <div className="mt-4 grid gap-3 text-[15px] leading-relaxed md:text-base">{section.body}</div>
              </section>
            ))}
          </div>
        </div>

        <div className="mt-14 border-thick rounded-[22px] bg-card p-6 shadow-hard">
          <h2 className="text-2xl">More about Relay</h2>
          <p className="mt-2 text-sm font-medium">
            Write to{" "}
            <a className="font-bold underline underline-offset-4" href="mailto:amritokundu719@gmail.com">
              amritokundu719@gmail.com
            </a>{" "}
            with any question about this page.
          </p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {SITE_PAGES.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="chip press">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </PublicShell>
  );
}
