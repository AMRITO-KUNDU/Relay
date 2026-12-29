import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppShell } from "@/components/app-shell";
import { ConnectionList } from "@/components/connection-list";
import { PostCard } from "@/components/post-card";
import { LocationChip } from "@/components/location-chip";
import { nearbyBoard, type RealPlace } from "@/lib/server/places";
import { COMMUNITY, POST_KIND_LABEL } from "@/lib/community";
import { neighbourById } from "@/lib/people";
import { useRelay } from "@/lib/store";
import type { PostKind } from "@/lib/types";

export const Route = createFileRoute("/community")({ component: CommunityPage });


function CommunityPage() {
  const me = useRelay((state) => state.me);
  const mine = useRelay((state) => state.posts);
  const addPost = useRelay((state) => state.addPost);
  const pendingCompose = useRelay((state) => state.pendingCompose);
  const takeCompose = useRelay((state) => state.takeCompose);
  const connections = useRelay((state) => state.connections);
  const incoming = Object.values(connections).filter((status) => status === "incoming").length;
  const [requestsOpen, setRequestsOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<PostKind>("request");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  const place = useRelay((state) => state.place);
  const [around, setAround] = useState<RealPlace[] | null>(null);
  const [aroundState, setAroundState] = useState<"idle" | "loading" | "error" | "ready">("idle");

  useEffect(() => {
    if (!place) {
      setAround(null);
      setAroundState("idle");
      return;
    }
    let alive = true;
    setAroundState("loading");
    setAround(null);
    nearbyBoard({ data: { lat: place.lat, lon: place.lon } })
      .then((result) => {
        if (!alive) return;
        if (result.ok) {
          setAround(result.places);
          setAroundState("ready");
        } else {
          setAroundState("error");
        }
      })
      .catch(() => {
        if (alive) setAroundState("error");
      });
    return () => {
      alive = false;
    };
  }, [place]);

  const posts = [...mine, ...COMMUNITY];

  useEffect(() => {
    if (!pendingCompose) return;
    setOpen(true);
    takeCompose();
  }, [pendingCompose, takeCompose]);

  return (
    <AppShell>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-5xl md:text-6xl">Local</h1>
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


      {open ? (
        <form
          className="mt-4 slab p-5"
          onSubmit={(event) => {
            event.preventDefault();
            addPost({ kind, title, body });
            setTitle("");
            setBody("");
            setOpen(false);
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
        <p className="slab mt-6 p-5 text-sm font-bold">Nothing on the board yet.</p>
      ) : (
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </ul>
      )}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Close" : "Create content"}
        title={open ? "Close" : "Create content"}
        className="press fixed right-5 bottom-24 z-30 inline-flex size-14 items-center justify-center rounded-full border-thick bg-moss text-ink shadow-hard md:right-8 md:bottom-8"
      >
        {open ? (
          <X className="size-7" strokeWidth={3} aria-hidden="true" />
        ) : (
          <Plus className="size-7" strokeWidth={3} aria-hidden="true" />
        )}
      </button>

      <section className="mt-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-3xl">Around you</h2>
          <span className="border-thick rounded-full bg-sky px-3 py-1 text-xs font-bold uppercase shadow-hard-sm">
            OpenStreetMap
          </span>
        </div>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Real places near you — the rest of the neighbourhood beyond the board.
        </p>
        {!place ? <LocationChip className="mt-3" /> : null}
        {aroundState === "loading" ? <p className="mt-4 text-sm font-bold">Looking around the map…</p> : null}
        {aroundState === "error" ? (
          <p className="mt-4 text-sm font-bold">The map service is out of reach right now.</p>
        ) : null}
        {aroundState === "ready" && around && around.length === 0 ? (
          <p className="mt-4 text-sm font-bold">Nothing is listed around here on the map yet.</p>
        ) : null}
        {around && around.length > 0 ? (
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {around.map((spot) => (
              <li key={spot.id} className="slab flex items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase text-text">{spot.kind}</p>
                  <p className="mt-1 truncate font-display text-xl">{spot.name}</p>
                  <p className="text-sm font-bold">
                    {spot.area} · {spot.walkMins} min walk
                  </p>
                </div>
                <a
                  href={spot.osmUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="press inline-flex min-h-11 shrink-0 items-center rounded-[12px] border-thick bg-card px-4 text-sm font-bold shadow-hard-sm"
                >
                  Map
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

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
