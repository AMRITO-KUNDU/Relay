import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Phone, PhoneOff } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { Monogram } from "@/components/monogram";
import { neighbourById } from "@/lib/people";
import { useRelay } from "@/lib/store";
import { PersonName } from "@/components/person-name";

export function CallButton({ personId, compact = false }: { personId: string; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-label={compact ? "Call" : undefined}
        className={buttonClass({ tone: "line" }) + (compact ? " px-3 sm:px-5" : "")}
        onClick={() => setOpen(true)}
      >
        <Phone className="size-4" aria-hidden="true" />
        <span className={compact ? "hidden sm:inline" : undefined}>Call</span>
      </button>
      {open ? <CallOverlay personId={personId} onClose={() => setOpen(false)} /> : null}
    </>
  );
}

export function ChatButton({ personId }: { personId: string }) {
  const navigate = useNavigate();
  const startChat = useRelay((state) => state.startChat);
  return (
    <button
      type="button"
      className={buttonClass()}
      onClick={() => {
        startChat(personId);
        void navigate({ to: "/messages/$personId", params: { personId: personId } });
      }}
    >
      Chat
    </button>
  );
}

export function CallOverlay({ personId, onClose }: { personId: string; onClose: () => void }) {
  const person = neighbourById(personId);
  const [phase, setPhase] = useState<"ringing" | "live">("ringing");
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setPhase("live"), 1100);
    return () => window.clearTimeout(timer);
  }, []);

  if (!person) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 p-4" role="dialog" aria-modal="true" aria-label={`Call ${person.name}`}>
      <div className="slab w-full max-w-sm bg-paper p-6 text-center shadow-[8px_8px_0_var(--color-ink)]">
        <p className="text-xs font-bold uppercase">Relay call</p>
        <div className="mt-5 flex justify-center">
          <Monogram name={person.name} id={person.id} size="lg" />
        </div>
        <h2 className="mt-4 text-4xl">
          <PersonName name={person.name} shimmerClassName="h-8 w-48" />
        </h2>
        <p className="mt-2 text-sm font-bold">{phase === "ringing" ? "Ringing…" : muted ? "Muted" : "Connected"}</p>
        <div className="mt-6 flex justify-center gap-2">
          <button type="button" className={buttonClass({ tone: muted ? "quiet" : "line" })} onClick={() => setMuted((value) => !value)}>
            {muted ? "Unmute" : "Mute"}
          </button>
          <button type="button" className={buttonClass()} onClick={onClose}>
            <PhoneOff className="size-4" aria-hidden="true" />
            End
          </button>
        </div>
      </div>
    </div>
  );
}
