import { createFileRoute, Link } from "@tanstack/react-router";
import { Monogram } from "@/components/monogram";
import { AppShell } from "@/components/app-shell";
import { useRelay } from "@/lib/store";

export const Route = createFileRoute("/profile")({ component: YouPage });

function YouPage() {
  const me = useRelay((state) => state.me);
  const requestCompose = useRelay((state) => state.requestCompose);
  const professional = me.accountKind === "professional";

  return (
    <AppShell>
      <div className="mx-auto max-w-lg">
        <div className="flex flex-col items-center text-center">
          <Monogram name={me.name || "You"} id="me" size="lg" />
          <h1 className="mt-4 text-5xl">{me.name || "Your name"}</h1>
          <p className="mt-1 text-sm font-bold">{professional ? me.practice || me.area : me.area}</p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed">{me.bio}</p>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link to="/profile/edit" className="press inline-flex min-h-11 items-center border-thick bg-card px-5 text-sm font-bold shadow-hard">
            Edit profile
          </Link>
          <Link
            to="/community"
            onClick={() => requestCompose()}
            className="press inline-flex min-h-11 items-center border-thick bg-moss px-5 text-sm font-bold shadow-hard"
          >
            Create content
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
        </div>
      </div>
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
