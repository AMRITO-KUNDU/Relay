import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button, buttonClass } from "@/components/ui/button";
import { Monogram } from "@/components/monogram";
import { neighbourById } from "@/lib/people";
import { useRelay } from "@/lib/store";
import type { ConnectionState } from "@/lib/types";
import { PersonName } from "@/components/person-name";

const TABS: { id: ConnectionState; label: string }[] = [
  { id: "incoming", label: "Incoming" },
  { id: "outgoing", label: "Sent" },
  { id: "connected", label: "Connected" },
];

const EMPTY: Record<ConnectionState, string> = {
  incoming: "No requests waiting.",
  outgoing: "You have not sent a request from this list.",
  connected: "No one connected yet.",
};

/**
 * The three connection lists that used to live on their own /connections
 * screen. It is now one panel inside Local, so a request and the board that
 * prompted it are in the same place.
 */
export function ConnectionList() {
  const connections = useRelay((state) => state.connections);
  const notes = useRelay((state) => state.notes);
  const acceptConnection = useRelay((state) => state.acceptConnection);
  const declineConnection = useRelay((state) => state.declineConnection);
  const [tab, setTab] = useState<ConnectionState>("incoming");

  const ids = Object.entries(connections)
    .filter(([, status]) => status === tab)
    .map(([id]) => id);

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Connection lists">
        {TABS.map((item) => {
          const selected = tab === item.id;
          const count = Object.values(connections).filter((status) => status === item.id).length;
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
              {count > 0 ? <span className="ml-2 tabular-nums opacity-70">{count}</span> : null}
            </button>
          );
        })}
      </div>

      {ids.length === 0 ? (
        <p className="slab mt-6 p-5 text-sm font-bold">{EMPTY[tab]}</p>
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
                      <PersonName name={person.name} shimmerClassName="h-7 w-44" />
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
    </div>
  );
}
