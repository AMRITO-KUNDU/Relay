import { Link } from "@tanstack/react-router";
import { POST_KIND_LABEL } from "@/lib/community";
import { neighbourById } from "@/lib/people";
import { useRelay } from "@/lib/store";
import type { CommunityPost, PostKind } from "@/lib/types";
import { PersonName } from "@/components/person-name";

const KIND_TONE: Record<PostKind, string> = {
  request: "bg-sky",
  offer: "bg-moss",
  activity: "bg-forest text-paper",
  collab: "bg-card",
};

/** One note on the community board — used on Local and on Discover. */
export function PostCard({ post }: { post: CommunityPost }) {
  const me = useRelay((state) => state.me);
  const author = post.authorId === "me" ? null : neighbourById(post.authorId);
  const authorName = post.authorId === "me" ? me.name : author?.name ?? "A neighbour";

  return (
    <li className="slab flex flex-col p-5">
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
          <Link to="/person/$personId" params={{ personId: author.id }} search={{ q: "" }} className="text-text">
            <PersonName name={authorName} />
          </Link>
        ) : (
          authorName
        )}
        {" · "}
        {post.area}
      </p>
      {post.crewQuery ? (
        <Link to="/crew" search={{ q: post.crewQuery }} className="mt-3 inline-flex min-h-11 items-center text-sm font-bold underline">
          Assemble a crew for this
        </Link>
      ) : null}
    </li>
  );
}
