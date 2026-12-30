import { useMemo } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Button, buttonClass } from "@/components/ui/button";
import { Monogram } from "@/components/monogram";
import { AppShell } from "@/components/app-shell";
import { EXAMPLE_NEEDS } from "@/components/search-composer";
import { assembleCrew } from "@/lib/match";
import { neighbourById } from "@/lib/people";
import { askRelay } from "@/lib/run-search";
import { normQuery, useRelay } from "@/lib/store";
import { PersonName } from "@/components/person-name";

export const Route = createFileRoute("/crew")({
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search.q === "string" ? search.q.slice(0, 400) : "",
  }),
  component: CrewPage,
});

function CrewPage() {
  const { q } = Route.useSearch();
  const navigate = useNavigate();
  const key = normQuery(q);
  const explanation = useRelay((state) => (q ? state.aiByQuery[key] : undefined));
  const status = useRelay((state) => state.aiStatus[key] ?? "idle");
  const connections = useRelay((state) => state.connections);
  const requestConnection = useRelay((state) => state.requestConnection);
  const acceptConnection = useRelay((state) => state.acceptConnection);
  const local = useMemo(() => (q ? assembleCrew(q) : null), [q]);

  const aiMembers = (explanation?.crew?.members ?? [])
    .map((member) => {
      const person = neighbourById(member.id);
      return person ? { person, part: member.part, facet: member.part } : null;
    })
    .filter((member): member is NonNullable<typeof member> => member !== null);

  const crew =
    aiMembers.length >= 2
      ? {
          title: explanation?.crew?.title ?? local?.title ?? "A small crew",
          why: explanation?.crew?.why || local?.why || "",
          members: aiMembers,
        }
      : local;

  function requestCrew() {
    if (!crew) return;
    for (const member of crew.members) {
      const statusFor = connections[member.person.id];
      if (statusFor === "incoming") acceptConnection(member.person.id);
      else if (!statusFor) requestConnection(member.person.id, `About: ${q}`);
    }
  }

  return (
    <AppShell>
      <p className="inline-block border-thick bg-card px-2 py-1 text-xs font-bold uppercase">Complementary skills</p>
      <h1 className="mt-4 max-w-3xl text-5xl md:text-6xl">
        {q ? crew?.title ?? "A crew for this" : "Assemble a crew"}
      </h1>
      {q && crew?.why ? <p className="mt-4 max-w-2xl leading-relaxed text-muted">{crew.why}</p> : null}

      {!q ? (
        <div className="mt-8 flex flex-col gap-3">
          {EXAMPLE_NEEDS.map((example) => (
            <button
              key={example}
              type="button"
              className="chip press w-full justify-start px-4 py-5"
              onClick={() => {
                navigate({ to: "/crew", search: { q: example } });
                void askRelay(example);
              }}
            >
              <span className="font-display text-2xl">{example}</span>
            </button>
          ))}
        </div>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {status === "loading" ? (
              <p className="text-sm text-text">Shaping the crew…</p>
            ) : explanation ? null : (
              <Button tone="quiet" onClick={() => void askRelay(q)}>
                Ask Relay to shape the crew
              </Button>
            )}
            <Link to="/match" search={{ q }} className={buttonClass({ tone: "line" })}>
              Back to matches
            </Link>
          </div>

          <ol className="mt-8 grid gap-4">
            {crew?.members.map((member, index) => {
              const state = connections[member.person.id];
              return (
                <li key={member.person.id} className="slab p-5 md:p-6">
                  <div className="flex items-start gap-4">
                    <Monogram name={member.person.name} id={member.person.id} size="lg" />
                    <div className="min-w-0">
                      <p className="text-xs text-text">
                        {index + 1} · {member.facet}
                      </p>
                      <h2 className="font-display text-2xl">
                        <PersonName name={member.person.name} shimmerClassName="h-6 w-40" />
                      </h2>
                      <p className="text-sm text-muted">
                        {member.person.role} · {member.person.walkMins} min · {member.person.area}
                      </p>
                      {member.part && !member.part.startsWith(member.facet) ? (
                        <p className="mt-3 text-sm leading-relaxed">{member.part}</p>
                      ) : null}
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      to="/person/$personId"
                      params={{ personId: member.person.id }}
                      search={{ q }}
                      className={buttonClass({ tone: "line" })}
                    >
                      Profile
                    </Link>
                    <span className="inline-flex min-h-11 items-center text-sm text-muted">
                      {state === "connected"
                        ? "Connected"
                        : state === "outgoing"
                          ? "Request sent"
                          : state === "incoming"
                            ? "They asked you"
                            : "Not connected"}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>

          {crew && crew.members.length >= 2 ? (
            <div className="mt-6">
              <Button onClick={requestCrew}>Invite all three</Button>
            </div>
          ) : (
            <p className="mt-8 text-muted">Try a more concrete need — a torn shirt, a dinner, a dead laptop.</p>
          )}
        </>
      )}
    </AppShell>
  );
}
