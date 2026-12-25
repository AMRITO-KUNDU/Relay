import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { Monogram } from "@/components/monogram";
import { AppShell } from "@/components/app-shell";
import { POST_KIND_LABEL } from "@/lib/community";
import { useRelay } from "@/lib/store";

export const Route = createFileRoute("/profile")({ component: YouPage });

function YouPage() {
  const me = useRelay((state) => state.me);
  const posts = useRelay((state) => state.posts);
  const requestCompose = useRelay((state) => state.requestCompose);
  const professional = me.accountKind === "professional";

  return (
    <AppShell>
      <div className="mx-auto max-w-xl">
        <div className="flex flex-col items-center text-center">
          <Monogram name={me.name || "You"} id="me" size="lg" />
          <h1 className="mt-4 text-5xl">{me.name || "Your name"}</h1>
          <p className="mt-1 text-sm font-bold">{professional ? me.practice || me.area : me.area}</p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed">{me.bio}</p>
        </div>

        <div className="mt-6 flex justify-center">
          <Link to="/profile/edit" className="press inline-flex min-h-11 items-center border-thick bg-card px-5 text-sm font-bold shadow-hard">
            Edit profile
          </Link>
        </div>

        <div className="mt-10 grid gap-8 text-left">
          {professional ? (
            <>
              {me.showOffers ? <ChipRow title="Offers" items={me.services} /> : null}
              <ChipRow title="On hand" items={me.resources} />
            </>
          ) : (
            <>
              {me.showSkills ? <ChipRow title="Skills" items={me.skills} /> : null}
              <ChipRow title="Interests" items={me.interests} />
            </>
          )}

          <section>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-3xl">Your posts</h2>
              <span className="border-thick rounded-full bg-moss px-3 py-1 text-xs font-bold uppercase shadow-hard-sm">
                {posts.length}
              </span>
            </div>
            {posts.length === 0 ? (
              <p className="slab mt-3 p-5 text-sm font-bold">
                Nothing on the board yet. Tap the + button to put a request, an offer or an activity in front of the
                neighbourhood.
              </p>
            ) : (
              <ul className="mt-3 grid gap-3">
                {posts.map((post) => (
                  <li key={post.id} className="slab p-5">
                    <p className="text-xs font-bold uppercase text-forest">{POST_KIND_LABEL[post.kind]}</p>
                    <h3 className="mt-2 text-2xl">{post.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed">{post.body}</p>
                    <p className="mt-3 text-sm text-muted">
                      {post.area} · {post.when}
                    </p>
                  </li>
                ))}
              </ul>
            )}
            <Link to="/community" className="mt-4 inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-4">
              See the whole board
            </Link>
          </section>
        </div>
      </div>

      <Link
        to="/community"
        onClick={() => requestCompose()}
        aria-label="Create content"
        title="Create content"
        className="press fixed right-5 bottom-24 z-30 inline-flex size-14 items-center justify-center rounded-full border-thick bg-moss text-ink shadow-hard md:right-8 md:bottom-8"
      >
        <Plus className="size-7" strokeWidth={3} aria-hidden="true" />
      </Link>
    </AppShell>
  );
}

function ChipRow({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <section>
      <h2 className="text-3xl">{title}</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item} className="tag">
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
