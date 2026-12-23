import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Monogram } from "@/components/monogram";
import { AppShell } from "@/components/app-shell";
import { cn } from "@/lib/utils";
import { neighbourById } from "@/lib/people";
import { useRelay } from "@/lib/store";

function timeLabel(at: number, label?: string): string {
  if (label) return label;
  const minutes = Math.round((Date.now() - at) / 60000);
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.round(hours / 24)}d`;
}

export function ChatFrame({ activeId, children }: { activeId?: string; children?: ReactNode }) {
  const connections = useRelay((state) => state.connections);
  const threads = useRelay((state) => state.threads);
  const hydrated = useRelay((state) => state.hydrated);
  const ids = Object.entries(connections)
    .filter(([, status]) => status === "connected")
    .map(([id]) => id)
    .sort((a, b) => (threads[b]?.at(-1)?.at ?? 0) - (threads[a]?.at(-1)?.at ?? 0));

  return (
    <AppShell fill>
      <div className="flex h-full min-h-0">
        <aside className={cn("h-full w-full flex-col border-ink bg-card md:w-80 md:shrink-0 md:border-r-[3px]", activeId ? "hidden md:flex" : "flex")}>
          <h1 className="border-b-thick px-4 py-4 text-3xl">Messages</h1>
          <ul className="min-h-0 flex-1 overflow-y-auto">
            {ids.length === 0 ? <li className="px-4 py-6 text-sm font-bold">No messages</li> : null}
            {ids.map((id) => {
              const person = neighbourById(id);
              if (!person) return null;
              const last = threads[id]?.at(-1);
              const active = id === activeId;
              return (
                <li key={id} className="border-b-thick">
                  <Link
                    to="/messages/$personId"
                    params={{ personId: id }}
                    className={cn("flex min-h-16 items-center gap-3 px-3 py-3", active ? "bg-moss" : "bg-card")}
                  >
                    <Monogram name={person.name} id={person.id} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold">{person.name}</span>
                      <span className="block truncate text-sm">{last ? last.text : person.area}</span>
                    </span>
                    {last && (hydrated || last.label) ? <span className="text-xs font-bold">{timeLabel(last.at, last.label)}</span> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </aside>
        <section className={cn("min-h-0 min-w-0 flex-1 flex-col bg-paper", activeId ? "flex" : "hidden md:flex")}>
          {children ?? (
            <div className="grid h-full place-items-center px-6 text-center">
              <p className="font-display text-3xl">Pick a conversation</p>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
