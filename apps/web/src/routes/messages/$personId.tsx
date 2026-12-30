import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CallButton } from "@/components/contact-buttons";
import { ChatFrame } from "@/components/chat-frame";
import { Monogram } from "@/components/monogram";
import { AppShell } from "@/components/app-shell";
import { neighbourById } from "@/lib/people";
import { useRelay } from "@/lib/store";
import { PersonName } from "@/components/person-name";

export const Route = createFileRoute("/messages/$personId")({ component: ThreadPage });

function timeLabel(at: number, label?: string): string {
  if (label) return label;
  const minutes = Math.round((Date.now() - at) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.round(hours / 24)}d`;
}

function ThreadPage() {
  const { personId } = Route.useParams();
  const person = neighbourById(personId);
  const messages = useRelay((state) => state.threads[personId] ?? []);
  const hydrated = useRelay((state) => state.hydrated);
  const sendMessage = useRelay((state) => state.sendMessage);
  const typing = useRelay((state) => state.typing[personId] ?? false);
  const [draft, setDraft] = useState("");
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = scroller.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages.length]);

  if (!person) {
    return (
      <AppShell>
        <h1 className="font-display text-4xl">Thread missing</h1>
        <Link to="/messages" className="mt-4 inline-flex min-h-11 items-center font-bold underline">
          All messages
        </Link>
      </AppShell>
    );
  }

  return (
    <ChatFrame activeId={person.id}>
      <div className="flex shrink-0 items-center gap-3 border-b-thick bg-card px-3 py-3">
        <Link to="/messages" aria-label="All messages" className="inline-flex size-11 items-center justify-center rounded-[14px] border-thick bg-paper shadow-hard-sm md:hidden">
          <ArrowLeft className="size-5" />
        </Link>
        <Monogram name={person.name} id={person.id} size="sm" />
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-xl md:text-2xl">
            <PersonName name={person.name} shimmerClassName="h-6 w-40" />
          </h1>
          <p className="truncate text-xs font-bold">{person.role}</p>
        </div>
        <CallButton personId={person.id} compact />
      </div>
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
        <ul className="flex min-h-full flex-col justify-end gap-2" aria-live="polite">
          {messages.length === 0 ? <li className="text-sm font-bold">Say hello.</li> : null}
          {messages.map((message) => (
            <li
              key={message.id}
              className={
                message.from === "me"
                  ? "ml-auto max-w-[80%] rounded-[18px] border-thick bg-forest px-3 py-2 text-paper shadow-hard"
                  : "mr-auto max-w-[80%] rounded-[18px] border-thick bg-card px-3 py-2 shadow-hard"
              }
            >
              <p className="text-sm leading-relaxed">{message.text}</p>
              <p className={message.from === "me" ? "mt-1 text-right text-[10px] font-bold text-paper" : "mt-1 text-right text-[10px] font-bold"}>
                {hydrated || message.label ? timeLabel(message.at, message.label) : ""}
              </p>
            </li>
          ))}
          {typing ? (
            <li className="mr-auto max-w-[80%] rounded-[18px] border-thick bg-card px-3 py-2 shadow-hard">
              <p className="text-sm font-bold">{person.name.split(" ")[0]} is typing…</p>
            </li>
          ) : null}
        </ul>
      </div>
      <form
        className="flex shrink-0 items-end gap-2 border-t-thick bg-paper px-3 py-3"
        onSubmit={(event) => {
          event.preventDefault();
          sendMessage(person.id, draft);
          setDraft("");
        }}
      >
        <label htmlFor="message" className="sr-only">
          Message
        </label>
        <textarea
          id="message"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          rows={1}
          maxLength={500}
          placeholder="Message"
          className="field min-h-11 flex-1 resize-none"
        />
        <Button type="submit" disabled={!draft.trim()}>
          Send
        </Button>
      </form>
    </ChatFrame>
  );
}
