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
      <div className="flex h-full min-h-0 md:gap-4 md:px-6 md:py-5">
        <aside
          className={cn(
            "h-full w-full flex-col bg-paper md:w-96 md:shrink-0",
            activeId ? "hidden md:flex" : "flex",
          )}
        >
          <div className="flex items-center justify-between gap-3 px-4 pt-4 pb-4 md:px-0 md:pt-0">
            <h1 className="text-3xl">Messages</h1>
            <span className="border-thick rounded-full bg-moss px-3 py-1 text-xs font-bold uppercase shadow-hard-sm">
              {ids.length} {ids.length === 1 ? "thread" : "threads"}
            </span>
          </div>

          <ul className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] content-start gap-3 overflow-y-auto px-4 pb-4 md:px-0 md:pr-1">
            {ids.length === 0 ? (
              <li className="slab p-5 text-sm font-bold">
                No threads yet. Connect with someone and the conversation opens here.
              </li>
            ) : null}
            {ids.map((id) => {
              const person = neighbourById(id);
              if (!person) return null;
              const last = threads[id]?.at(-1);
              const active = id === activeId;
              return (
                <li key={id} className="min-w-0">
                  <Link
                    to="/messages/$personId"
                    params={{ personId: id }}
                    className={cn(
                      "press flex min-h-16 items-center gap-3 rounded-[22px] border-thick p-3 shadow-hard",
                      active ? "bg-moss" : "bg-card",
                    )}
                  >
                    <Monogram name={person.name} id={person.id} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold">{person.name}</span>
                      <span className="block truncate text-sm">{last ? last.text : person.area}</span>
                    </span>
                    {last && (hydrated || last.label) ? (
                      <span className="shrink-0 text-xs font-bold">{timeLabel(last.at, last.label)}</span>
                    ) : null}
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
                <p className="mt-2 text-sm font-medium">Your threads live on this device.</p>
              </div>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
