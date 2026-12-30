import { createFileRoute, Link } from "@tanstack/react-router";
import { ConnectionActions } from "@/components/connection-actions";
import { Monogram } from "@/components/monogram";
import { CallButton, ChatButton } from "@/components/contact-buttons";
import { AppShell } from "@/components/app-shell";
import { rankNeighbours } from "@/lib/match";
import { neighbourById } from "@/lib/people";
import { normQuery, useRelay } from "@/lib/store";
import { PersonName } from "@/components/person-name";

export const Route = createFileRoute("/person/$personId")({
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search.q === "string" ? search.q.slice(0, 400) : "",
  }),
  component: PersonPage,
});

function PersonPage() {
  const { personId } = Route.useParams();
  const { q } = Route.useSearch();
  const person = neighbourById(personId);
  const explanation = useRelay((state) => (q ? state.aiByQuery[normQuery(q)] : undefined));

  if (!person) {
    return (
      <AppShell>
        <h1 className="font-display text-4xl">No one by that name</h1>
        <Link to="/discover" className="mt-4 inline-flex min-h-11 items-center font-bold underline">
          Back to Discover
        </Link>
      </AppShell>
    );
  }

  const local = q ? rankNeighbours(q).find((item) => item.person.id === person.id) : undefined;
  const ai = explanation?.matches.find((match) => match.id === person.id);
  const why = ai?.why ?? local?.why;

  return (
    <AppShell>
      {q ? (
        <Link to="/match" search={{ q }} className="text-sm font-bold underline">
          Back to matches
        </Link>
      ) : (
        <Link to="/discover" className="text-sm font-bold underline">
          Discover
        </Link>
      )}
      <div className="mt-6 flex items-start gap-4">
        <Monogram name={person.name} id={person.id} size="lg" />
        <div>
          <h1 className="text-5xl md:text-6xl">
            <PersonName name={person.name} shimmerClassName="h-10 w-64" />
          </h1>
          <p className="mt-2 font-bold text-text">{person.role}</p>
          <p className="text-sm text-muted">
            Around {person.area} · {person.walkMins} min walk
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <CallButton personId={person.id} />
        <ChatButton personId={person.id} />
      </div>
      <p className="mt-6 max-w-2xl text-base leading-relaxed">{person.bio}</p>
      <p className="mt-3 text-sm text-muted">{person.availability}</p>

      {why && q ? (
        <aside className="mt-6 max-w-2xl border-thick bg-moss px-5 py-5 shadow-hard-lg">
          <p className="text-xs font-bold uppercase">Why this match</p>
          <p className="mt-2 text-sm leading-relaxed text-text">{why}</p>
        </aside>
      ) : null}

      <div className="mt-8 max-w-xl slab p-5">
        <h2 className="text-3xl">Connection</h2>
        <div className="mt-4">
          <ConnectionActions personId={person.id} />
        </div>
      </div>

      <div className="mt-8 grid gap-8 md:grid-cols-2">
        <TagBlock title="Skills" items={person.skills} />
        <TagBlock title="Interests" items={person.interests} />
        <TagBlock title="Offers" items={person.services} />
        <TagBlock title="On hand" items={person.resources} />
      </div>
    </AppShell>
  );
}

function TagBlock({ title, items }: { title: string; items: string[] }) {
  return (
    <section>
      <h2 className="text-3xl">{title}</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item} className="tag text-sm">
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
