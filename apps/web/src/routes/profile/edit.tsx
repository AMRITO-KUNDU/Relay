import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppShell } from "@/components/app-shell";
import { useRelay } from "@/lib/store";
import type { MeProfile } from "@/lib/types";

export const Route = createFileRoute("/profile/edit")({ component: EditProfile });

function EditProfile() {
  const me = useRelay((state) => state.me);
  const hydrated = useRelay((state) => state.hydrated);
  const updateMe = useRelay((state) => state.updateMe);
  const resetDemo = useRelay((state) => state.resetDemo);
  const navigate = useNavigate();
  const [draft, setDraft] = useState<MeProfile | null>(null);

  useEffect(() => {
    if (!hydrated) return;
    setDraft((current) => current ?? { ...me, skills: [...me.skills], interests: [...me.interests], services: [...me.services], resources: [...me.resources] });
  }, [hydrated, me]);

  function save(next: MeProfile) {
    updateMe({
      ...next,
      name: next.name.trim() || "Anonymous neighbour",
      skills: [...next.skills],
      interests: [...next.interests],
      services: [...next.services],
      resources: [...next.resources],
    });
    void navigate({ to: "/profile" });
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-xl">
        <Link to="/profile" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold">
          <ArrowLeft className="size-4" />
          Profile
        </Link>
        <h1 className="mt-2 text-5xl">Edit profile</h1>

        {!draft ? (
          <p className="mt-8 font-bold">Loading profile…</p>
        ) : (
          <form
            className="mt-8 grid gap-5"
            onSubmit={(event) => {
              event.preventDefault();
              save(draft);
            }}
          >
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                className={draft.accountKind === "personal" ? "chip chip-on press" : "chip press"}
                onClick={() => setDraft({ ...draft, accountKind: "personal" })}
              >
                Personal
              </button>
              <button
                type="button"
                className={draft.accountKind === "professional" ? "chip chip-on press" : "chip press"}
                onClick={() => setDraft({ ...draft, accountKind: "professional" })}
              >
                Professional
              </button>
            </div>
            <Field label="Name" value={draft.name} onChange={(name) => setDraft({ ...draft, name })} />
            {draft.accountKind === "professional" ? (
              <Field label="Practice" value={draft.practice} onChange={(practice) => setDraft({ ...draft, practice })} />
            ) : null}
            <Field label="Area" value={draft.area} onChange={(area) => setDraft({ ...draft, area })} />
            <label className="block">
              <span className="text-sm font-bold">Bio</span>
              <textarea
                value={draft.bio}
                onChange={(event) => setDraft({ ...draft, bio: event.target.value.slice(0, 280) })}
                rows={4}
                className="field mt-2 resize-none"
              />
            </label>
            {draft.accountKind === "professional" ? (
              <>
                <Field label="Hours" value={draft.hours} onChange={(hours) => setDraft({ ...draft, hours })} />
                <TagEditor label="Offers" tags={draft.services} onChange={(services) => setDraft({ ...draft, services })} />
                <TagEditor label="On hand" tags={draft.resources} onChange={(resources) => setDraft({ ...draft, resources })} />
              </>
            ) : (
              <>
                <TagEditor label="Skills" tags={draft.skills} onChange={(skills) => setDraft({ ...draft, skills })} />
                <TagEditor label="Interests" tags={draft.interests} onChange={(interests) => setDraft({ ...draft, interests })} />
              </>
            )}

            <div className="border-thick bg-card shadow-hard-lg">
              {draft.accountKind === "professional" ? (
                <>
                  <Toggle label="Accepting clients" checked={draft.acceptingClients} onChange={(acceptingClients) => setDraft({ ...draft, acceptingClients })} />
                  <Toggle label="Show offers" checked={draft.showOffers} onChange={(showOffers) => setDraft({ ...draft, showOffers })} />
                </>
              ) : (
                <>
                  <Toggle label="Open to requests" checked={draft.openToRequests} onChange={(openToRequests) => setDraft({ ...draft, openToRequests })} />
                  <Toggle label="Show skills" checked={draft.showSkills} onChange={(showSkills) => setDraft({ ...draft, showSkills })} />
                </>
              )}
              <Toggle label="Visible in search" checked={draft.visibleInSearch} onChange={(visibleInSearch) => setDraft({ ...draft, visibleInSearch })} />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit">Save</Button>
              <Button
                tone="ghost"
                onClick={() => {
                  resetDemo();
                  setDraft(null);
                }}
              >
                Reset
              </Button>
            </div>
          </form>
        )}
      </div>
    </AppShell>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const id = label.toLowerCase().replace(/\s+/g, "-");
  return (
    <label htmlFor={id} className="block">
      <span className="text-sm font-bold">{label}</span>
      <input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value.slice(0, 80))}
        className="field mt-2"
      />
    </label>
  );
}

function TagEditor({
  label,
  tags,
  onChange,
}: {
  label: string;
  tags: string[];
  onChange: (tags: string[]) => void;
}) {
  const [text, setText] = useState("");
  const id = `tags-${label.toLowerCase()}`;

  function add() {
    const next = text.trim();
    if (!next || tags.length >= 12) return;
    if (tags.some((tag) => tag.toLowerCase() === next.toLowerCase())) return;
    onChange([...tags, next]);
    setText("");
  }

  return (
    <div>
      <label htmlFor={id} className="text-sm font-bold">
        {label}
      </label>
      <ul className="mt-2 flex flex-wrap gap-2">
        {tags.map((tag) => (
          <li key={tag}>
            <button type="button" className="chip press" onClick={() => onChange(tags.filter((item) => item !== tag))}>
              {tag} ×
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex gap-2">
        <input
          id={id}
          value={text}
          placeholder="Add"
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            add();
          }}
          className="field"
        />
        <Button type="button" tone="quiet" onClick={add}>
          Add
        </Button>
      </div>
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b-thick px-4 py-4 last:border-b-0">
      <span className="text-sm font-bold">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={
          checked
            ? "press min-h-11 border-thick bg-moss px-4 text-sm font-bold shadow-hard-sm"
            : "press min-h-11 border-thick bg-card px-4 text-sm font-bold shadow-hard-sm"
        }
      >
        {checked ? "On" : "Off"}
      </button>
    </div>
  );
}
