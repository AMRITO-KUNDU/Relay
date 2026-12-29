import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useRelay } from "@/lib/store";

export function ConnectionActions({ personId }: { personId: string }) {
  const navigate = useNavigate();
  const status = useRelay((state) => state.connections[personId]);
  const note = useRelay((state) => state.notes[personId]);
  const requestConnection = useRelay((state) => state.requestConnection);
  const acceptConnection = useRelay((state) => state.acceptConnection);
  const declineConnection = useRelay((state) => state.declineConnection);
  const [draft, setDraft] = useState("");

  if (status === "connected") {
    return (
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => navigate({ to: "/messages/$personId", params: { personId: personId } })}>
          Message
        </Button>
      </div>
    );
  }

  if (status === "incoming") {
    return (
      <div className="space-y-3">
        {note ? <p className="text-sm leading-relaxed text-text">{note}</p> : null}
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => acceptConnection(personId)}>Accept</Button>
          <Button tone="line" onClick={() => declineConnection(personId)}>
            Decline
          </Button>
        </div>
      </div>
    );
  }

  if (status === "outgoing") {
    return (
      <div className="space-y-3">
        <p className="text-sm text-muted">Request sent</p>
        {note ? <p className="text-sm leading-relaxed text-text">“{note}”</p> : null}
        <div className="flex flex-wrap gap-2">
          <Button
            tone="quiet"
            onClick={() => {
              acceptConnection(personId);
              navigate({ to: "/messages/$personId", params: { personId: personId } });
            }}
          >
            Preview acceptance
          </Button>
          <Button tone="ghost" onClick={() => declineConnection(personId)}>
            Withdraw
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        requestConnection(personId, draft);
      }}
    >
      <label htmlFor={`note-${personId}`} className="text-sm text-muted">
        Add a note, if you want
      </label>
      <textarea
        id={`note-${personId}`}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        rows={3}
        maxLength={280}
        placeholder="A sentence about the shirt, the dinner, the laptop."
        className="field w-full resize-none"
      />
      <Button type="submit">Request connection</Button>
    </form>
  );
}
