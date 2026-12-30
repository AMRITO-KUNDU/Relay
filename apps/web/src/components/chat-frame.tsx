import { useState } from "react";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Plus, Search } from "lucide-react";
import { Monogram } from "@/components/monogram";
import { AppShell } from "@/components/app-shell";
import { cn } from "@/lib/utils";
import { neighbourById } from "@/lib/people";
import { useRelay } from "@/lib/store";
import { PersonName } from "@/components/person-name";

function timeLabel(at: number, label?: string): string {
  if (label) return label;
  const minutes = Math.round((Date.now() - at) / 60000);
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.round(hours / 24)}d`;
}

const FILTERS = [
  { id: "all", label: "All" },
  { id: "unread", label: "Unread" },
] as const;

export function ChatFrame({ activeId, children }: { activeId?: string; children?: ReactNode }) {
  const connections = useRelay((state) => state.connections);
  const threads = useRelay((state) => state.threads);
  const hydrated = useRelay((state) => state.hydrated);
  const typing = useRelay((state) => state.typing);
  const notes = useRelay((state) => state.notes);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");

  const rows = Object.entries(connections)
    .filter(([, status]) => status === "connected")
    .map(([id]) => {
      const person = neighbourById(id);
      const messages = threads[id] ?? [];
      const last = messages.at(-1);
      // messages from them after your last reply
      let unread = 0;
      for (let i = messages.length - 1; i >= 0; i -= 1) {
        if (messages[i]?.from === "them") unread += 1;
        else break;
      }
      return { id, person, last, unread };
    })
    .filter((row) => row.person !== undefined)
    .sort((a, b) => (b.last?.at ?? 0) - (a.last?.at ?? 0));

  // requests that have not become a chat yet — they sit at the top of the list
  const requests = Object.entries(connections)
    .filter(([, status]) => status === "incoming" || status === "outgoing")
    .map(([id, status]) => ({ id, status, person: neighbourById(id), note: notes[id] ?? "" }))
    .filter((row) => row.person !== undefined);

  const needle = query.trim().toLowerCase();
  const visibleRequests = requests.filter((row) => {
    if (filter !== "all") return false;
    if (!needle) return true;
    const person = row.person!;
    return person.name.toLowerCase().includes(needle) || row.note.toLowerCase().includes(needle);
  });

  const visible = rows.filter((row) => {
    if (filter === "unread" && row.unread === 0) return false;
    if (!needle) return true;
    const person = row.person!;
    return (
      person.name.toLowerCase().includes(needle) ||
      person.role.toLowerCase().includes(needle) ||
      (row.last?.text ?? "").toLowerCase().includes(needle)
    );
  });

  return (
    <AppShell fill>
      <div className="flex h-full min-h-0 md:gap-4 md:px-6 md:py-5">
        <aside
          className={cn(
            "h-full w-full flex-col bg-paper md:w-96 md:shrink-0",
            activeId ? "hidden md:flex" : "flex",
          )}
        >
          <div className="flex items-center justify-between gap-3 px-4 pt-4 pb-3 md:px-0 md:pt-0">
            <h1 className="text-5xl md:text-6xl">Chats</h1>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={() => setSearchOpen((open) => !open)}
                aria-label="Search chats"
                aria-pressed={searchOpen}
                className={cn(
                  "press inline-flex size-12 items-center justify-center rounded-[14px] border-thick shadow-hard",
                  searchOpen ? "bg-sky" : "bg-card",
                )}
              >
                <Search className="size-5" aria-hidden="true" />
              </button>
              <Link
                to="/discover"
                aria-label="Find someone to talk to"
                title="Find someone to talk to"
                className="press inline-flex size-12 items-center justify-center rounded-[14px] border-thick bg-moss shadow-hard"
              >
                <Plus className="size-5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {searchOpen ? (
            <div className="px-4 pb-3 md:px-0">
              <label htmlFor="chat-search" className="sr-only">
                Search chats
              </label>
              <input
                id="chat-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search chats"
                autoComplete="off"
                className="field"
              />
            </div>
          ) : null}

          <div className="flex flex-wrap gap-2 px-4 pb-3 md:px-0">
            {FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={filter === item.id}
                className={filter === item.id ? "chip chip-on press" : "chip press"}
                onClick={() => setFilter(item.id)}
              >
                {item.label}
                {item.id === "unread" && rows.some((row) => row.unread > 0)
                  ? ` ${rows.filter((row) => row.unread > 0).length}`
                  : ""}
              </button>
            ))}
          </div>

          <ul className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] content-start gap-3 overflow-y-auto px-4 pb-4 md:px-0 md:pr-1">
            {visibleRequests.map((row) => {
              const person = row.person!;
              return (
                <li key={row.id} className="min-w-0">
                  <Link
                    to="/person/$personId"
                    params={{ personId: row.id }}
                    className="press flex min-h-20 items-center gap-3 rounded-[22px] border-thick bg-card p-3 shadow-hard"
                  >
                    <Monogram name={person.name} id={person.id} />
                    <span className="min-w-0 flex-1">
                      <PersonName name={person.name} className="block truncate text-lg font-bold" shimmerClassName="h-6 w-36" />
                      <span className="block truncate text-sm">
                        {row.note || (row.status === "incoming" ? "wants to connect" : "waiting for a reply")}
                      </span>
                    </span>
                    <span className="shrink-0 rounded-full border-thick bg-moss px-2 py-0.5 text-xs font-bold uppercase">
                      {row.status === "incoming" ? "Request" : "Sent"}
                    </span>
                  </Link>
                </li>
              );
            })}
            {visible.length === 0 ? (
              <li className="slab p-5 text-sm font-bold">
                {rows.length === 0 && requests.length === 0
                  ? "No chats yet. Connect with someone and the conversation opens here."
                  : filter === "unread"
                    ? "Nothing unread — you are all caught up."
                    : "No chats match that search."}
              </li>
            ) : null}
            {visible.map((row) => {
              const person = row.person!;
              const active = row.id === activeId;
              return (
                <li key={row.id} className="min-w-0">
                  <Link
                    to="/messages/$personId"
                    params={{ personId: row.id }}
                    className={cn(
                      "press flex min-h-20 items-center gap-3 rounded-[22px] border-thick p-3 shadow-hard",
                      active ? "bg-moss" : "bg-card",
                    )}
                  >
                    <Monogram name={person.name} id={person.id} />
                    <span className="min-w-0 flex-1">
                      <PersonName name={person.name} className="block truncate text-lg font-bold" shimmerClassName="h-6 w-36" />
                      <span className="block truncate text-sm">
                        {typing[row.id]
                          ? "typing…"
                          : row.last
                            ? `${row.last.from === "me" ? "You: " : ""}${row.last.text}`
                            : `${person.role} · ${person.area}`}
                      </span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-1.5 self-start pt-1">
                      <span className="rounded-full border-thick bg-sky px-2 py-0.5 text-xs font-bold uppercase shadow-hard-sm">
                        Connected
                      </span>
                      {row.last && (hydrated || row.last.label) ? (
                        <span className="text-xs font-bold">{timeLabel(row.last.at, row.last.label)}</span>
                      ) : null}
                      {row.unread > 0 ? (
                        <span className="inline-flex min-w-7 items-center justify-center rounded-[8px] border-thick bg-moss px-1.5 py-0.5 text-xs font-bold tabular-nums shadow-hard-sm">
                          {row.unread}
                        </span>
                      ) : null}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </aside>

        <section
          className={cn(
            "min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-card md:rounded-[22px] md:border-thick md:shadow-hard",
            activeId ? "flex" : "hidden md:flex",
          )}
        >
          {children ?? (
            <div className="grid h-full place-items-center px-6 text-center">
              <div>
                <p className="font-display text-3xl">Pick a conversation</p>
                <p className="mt-2 text-sm font-medium">Your chats live on this device.</p>
              </div>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
