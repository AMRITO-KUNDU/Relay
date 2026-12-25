import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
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

function CommunityPage() {
  const me = useRelay((state) => state.me);
  const mine = useRelay((state) => state.posts);
  const addPost = useRelay((state) => state.addPost);
  const pendingCompose = useRelay((state) => state.pendingCompose);
  const takeCompose = useRelay((state) => state.takeCompose);
  const connections = useRelay((state) => state.connections);
  const incoming = Object.values(connections).filter((status) => status === "incoming").length;
  const [view, setView] = useState<"board" | "connections">("board");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<PostKind>("request");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  const posts = [...mine, ...COMMUNITY].filter((post) => filter === "all" || post.kind === filter);

  useEffect(() => {
    if (!pendingCompose) return;
    setOpen(true);
    takeCompose();
  }, [pendingCompose, takeCompose]);

  return (
    <AppShell>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-5xl md:text-6xl">Local</h1>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Local">
          <button
            type="button"
            role="tab"
            aria-selected={view === "board"}
            className={view === "board" ? "chip chip-on press" : "chip press"}
            onClick={() => setView("board")}
          >
            Board
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === "connections"}
            className={view === "connections" ? "chip chip-on press" : "chip press"}
            onClick={() => setView("connections")}
          >
            Connections
            {incoming > 0 ? <span className="ml-2 tabular-nums">{incoming}</span> : null}
          </button>
        </div>
      </div>

      {view === "connections" ? (
        <div className="mt-6">
          <ConnectionList />
        </div>
      ) : (
        <>

      <div className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={filter === item.id}
            className={
              filter === item.id
                ? "chip chip-on press"
                : "chip press"
            }
            onClick={() => setFilter(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        <Button tone="line" onClick={() => setOpen((value) => !value)}>
          {open ? "Close" : "Create content"}
        </Button>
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
            <div className="flex flex-wrap gap-2">
              {(["request", "offer", "activity", "collab"] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={kind === item}
                  className={
                    kind === item
                      ? "chip chip-on press"
                      : "chip press"
                  }
                  onClick={() => setKind(item)}
                >
                  {POST_KIND_LABEL[item]}
                </button>
              ))}
            </div>
            <label htmlFor="post-title" className="mt-4 block text-sm text-muted">
              Title
            </label>
            <input
              id="post-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={80}
              className="field mt-1"
            />
            <label htmlFor="post-body" className="mt-3 block text-sm text-muted">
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
      </div>

      <ul className="mt-8 grid gap-3">
        {posts.map((post) => {
          const author = post.authorId === "me" ? null : neighbourById(post.authorId);
          const authorName = post.authorId === "me" ? me.name : author?.name ?? "A neighbour";
          return (
            <li key={post.id} className="slab p-5">
              <p className="text-xs font-bold uppercase text-forest">{POST_KIND_LABEL[post.kind]}</p>
              <h2 className="mt-2 text-3xl">{post.title}</h2>
              <p className="mt-2 text-sm leading-relaxed">{post.body}</p>
              <p className="mt-3 text-sm text-muted">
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
                {post.area} · {post.when}
              </p>
              {post.crewQuery ? (
                <Link to="/crew" search={{ q: post.crewQuery }} className="mt-3 inline-flex min-h-11 items-center text-sm font-bold underline">
                  Assemble a crew for this
                </Link>
              ) : null}
            </li>
          );
        })}
      </ul>
        </>
      )}
    </AppShell>
  );
}
