import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { COMMUNITY, POST_KIND_LABEL } from "@/lib/community";
import { assembleCrew } from "@/lib/match";
import { neighbourById, NEIGHBOURS } from "@/lib/people";
import { openMatch } from "@/lib/run-search";
import { EXAMPLE_NEEDS, SearchComposer } from "@/components/search-composer";
import { PersonCard } from "@/components/person-card";
import { AppShell } from "@/components/app-shell";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/discover")({ component: Discover });

const SKILL_SHORTCUTS = [
  "Sleeve repairs",
  "Courtyard",
  "Home cooking",
  "Laptop charging",
  "Books",
  "Childcare",
  "Tenant advice",
  "Sourdough",
];

function Discover() {
  const navigate = useNavigate();
  const nearest = [...NEIGHBOURS].sort((a, b) => a.walkMins - b.walkMins).slice(0, 4);
  const dinner = assembleCrew("I want to host a block dinner");
  const activity = COMMUNITY.slice(0, 3);

  return (
    <AppShell>
      <p className="inline-block border-thick bg-card px-2 py-1 text-xs font-bold uppercase">This week</p>
      <h1 className="mt-4 max-w-3xl text-5xl md:text-7xl">Who around you can help?</h1>

      <div className="mt-8">
        <SearchComposer />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {EXAMPLE_NEEDS.map((example) => (
          <button
            key={example}
            type="button"
            className="chip press"
            onClick={() => openMatch(example, navigate, false)}
          >
            {example}
          </button>
        ))}
      </div>

      <section className="mt-14">
        <h2 className="text-4xl">Close enough to knock</h2>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {nearest.map((person) => (
            <PersonCard key={person.id} person={person} />
          ))}
        </div>
      </section>

      <section className="mt-14">
        <h2 className="text-4xl">Skills moving through the neighbourhood</h2>
        <div className="mt-5 flex flex-wrap gap-2">
          {SKILL_SHORTCUTS.map((skill) => (
            <button
              key={skill}
              type="button"
              className="chip press"
              onClick={() => openMatch(skill, navigate, false)}
            >
              {skill}
            </button>
          ))}
        </div>
      </section>

      <section className="mt-14 border-thick bg-ink px-5 py-8 text-paper shadow-[8px_8px_0_#ff3b81] md:px-8">
        <p className="inline-block border-thick bg-moss px-2 py-1 text-xs font-bold text-ink uppercase">One plan, several neighbours</p>
        <h2 className="mt-4 max-w-xl text-4xl md:text-5xl">A dinner is better with a few neighbours.</h2>
        {dinner.why ? <p className="mt-3 max-w-xl text-sm font-medium md:text-base">{dinner.why}</p> : null}
        <ul className="mt-6 grid gap-3 md:grid-cols-3">
          {dinner.members.map((member) => (
            <li key={member.person.id} className="border-thick bg-paper px-4 py-4 text-ink shadow-[4px_4px_0_#ffd700]">
              <p className="text-xs font-bold uppercase">{member.facet}</p>
              <p className="mt-2 font-display text-2xl">{member.person.name}</p>
              <p className="mt-1 text-sm font-bold">{member.person.area}</p>
            </li>
          ))}
        </ul>
        <Link
          to="/crew"
          search={{ q: "I want to host a block dinner" }}
          className={cn(buttonClass({ tone: "quiet" }), "mt-6")}
        >
          See this crew
        </Link>
      </section>

      <section className="mt-14">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-4xl">Happening nearby</h2>
          <Link to="/community" className="text-sm font-bold underline">
            All notes
          </Link>
        </div>
        <ul className="mt-5 grid gap-3">
          {activity.map((post) => {
            const author = neighbourById(post.authorId);
            return (
              <li key={post.id} className="slab px-4 py-4">
                <p className="text-xs font-bold uppercase text-forest">{POST_KIND_LABEL[post.kind]}</p>
                <p className="mt-1 font-display text-2xl">{post.title}</p>
                <p className="mt-1 text-sm font-medium">
                  {author?.name ?? "A neighbour"} · {post.area} · {post.when}
                </p>
              </li>
            );
          })}
        </ul>
      </section>
    </AppShell>
  );
}
