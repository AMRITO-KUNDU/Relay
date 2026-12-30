import { useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { CtaBand, PublicShell } from "@/components/public-shell";
import { EXAMPLE_NEEDS, SearchComposer } from "@/components/search-composer";
import { rankNeighbours, type RankedNeighbour } from "@/lib/match";
import { POST_KIND_LABEL } from "@/lib/community";
import { PersonName } from "@/components/person-name";

export const Route = createFileRoute("/")({ component: Landing });

const JOBS = [
  { n: "01", tone: "bg-moss", title: "Ask in a sentence", body: "A torn sleeve, a dead laptop, a dinner for the block." },
  { n: "02", tone: "bg-sky", title: "See the match", body: "People nearby, ranked by skill, what they have, and walking time." },
  { n: "03", tone: "bg-forest text-paper", title: "Talk when it fits", body: "Request a connection, then message." },
];

function Landing() {
  // The demo stays on this page: the landing never sends you into the app.
  const [results, setResults] = useState<RankedNeighbour[] | null>(null);
  const panel = useRef<HTMLElement>(null);

  function runDemo(next: string) {
    const trimmed = next.trim();
    if (trimmed.length < 2) return;
    setResults(rankNeighbours(trimmed));
    // On a phone the panel sits below the hero; bring it into view.
    requestAnimationFrame(() => panel.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  }

  return (
    <PublicShell>

      <main>
        {/* The marketing hero. Deliberately not the app's layout: an ink band,
            a headline and a call to action, with the demo tucked in a card —
            the app itself is cream, sidebar and cards. */}
        <section className="border-b-thick border-ink bg-band text-paper">
          <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 md:grid-cols-[1.05fr_0.95fr] md:items-center md:px-8 md:py-20">
            <div>
              <p className="inline-block rounded-full border-thick border-paper bg-moss px-3 py-1 text-xs font-bold uppercase text-text shadow-[3px_3px_0_#fff]">
                A neighbourhood network
              </p>
              <h1 className="mt-6 max-w-xl text-6xl md:text-8xl">
                The useful person is <span className="text-moss">already nearby.</span>
              </h1>
              <p className="mt-6 max-w-md text-lg font-medium text-paper/80">
                Describe a need. Relay introduces someone close who can help.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/discover"
                  className="press inline-flex min-h-12 items-center gap-2 rounded-[12px] border-thick border-paper bg-moss px-5 font-bold text-text shadow-[4px_4px_0_#fff]"
                >
                  Open Relay <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <a
                  href="#how"
                  className="inline-flex min-h-12 items-center rounded-[12px] border-thick border-paper px-5 font-bold text-paper"
                >
                  How it works
                </a>
              </div>
            </div>

            <aside ref={panel} className="slab bg-paper p-4 text-text" aria-live="polite">
              <p className="inline-block rounded-full border-thick bg-moss px-3 py-1 text-xs font-bold uppercase shadow-hard-sm">
                Try it live · no sign-up
              </p>
              <div className="mt-4">
                <SearchComposer ask={false} onSearch={runDemo} />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {EXAMPLE_NEEDS.map((example) => (
                  <button key={example} type="button" className="chip press" onClick={() => runDemo(example)}>
                    {example}
                  </button>
                ))}
              </div>

              <p className="mt-6 font-display text-3xl leading-none">
                {results ? "Who could help" : "Try it on this page."}
              </p>

              {results === null ? (
                <ul className="mt-4 flex flex-wrap gap-2 text-sm font-bold">
                  {["Tailors", "Cooks", "Repairs", "Tutors", "Advice", "Shared tools"].map((item) => (
                    <li key={item} className="border-thick rounded-full bg-card px-4 py-2 shadow-hard-sm">
                      {item}
                    </li>
                  ))}
                </ul>
              ) : results.length === 0 ? (
                <p className="mt-4 border-thick bg-card px-3 py-3 text-sm font-bold">
                  Nobody lists that yet. Try “torn sleeve”, “block dinner” or “laptop”.
                </p>
              ) : (
                <>
                  <p className="mt-3 text-xs font-bold">
                    {results.length} {results.length === 1 ? "neighbour" : "neighbours"} could help
                  </p>
                  <ul className="mt-3 grid gap-2">
                    {results.map((item) => (
                      <li key={item.person.id} className="border-thick rounded-[14px] bg-card px-3 py-2">
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="font-display text-lg leading-tight">
                            <PersonName name={item.person.name} shimmerClassName="h-5 w-32" />
                          </p>
                          <p className="shrink-0 text-xs font-bold">{item.person.walkMins} min</p>
                        </div>
                        <p className="text-xs font-bold">{item.person.role}</p>
                        <p className="mt-1 text-xs font-medium">{item.why}</p>
                        <ul className="mt-2 flex flex-wrap gap-1">
                          {item.person.skills.slice(0, 2).map((skill) => (
                            <li key={skill} className="tag">
                              {skill}
                            </li>
                          ))}
                        </ul>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </aside>
          </div>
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


        <section className="mx-auto w-full max-w-6xl px-4 py-14 md:px-8">
          <h2 className="max-w-3xl text-4xl md:text-6xl">Everything a note needs, in one sentence.</h2>
          <p className="mt-4 max-w-2xl text-base font-medium">
            Write the need the way you would say it out loud. Relay does the reading, the ranking and the
            introduction.
          </p>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              ["Reads the words", "It picks out the skill, the thing and the place from ordinary language — no categories to choose first."],
              ["Ranks by fit", "Skills come first, then what the person has on hand, then how far they are on foot."],
              ["Says why", "Every match carries a reason beside the name, so you can judge it yourself instead of trusting a score."],
              ["Builds a crew", "When one person is not enough, it names two or three who fit together and what each would bring."],
              ["Opens a thread", "One request, and the conversation opens the moment they accept. Nothing is shared before that."],
              ["Keeps it local", "Your profile, notes and messages stay in this browser. There is no account to make."],
            ].map(([title, body]) => (
              <li key={title} className="slab p-5">
                <h3 className="text-2xl">{title}</h3>
                <p className="mt-2 text-sm font-medium">{body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="border-y-[3px] border-ink bg-sky">
          <div className="mx-auto w-full max-w-6xl px-4 py-14 md:px-8">
            <h2 className="max-w-3xl text-4xl md:text-6xl">Your neighbourhood stays yours.</h2>
            <ul className="mt-8 grid gap-4 md:grid-cols-3">
              {[
                ["No account", "There is nothing to sign up for. Open the page and describe what you need."],
                ["Stays on your device", "Your profile, connections and messages live in this browser and are never sent to us."],
                ["Yours to wipe", "Reset clears everything back to the example data in one tap."],
              ].map(([title, body]) => (
                <li key={title} className="border-thick rounded-[22px] bg-card p-5 shadow-hard">
                  <h3 className="text-2xl">{title}</h3>
                  <p className="mt-2 text-sm font-medium">{body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 py-14 md:px-8">
          <h2 className="max-w-3xl text-4xl md:text-6xl">One sentence in. Four kinds of help out.</h2>
          <p className="mt-4 max-w-2xl text-base font-medium">
            Every note on the community board is one of four things. Relay reads the sentence and tells you which.
          </p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["request", "A neighbour needs something done.", "bg-sky"],
              ["offer", "Someone has a skill, a tool or time to spare.", "bg-moss"],
              ["activity", "A walk, a class, a game — something to join.", "bg-forest text-paper"],
              ["collab", "Two or more people making something together.", "bg-[#c2185b] text-paper"],
            ].map(([kind, body, tone]) => (
              <li key={kind} className={`rounded-[22px] border-thick p-5 shadow-hard ${tone}`}>
                <p className="inline-block rounded-full border-thick bg-card px-3 py-1 text-xs font-bold uppercase text-text shadow-hard-sm">
                  {POST_KIND_LABEL[kind as keyof typeof POST_KIND_LABEL]}
                </p>
                <p className="mt-4 text-sm font-medium">{body}</p>
              </li>
            ))}
          </ul>
        </section>
        <section id="how" className="mx-auto w-full max-w-6xl px-4 py-14 md:px-8">
          <h2 className="text-5xl">How it works</h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              ["01", "Describe the need", "Ordinary language. No categories first."],
              ["02", "Review who fits", "A reason sits next to each person, and a crew when one will not do."],
              ["03", "Ask for a connection", "One request with a note about the job. Nothing is shared until they accept."],
              ["04", "Message and agree", "A thread opens. Times, prices and details are yours to settle."],
              ["05", "Meet, and leave a note", "The board keeps what you are offering next time."],
            ].map(([n, title, body], index) => (
              <li key={n} className="slab p-5">
                <p
                  className={`inline-block rounded-full border-thick px-3 py-1 font-display text-lg leading-none shadow-hard-sm ${
                    ["bg-moss", "bg-sky", "bg-forest text-paper", "bg-[#c2185b] text-paper", "bg-moss"][index] ?? "bg-moss"
                  }`}
                >
                  {n}
                </p>
                <h3 className="mt-3 text-2xl">{title}</h3>
                <p className="mt-2 text-sm font-medium">{body}</p>
              </li>
            ))}
          </ol>
        </section>


        <section className="border-y-[3px] border-ink bg-moss">
          <div className="mx-auto w-full max-w-6xl px-4 py-12 md:px-8">
            <h2 className="text-4xl md:text-6xl">What it costs: nothing.</h2>
            <p className="mt-4 max-w-2xl text-base font-medium">
              No plan to pick, no trial to cancel, no card to give. Relay is free, and there is nothing to sign up
              for — open it and describe a need.
            </p>
          </div>
        </section>

        <section className="border-y-[3px] border-ink bg-card">
          <div className="mx-auto w-full max-w-6xl px-4 py-14 md:px-8">
            <h2 className="max-w-3xl text-4xl md:text-6xl">Real places, from a real map.</h2>
            <p className="mt-4 max-w-2xl text-base font-medium">
              Next to the neighbours, Relay looks up shops that actually exist near you — not a mock map.
            </p>
            <ul className="mt-8 grid gap-4 md:grid-cols-3">
              {[
                ["Your location, not a guess", "Relay asks your browser once on the first visit. Say no and it falls back to the city your timezone names."],
                ["OpenStreetMap, live", "Every search asks OpenStreetMap for places near your coordinates that fit the words: tailors, repairs, bookshops, chemists."],
                ["A map link, nothing more", "Each place opens on the map. Relay does not rank, call, book or rate anyone."],
              ].map(([title, body]) => (
                <li key={title} className="border-thick rounded-[22px] bg-paper p-5 shadow-hard">
                  <h3 className="text-2xl">{title}</h3>
                  <p className="mt-2 text-sm font-medium">{body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 py-14 md:px-8">
          <h2 className="max-w-3xl text-4xl md:text-6xl">Four screens, nothing to set up.</h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              ["Discover", "/discover", "One box. Say what you need and Relay shows who around you can help."],
              ["Local", "/community", "The board: requests, offers, activities and collaborations from neighbours."],
              ["Messages", "/messages", "One thread per person. Your chats live on this device."],
              ["You", "/profile", "Your skills, your offers, and who is allowed to find you."],
            ].map(([title, to, body]) => (
              <li key={title}>
                <Link to={to} className="press block h-full rounded-[22px] border-thick bg-card p-5 shadow-hard">
                  <h3 className="text-3xl">{title}</h3>
                  <p className="mt-2 text-sm font-medium">{body}</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold underline underline-offset-4">
                    Open {title} <ArrowRight className="size-4" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section id="faq" className="mx-auto w-full max-w-6xl px-4 py-14 md:px-8">
          <h2 className="text-4xl md:text-6xl">Questions people ask.</h2>
          <div className="mt-8 grid gap-3">
            {[
              ["Do I need an account?", "No. Relay runs entirely in your browser — no sign-up, no login, and no server holding your data."],
              ["How are neighbours ranked?", "By what the sentence is asking for: their skills, what they have on hand, and how far away they are. Each match comes with a reason so you can judge it yourself."],
              ["What if nobody fits?", "Say it a different way, or ask for a smaller piece of the job. If the board has a note that is close, you can always open it and reply there."],
              ["Can I undo a connection?", "Yes. A request you sent can be withdrawn from the person’s page, and Reset on your profile puts everything back to the example data."],
              ["What happens to my data?", "It stays in this browser. Nothing is sent to us. The one exception is the optional “Ask Relay to explain” button, which sends your sentence and the shortlist to Groq — see the privacy policy."],
              ["Does Relay need my location?", "It asks once, on the first visit, and your browser asks you. Say no and Relay estimates the city from your timezone instead. It is used to name your area and look up real places nearby."],
              ["Where do the real places come from?", "OpenStreetMap, through its Overpass API. Relay shows what the map has listed near you — it does not rank, book or contact them."],
              ["Who runs Relay?", "A small team. The About page has the rest, and the contact page reaches us."],
            ].map(([q, a]) => (
              <details key={q} className="slab group p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-xl font-bold">
                  {q}
                  <span className="border-thick rounded-full px-2 text-lg leading-8 group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 max-w-3xl text-sm font-medium leading-relaxed">{a}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="border-t-thick bg-band text-paper">
          <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-6 px-4 py-14 md:flex-row md:items-end md:justify-between md:px-8">
            <h2 className="max-w-xl text-4xl md:text-6xl">Some things are better with more than one neighbour.</h2>
            <Link
              to="/discover"
              className="press inline-flex min-h-12 items-center border-[3px] border-paper bg-moss px-5 font-bold text-text shadow-[4px_4px_0_#fff]"
            >
              Open Relay
            </Link>
          </div>
        </section>
      </main>
    </PublicShell>
  );
}
