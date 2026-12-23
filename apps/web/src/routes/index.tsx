import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { CtaBand, PublicShell } from "@/components/public-shell";
import { EXAMPLE_NEEDS, SearchComposer } from "@/components/search-composer";
import { openMatch } from "@/lib/run-search";

export const Route = createFileRoute("/")({ component: Landing });

const JOBS = [
  { n: "01", tone: "bg-moss", title: "Ask in a sentence", body: "A torn sleeve, a dead laptop, a dinner for the block." },
  { n: "02", tone: "bg-sky", title: "See the match", body: "People nearby, ranked by skill, what they have, and walking time." },
  { n: "03", tone: "bg-forest text-paper", title: "Talk when it fits", body: "Request a connection, then message." },
];

function Landing() {
  const navigate = useNavigate();
  return (
    <PublicShell>

      <main>
        <section className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 md:grid-cols-[1.2fr_0.8fr] md:px-8 md:py-16">
          <div>
            <p className="inline-block border-thick bg-card px-2 py-1 text-xs font-bold tracking-wide uppercase">
              People near you
            </p>
            <h1 className="mt-4 max-w-xl text-5xl md:text-7xl">The useful person is already nearby.</h1>
            <p className="mt-5 max-w-md text-lg font-medium">Describe a need. Relay introduces someone close who can help.</p>
            <div className="mt-8">
              <SearchComposer ask={false} />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {EXAMPLE_NEEDS.map((example) => (
                <button key={example} type="button" className="chip press" onClick={() => openMatch(example, navigate, false)}>
                  {example}
                </button>
              ))}
            </div>
          </div>
          <aside className="slab rotate-0 p-4 md:mt-8">
            <p className="border-thick bg-moss px-2 py-1 text-xs font-bold uppercase">Live demo</p>
            <p className="mt-4 font-display text-3xl leading-none">Try it on this page.</p>
            <ul className="mt-4 grid gap-2 text-sm font-bold">
              {["Tailors", "Cooks", "Repairs", "Tutors", "Advice", "Shared tools"].map((item) => (
                <li key={item} className="border-thick bg-paper px-3 py-2">
                  {item}
                </li>
              ))}
            </ul>
          </aside>
        </section>

        <section className="border-y-[3px] border-ink bg-card">
          <ol className="mx-auto grid w-full max-w-6xl gap-4 px-4 py-10 md:grid-cols-3 md:px-8">
            {JOBS.map((job) => (
              <li key={job.title} className="border-thick bg-paper p-5 shadow-hard-lg">
                <p className={`inline-block border-thick px-2 py-1 text-xs font-bold ${job.tone}`}>{job.n}</p>
                <h2 className="mt-4 text-3xl">{job.title}</h2>
                <p className="mt-3 text-sm font-medium">{job.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="how" className="mx-auto w-full max-w-6xl px-4 py-14 md:px-8">
          <h2 className="text-5xl">How it works</h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              ["01", "Describe the need", "Ordinary language. No categories first."],
              ["02", "Review who fits", "A reason sits next to each person."],
              ["03", "Connect", "One request. A thread opens when they accept."],
            ].map(([n, title, body]) => (
              <li key={n} className="slab p-5">
                <p className="font-display text-4xl text-forest">{n}</p>
                <h3 className="mt-3 text-2xl">{title}</h3>
                <p className="mt-2 text-sm font-medium">{body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="border-t-thick bg-ink text-paper">
          <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-6 px-4 py-14 md:flex-row md:items-end md:justify-between md:px-8">
            <h2 className="max-w-xl text-4xl md:text-6xl">One problem can take more than one person.</h2>
            <Link
              to="/discover"
              className="press inline-flex min-h-12 items-center border-[3px] border-paper bg-moss px-5 font-bold text-ink shadow-[4px_4px_0_#fff]"
            >
              Open Relay
            </Link>
          </div>
        </section>
      </main>
    </PublicShell>
  );
}
