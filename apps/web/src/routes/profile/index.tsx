import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { Monogram } from "@/components/monogram";
import { LocationChip } from "@/components/location-chip";
import { AppShell } from "@/components/app-shell";
import { POST_KIND_LABEL } from "@/lib/community";
import { neighbourById } from "@/lib/people";
import { useRelay } from "@/lib/store";
import { PersonName } from "@/components/person-name";

export const Route = createFileRoute("/profile/")({ component: YouPage });

function YouPage() {
  const me = useRelay((state) => state.me);
  const posts = useRelay((state) => state.posts);
  const connections = useRelay((state) => state.connections);
  const requestCompose = useRelay((state) => state.requestCompose);
  const professional = me.accountKind === "professional";

  const connected = Object.entries(connections)
    .filter(([, status]) => status === "connected")
    .map(([id]) => neighbourById(id))
    .filter((person) => person !== undefined);
  const incoming = Object.values(connections).filter((status) => status === "incoming").length;
  const outgoing = Object.values(connections).filter((status) => status === "outgoing").length;
  const hasChips = professional
    ? (me.showOffers && me.services.length > 0) || me.resources.length > 0 || Boolean(me.hours)
    : (me.showSkills && me.skills.length > 0) || me.interests.length > 0;

  return (
    <AppShell>
      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:items-start">
        <div className="grid gap-6">
          <section className="slab overflow-hidden">
            <div className="flex flex-wrap items-center gap-4 border-b-thick bg-moss px-5 py-5">
              <Monogram name={me.name || "You"} id="me" size="lg" />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase">
                  <span>{professional ? "Professional" : "Personal"}</span>
                  <span className="rounded-full border-thick bg-card px-2 py-0.5">On this device</span>
                </p>
                <h1 className="text-3xl break-words md:text-5xl">{me.name || "Anonymous neighbour"}</h1>
                <p className="text-sm font-bold">{professional ? me.practice || me.area || "No area yet" : me.area || "No area yet"}</p>
              </div>
            </div>
            <div className="p-5">
              {me.bio ? (
                <p className="text-sm leading-relaxed">{me.bio}</p>
              ) : (
                <p className="text-sm font-medium text-muted">No bio yet — Edit profile to write one.</p>
              )}
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <LocationChip />
                <Link
                  to="/profile/edit"
                  className="press inline-flex min-h-11 items-center rounded-[12px] border-thick bg-card px-5 text-sm font-bold shadow-hard"
                >
                  Edit profile
                </Link>
                <Link
                  to="/community"
                  onClick={() => requestCompose()}
                  className="press inline-flex min-h-11 items-center rounded-[12px] border-thick bg-moss px-5 text-sm font-bold shadow-hard"
                >
                  Create content
                </Link>
              </div>
            </div>
          </section>

          <ul className="grid grid-cols-3 gap-3">
            <StatCard label="Connected" value={connected.length} tone="bg-moss" />
            <StatCard label="Requests" value={incoming + outgoing} tone="bg-sky" />
            <StatCard label="Posts" value={posts.length} tone="bg-forest text-paper" />
          </ul>

          {hasChips ? (
          <section className="slab p-5">
            {professional ? (
              <div className="grid gap-5">
                {me.showOffers ? <ChipRow title="Offers" items={me.services} /> : null}
                <ChipRow title="On hand" items={me.resources} />
                {me.hours ? (
                  <p className="text-sm font-bold">
                    Hours: <span className="font-medium">{me.hours}</span>
                  </p>
                ) : null}
              </div>
            ) : (
              <div className="grid gap-5">
                {me.showSkills ? <ChipRow title="Skills" items={me.skills} /> : null}
                <ChipRow title="Interests" items={me.interests} />
              </div>
            )}
          </section>
          ) : null}

          <section>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-3xl">Your posts</h2>
              <span className="border-thick rounded-full bg-moss px-3 py-1 text-xs font-bold uppercase shadow-hard-sm">
                {posts.length}
              </span>
            </div>
            {posts.length === 0 ? (
              <p className="slab mt-3 p-5 text-sm font-bold">
                Nothing on the board yet. Tap the + button to put a request, an offer or an activity in front of the
                neighbourhood.
              </p>
            ) : (
              <ul className="mt-3 grid gap-3">
                {posts.map((post) => (
                  <li key={post.id} className="slab p-5">
                    <p className="text-xs font-bold uppercase text-text">{POST_KIND_LABEL[post.kind]}</p>
                    <h3 className="mt-2 text-2xl">{post.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed">{post.body}</p>
                    <p className="mt-3 text-sm text-muted">
                      {post.area} · {post.when}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="grid gap-6">
          <section className="slab p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-2xl">Connections</h2>
              {incoming > 0 ? (
                <span className="border-thick rounded-full bg-hot px-3 py-1 text-xs font-bold uppercase shadow-hard-sm">
                  {incoming} waiting
                </span>
              ) : null}
            </div>
            {connected.length === 0 ? (
              <p className="mt-3 text-sm font-bold">Nobody yet. Find someone on Discover.</p>
            ) : (
              <ul className="mt-4 grid gap-2">
                {connected.map((person) => (
                  <li key={person.id}>
                    <Link
                      to="/messages/$personId"
                      params={{ personId: person.id }}
                      className="press flex items-center gap-3 rounded-[16px] border-thick bg-paper px-3 py-2"
                    >
                      <Monogram name={person.name} id={person.id} size="sm" />
                      <span className="min-w-0 flex-1">
                        <PersonName name={person.name} className="block truncate text-sm font-bold" />
                        <span className="block truncate text-xs">{person.role}</span>
                      </span>
                      <span className="text-xs font-bold uppercase">Message</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <Link to="/community" className="mt-4 inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-4">
              Requests and the board live in Local
            </Link>
          </section>

          <section className="slab p-5">
            <h2 className="text-2xl">Who can find you</h2>
            <dl className="mt-4 grid gap-3 text-sm font-bold">
              <SwitchRow label="Visible in search" on={me.visibleInSearch} />
              {professional ? (
                <>
                  <SwitchRow label="Accepting clients" on={me.acceptingClients} />
                  <SwitchRow label="Show offers" on={me.showOffers} />
                </>
              ) : (
                <>
                  <SwitchRow label="Open to requests" on={me.openToRequests} />
                  <SwitchRow label="Show skills" on={me.showSkills} />
                </>
              )}
            </dl>
            <Link to="/profile/edit" className="mt-4 inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-4">
              Change these in Edit profile
            </Link>
          </section>
        </div>
      </div>

      <Link
        to="/community"
        onClick={() => requestCompose()}
        aria-label="Create content"
        title="Create content"
        className="press fixed right-5 bottom-24 z-30 inline-flex size-14 items-center justify-center rounded-full border-thick bg-moss text-text shadow-hard md:right-8 md:bottom-8"
      >
        <Plus className="size-7" strokeWidth={3} aria-hidden="true" />
      </Link>
    </AppShell>
  );
}

function StatCard({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <li className="slab overflow-hidden">
      <p className={`border-b-thick px-4 py-2 text-xs font-bold uppercase ${tone}`}>{label}</p>
      <p className="px-4 py-4 font-display text-5xl leading-none tabular-nums">{value}</p>
    </li>
  );
}

function SwitchRow({ label, on }: { label: string; on: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt>{label}</dt>
      <dd
        className={
          on
            ? "border-thick rounded-full bg-moss px-3 py-0.5 text-xs font-bold uppercase shadow-hard-sm"
            : "border-thick rounded-full bg-paper px-3 py-0.5 text-xs font-bold uppercase"
        }
      >
        {on ? "On" : "Off"}
      </dd>
    </div>
  );
}

function ChipRow({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <h2 className="text-2xl">{title}</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item} className="tag">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
