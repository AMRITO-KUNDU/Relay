import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppShell } from "@/components/app-shell";
import { ConnectionList } from "@/components/connection-list";
import { COMMUNITY, POST_KIND_LABEL } from "@/lib/community";
import { neighbourById } from "@/lib/people";
import { useRelay } from "@/lib/store";
import type { PostKind } from "@/lib/types";

export const Route = createFileRoute("/community")({ component: CommunityPage });

const FILTERS: { id: "all" | PostKind; label: string }[] = [
  { id: "all", label: "All" },
  { id: "request", label: "Requests" },
  { id: "offer", label: "Offers" },
  { id: "activity", label: "Activities" },
  { id: "collab", label: "Collaboration" },
];

const KIND_TONE: Record<PostKind, string> = {
  request: "bg-sky",
  offer: "bg-moss",
  activity: "bg-forest text-paper",
  collab: "bg-card",
};

function CommunityPage() {
  const me = useRelay((state) => state.me);
  const mine = useRelay((state) => state.posts);
  const addPost = useRelay((state) => state.addPost);
  const pendingCompose = useRelay((state) => state.pendingCompose);
  const takeCompose = useRelay((state) => state.takeCompose);
  const connections = useRelay((state) => state.connections);
  const incoming = Object.values(connections).filter((status) => status === "incoming").length;
  const [requestsOpen, setRequestsOpen] = useState(false);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<PostKind>("request");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  const allPosts = [...mine, ...COMMUNITY];
  const posts = allPosts.filter((post) => filter === "all" || post.kind === filter);

  useEffect(() => {
    if (!pendingCompose) return;
    setOpen(true);
    takeCompose();
  }, [pendingCompose, takeCompose]);

  return (
    <AppShell>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="inline-block rounded-full border-thick bg-moss px-3 py-1 text-xs font-bold uppercase shadow-hard-sm">
            The board
          </p>
          <h1 className="mt-3 text-5xl md:text-6xl">Local</h1>
          <p className="mt-2 max-w-lg text-sm font-medium text-muted">
            What neighbours are asking for, offering and organising this week.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setRequestsOpen(true)}
          aria-label={incoming > 0 ? `Requests, ${incoming} waiting` : "Requests"}
          title="Requests"
          className="press relative inline-flex size-12 shrink-0 items-center justify-center rounded-full border-thick bg-card shadow-hard"
        >
          <Bell className="size-5" aria-hidden="true" />
          {incoming > 0 ? (
            <span className="absolute -top-2 -right-2 inline-flex min-w-6 items-center justify-center rounded-full border-thick bg-hot px-1.5 py-0.5 text-xs font-bold tabular-nums">
              {incoming}
            </span>
          ) : null}
        </button>
      </div>

      <ul className="mt-8 grid grid-cols-3 gap-3">
        <StatCard label="On the board" value={allPosts.length} tone="bg-moss" />
        <StatCard label="Yours" value={mine.length} tone="bg-sky" />
        <StatCard label="Waiting on you" value={incoming} tone="bg-hot" />
      </ul>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={filter === item.id}
              className={filter === item.id ? "chip chip-on press" : "chip press"}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <Button tone="quiet" onClick={() => setOpen((value) => !value)}>
          {open ? "Close" : "Create content"}
        </Button>
      </div>

      {open ? (
        <form
          className="mt-4 slab p-5"
          onSubmit={(event) => {
            event.preventDefault();
            addPost({ kind, title, body });
            setTitle("");
            setBody("");
            setOpen(false);
            setFilter("all");
          }}
        >
          <p className="text-xs font-bold uppercase">What are you putting on the board?</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {(["request", "offer", "activity", "collab"] as const).map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={kind === item}
                className={kind === item ? "chip chip-on press" : "chip press"}
                onClick={() => setKind(item)}
              >
                {POST_KIND_LABEL[item]}
              </button>
            ))}
          </div>
          <label htmlFor="post-title" className="mt-4 block text-sm font-bold">
            Title
          </label>
          <input
            id="post-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={80}
            className="field mt-1"
          />
          <label htmlFor="post-body" className="mt-3 block text-sm font-bold">
            Detail
          </label>
          <textarea
            id="post-body"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            rows={3}
            maxLength={400}
            className="field mt-1 resize-none"
          />
          <Button type="submit" className="mt-4" disabled={!title.trim() || !body.trim()}>
            Publish
          </Button>
        </form>
      ) : null}

      {posts.length === 0 ? (
        <p className="slab mt-6 p-5 text-sm font-bold">Nothing of that kind on the board yet.</p>
      ) : (
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {posts.map((post) => {
            const author = post.authorId === "me" ? null : neighbourById(post.authorId);
            const authorName = post.authorId === "me" ? me.name : author?.name ?? "A neighbour";
            return (
              <li key={post.id} className="slab flex flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <p
                    className={`inline-block rounded-full border-thick px-3 py-1 text-xs font-bold uppercase shadow-hard-sm ${KIND_TONE[post.kind]}`}
                  >
                    {POST_KIND_LABEL[post.kind]}
                  </p>
                  <p className="text-xs font-bold uppercase text-muted">{post.when}</p>
                </div>
                <h2 className="mt-4 text-3xl">{post.title}</h2>
                <p className="mt-2 text-sm leading-relaxed">{post.body}</p>
                <p className="mt-4 text-sm text-muted">
                  {author ? (
                    <Link
                      to="/person/$personId"
                      params={{ personId: author.id }}
                      search={{ q: "" }}
                      className="text-ink"
                    >
                      {authorName}
                    </Link>
                  ) : (
                    authorName
                  )}
                  {" · "}
                  {post.area}
                </p>
                {post.crewQuery ? (
                  <Link
                    to="/crew"
                    search={{ q: post.crewQuery }}
                    className="mt-3 inline-flex min-h-11 items-center text-sm font-bold underline"
                  >
                    Assemble a crew for this
                  </Link>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}

      {requestsOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/70 p-4 py-10"
          role="dialog"
          aria-modal="true"
          aria-label="Requests"
          onClick={(event) => {
            if (event.target === event.currentTarget) setRequestsOpen(false);
          }}
        >
          <div className="slab w-full max-w-xl bg-paper p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-3xl">Requests</h2>
              <button
                type="button"
                onClick={() => setRequestsOpen(false)}
                aria-label="Close requests"
                className="press inline-flex size-10 items-center justify-center rounded-[14px] border-thick bg-card shadow-hard-sm"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-5">
              <ConnectionList />
            </div>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}

function StatCard({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <li className="slab overflow-hidden">
      <p className={`border-b-thick px-3 py-2 text-[10px] font-bold uppercase md:px-4 md:text-xs ${tone}`}>{label}</p>
      <p className="px-3 py-3 font-display text-4xl leading-none tabular-nums md:px-4 md:py-4 md:text-5xl">{value}</p>
    </li>
  );
}
