import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Button, buttonClass } from "@/components/ui/button";
import { Monogram } from "@/components/monogram";
import { CallButton, ChatButton } from "@/components/contact-buttons";
import { SearchComposer } from "@/components/search-composer";
import { AppShell } from "@/components/app-shell";
import { assembleCrew, rankNeighbours } from "@/lib/match";
import { neighbourById } from "@/lib/people";
import { askRelay, openMatch } from "@/lib/run-search";
import { nearbyPlaces, type RealPlace } from "@/lib/server/places";
import { LocationChip } from "@/components/location-chip";
import { normQuery, useRelay } from "@/lib/store";
import { PersonName } from "@/components/person-name";

export const Route = createFileRoute("/match")({
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search.q === "string" ? search.q.slice(0, 400) : "",
  }),
  component: MatchPage,
});

function MatchPage() {
  const { q } = Route.useSearch();
  const navigate = useNavigate();
  const key = normQuery(q);
  const explanation = useRelay((state) => state.aiByQuery[key]);
  const place = useRelay((state) => state.place);
  const [places, setPlaces] = useState<RealPlace[] | null>(null);
  const [placesState, setPlacesState] = useState<"idle" | "loading" | "error" | "ready">("idle");

  useEffect(() => {
    if (!q || q.trim().length < 2) {
      setPlaces(null);
      setPlacesState("idle");
      return;
    }
    if (!place) {
      setPlaces(null);
      setPlacesState("idle");
      return;
    }
    let alive = true;
    setPlacesState("loading");
    setPlaces(null);
    nearbyPlaces({ data: { query: q, lat: place.lat, lon: place.lon } })
      .then((result) => {
        if (!alive) return;
        if (result.ok) {
          setPlaces(result.places);
          setPlacesState("ready");
        } else {
          setPlacesState("error");
        }
      })
      .catch(() => {
        if (alive) setPlacesState("error");
      });
    return () => {
      alive = false;
    };
  }, [q, place]);

  const status = useRelay((state) => state.aiStatus[key] ?? "idle");
  const error = useRelay((state) => state.aiError[key]);
  const [closer, setCloser] = useState(false);
  const [weekend, setWeekend] = useState(false);

  const ranked = useMemo(() => (q ? rankNeighbours(q) : []), [q]);
  const localCrew = useMemo(() => (q ? assembleCrew(q) : null), [q]);

  const ordered = useMemo(() => {
    const withCopy = ranked.map((item) => {
      const ai = explanation?.matches.find((match) => match.id === item.person.id);
      return {
        ...item,
        why: ai?.why ?? item.why,
        fit: ai?.fit ?? item.fit,
      };
    });
    if (!explanation) return withCopy;
    const order = explanation.matches.map((match) => match.id);
    return [...withCopy].sort((a, b) => {
      const ai = order.indexOf(a.person.id);
      const bi = order.indexOf(b.person.id);
      if (ai === -1 && bi === -1) return b.score - a.score;
      if (ai === -1) return 1;
      if (bi === -1) return -1;
      return ai - bi;
    });
  }, [ranked, explanation]);

  const visible = ordered.filter((item) => {
    if (closer && item.person.walkMins > 12) return false;
    if (weekend && !item.person.weekend) return false;
    return true;
  });

  const crewMembers = (explanation?.crew?.members ?? [])
    .map((member) => {
      const person = neighbourById(member.id);
      return person ? { person, part: member.part, facet: member.part } : null;
    })
    .filter((member): member is NonNullable<typeof member> => member !== null);

  const crew =
    crewMembers.length >= 2
      ? {
          title: explanation?.crew?.title || localCrew?.title || "A small crew",
          why: explanation?.crew?.why || localCrew?.why || "",
          members: crewMembers,
        }
      : localCrew;

  return (
    <AppShell>
      <SearchComposer key={q} initial={q} ask={false} />
      {!q ? (
        <div className="mt-10">
          <h1 className="font-display text-4xl">Matches</h1>
        </div>
      ) : (
        <>
          {/* The query is already in the search box above; a heading that repeats
              the same sentence just reads like the page failed to load. */}
          <h1 className="mt-6 max-w-3xl text-4xl md:text-5xl">
            {visible.length === 0
              ? "No one fits yet"
              : `${visible.length} ${visible.length === 1 ? "neighbour" : "neighbours"} could help`}
          </h1>

          <div className="mt-5 flex flex-wrap gap-2">
            <FilterChip pressed={closer} onClick={() => setCloser((value) => !value)}>
              Closer than 12 min
            </FilterChip>
            <FilterChip pressed={weekend} onClick={() => setWeekend((value) => !value)}>
              Free this weekend
            </FilterChip>
            {explanation?.refinements.map((refinement) => (
              <button
                key={refinement}
                type="button"
                className="chip press"
                onClick={() => openMatch(refinement, navigate, false)}
              >
                {refinement}
              </button>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            {status === "loading" ? (
              <p className="text-sm text-text">Relay is writing the reasons…</p>
            ) : explanation ? null : (
              <Button tone="quiet" onClick={() => void askRelay(q)}>
                Ask Relay to explain
              </Button>
            )}
            {status === "error" && error ? <p className="text-sm text-muted">{error}</p> : null}
          </div>

          {visible.length === 0 ? (
            <p className="mt-8 font-bold">No one fits that filter. Clear it to see the wider list.</p>
          ) : (
            <ul className="mt-6 grid gap-3">
              {visible.map((item) => (
                <li key={item.person.id} className="slab flex flex-wrap items-center gap-3 p-3 md:flex-nowrap">
                  <Link
                    to="/person/$personId"
                    params={{ personId: item.person.id }}
                    search={{ q }}
                    className="flex min-w-0 flex-1 basis-full items-center gap-3 md:basis-auto"
                  >
                    <Monogram name={item.person.name} id={item.person.id} />
                    <span className="min-w-0">
                      <PersonName name={item.person.name} className="block font-display text-2xl" shimmerClassName="h-7 w-44" />
                      <span className="block text-sm font-bold">
                        {item.person.role} · {item.person.walkMins} min
                      </span>
                      <span className="mt-1 block line-clamp-2 text-sm">{item.why}</span>
                    </span>
                  </Link>
                  <div className="flex w-full shrink-0 gap-2 md:w-auto md:flex-col">
                    <CallButton personId={item.person.id} />
                    <ChatButton personId={item.person.id} />
                  </div>
                </li>
              ))}
            </ul>
          )}

          <section className="mt-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-3xl">Real places nearby</h2>
              <span className="border-thick rounded-full bg-sky px-3 py-1 text-xs font-bold uppercase shadow-hard-sm">
                OpenStreetMap
              </span>
            </div>
            <p className="mt-1 text-sm text-muted">
              {place
                ? `Actual shops around ${place.label} that answer the words you used.`
                : "Share your location to see real shops around you that answer the words you used."}
            </p>
            {!place ? <LocationChip className="mt-3" /> : null}
            {placesState === "loading" ? <p className="mt-4 text-sm font-bold">Looking around the map…</p> : null}
            {placesState === "error" ? (
              <p className="mt-4 text-sm font-bold">The map service is out of reach right now.</p>
            ) : null}
            {placesState === "ready" && places && places.length === 0 ? (
              <p className="mt-4 text-sm font-bold">Nothing listed for that around here yet.</p>
            ) : null}
            {places && places.length > 0 ? (
              <ul className="mt-4 grid gap-3 md:grid-cols-2">
                {places.map((place) => (
                  <li key={place.id} className="slab flex items-center justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase text-text">{place.kind}</p>
                      <p className="mt-1 truncate font-display text-xl">{place.name}</p>
                      <p className="text-sm font-bold">
                        {place.area} · {place.walkMins} min walk
                      </p>
                    </div>
                    <a
                      href={place.osmUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={buttonClass({ tone: "line" })}
                    >
                      Map
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>

          {crew && crew.members.length >= 2 ? (
            <section className="mt-10 slab bg-moss p-5 md:p-7">
              <p className="text-xs font-bold uppercase">A crew, not a single contact</p>
              <h2 className="mt-2 text-4xl">{crew.title}</h2>
              <p className="mt-3 max-w-2xl text-sm font-medium">{crew.why}</p>
              <ul className="mt-5 grid gap-3 md:grid-cols-3">
                {crew.members.map((member) => (
                  <li key={member.person.id}>
                    <Link
                      to="/person/$personId"
                      params={{ personId: member.person.id }}
                      search={{ q }}
                      className="press block border-thick bg-card px-4 py-4 shadow-hard"
                    >
                      <p className="text-xs font-bold uppercase">{member.facet}</p>
                      <p className="mt-1 font-display text-2xl">
                        <PersonName name={member.person.name} shimmerClassName="h-6 w-40" />
                      </p>
                      <p className="text-sm font-bold">
                        {member.person.walkMins} min · {member.person.area}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link to="/crew" search={{ q }} className="mt-5 inline-flex min-h-11 items-center text-sm font-bold underline">
                Open the crew
              </Link>
            </section>
          ) : null}
        </>
      )}
    </AppShell>
  );
}

function FilterChip({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={
        pressed
          ? "chip chip-on press"
          : "chip press"
      }
    >
      {children}
    </button>
  );
}
