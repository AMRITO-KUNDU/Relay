import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { buttonClass, Button } from "@/components/ui/button";
import { Monogram } from "@/components/monogram";
import { AppShell } from "@/components/app-shell";
import { neighbourById } from "@/lib/people";
import { useRelay } from "@/lib/store";
import type { ConnectionState } from "@/lib/types";

export const Route = createFileRoute("/connections")({ component: ConnectionsPage });

const TABS: { id: ConnectionState; label: string }[] = [
  { id: "incoming", label: "Incoming" },
  { id: "outgoing", label: "Sent" },
  { id: "connected", label: "Connected" },
];

function ConnectionsPage() {
  const connections = useRelay((state) => state.connections);
  const notes = useRelay((state) => state.notes);
  const acceptConnection = useRelay((state) => state.acceptConnection);
  const declineConnection = useRelay((state) => state.declineConnection);
  const [tab, setTab] = useState<ConnectionState>("incoming");

  const ids = Object.entries(connections)
    .filter(([, status]) => status === tab)
    .map(([id]) => id);

  return (
    <AppShell>
      <h1 className="text-5xl md:text-6xl">Connections</h1>
      <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Connection lists">
        {TABS.map((item) => {
          const selected = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              className={selected ? "chip chip-on press" : "chip press"}
              onClick={() => setTab(item.id)}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {ids.length === 0 ? (
        <p className="mt-10 font-medium">
          {tab === "incoming"
            ? "No requests waiting."
            : tab === "outgoing"
              ? "You have not sent a request from this list."
              : "No one connected."}
        </p>
      ) : (
        <ul className="mt-6 grid gap-3">
          {ids.map((id) => {
            const person = neighbourById(id);
            if (!person) return null;
            return (
              <li key={id} className="slab p-5">
                <div className="flex items-start gap-4">
                  <Monogram name={person.name} id={person.id} />
                  <div className="min-w-0 flex-1">
                    <Link
                      to="/person/$personId"
                      params={{ personId: person.id }}
                      search={{ q: "" }}
                      className="font-display text-3xl"
                    >
                      {person.name}
                    </Link>
                    <p className="text-sm font-bold">
                      {person.role} · {person.area}
                    </p>
                    {notes[id] ? <p className="mt-3 text-sm font-medium">“{notes[id]}”</p> : null}
                    <div className="mt-4 flex flex-wrap gap-2">
                      {tab === "incoming" ? (
                        <>
                          <Button onClick={() => acceptConnection(id)}>Accept</Button>
                          <Button tone="line" onClick={() => declineConnection(id)}>
                            Decline
                          </Button>
                        </>
                      ) : null}
                      {tab === "outgoing" ? (
                        <>
                          <Button tone="quiet" onClick={() => acceptConnection(id)}>
                            Preview acceptance
                          </Button>
                          <Button tone="ghost" onClick={() => declineConnection(id)}>
                            Withdraw
                          </Button>
                        </>
                      ) : null}
                      {tab === "connected" ? (
                        <Link to="/messages/$personId" params={{ personId: id }} className={buttonClass()}>
                          Message
                        </Link>
                      ) : null}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </AppShell>
  );
}
