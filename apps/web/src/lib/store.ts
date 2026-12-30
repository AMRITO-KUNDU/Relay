import { useEffect } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { ChatMessage, CommunityPost, ConnectionState, MeProfile, PostKind } from "@/lib/types";
import type { AiExplanation } from "@/lib/types";
import { neighbourReply } from "@/lib/server/relay-ai";
import { neighbourById } from "@/lib/people";
import type { Place } from "@/lib/location";
import { STORE_KEY } from "@/lib/storage-key";

export const SEED_ME: MeProfile = {
  name: "Anonymous neighbour",
  area: "",
  bio: "",
  skills: [],
  interests: [],
  services: [],
  resources: [],
  openToRequests: true,
  showSkills: true,
  showOffers: true,
  visibleInSearch: true,
  accountKind: "personal",
  practice: "",
  hours: "",
  acceptingClients: false,
};

export const SEED_CONNECTIONS: Record<string, ConnectionState> = {
  "tara-fernandes": "connected",
  "nisha-roy": "incoming",
  "kabir-ahmed": "outgoing",
};

export const SEED_NOTES: Record<string, string> = {
  "nisha-roy":
    "Morning stretch in the park this week, if you want company. No experience needed.",
  "kabir-ahmed": "Laptop charger cuts out if the cable moves. Can you look before Thursday?",
};

const SEED_THREADS: Record<string, ChatMessage[]> = {
  "tara-fernandes": [
    {
      id: "tara-1",
      from: "them",
      text: "The reading circle is Sunday at the lake, if you want a low-key way in.",
      at: 0,
      label: "Yesterday",
    },
    {
      id: "tara-2",
      from: "me",
      text: "I’ll come. Should I bring the Ray essay, or just listen?",
      at: 0,
      label: "Yesterday",
    },
    {
      id: "tara-3",
      from: "them",
      text: "Just listen the first time. Bring fruit if you like.",
      at: 0,
      label: "Yesterday",
    },
  ],
};

const REPLIES = [
  "I can do that. Want to meet somewhere public nearby?",
  "Happy to help. Afternoons are easiest for me.",
  "Send a little more detail and I’ll tell you if it’s a fit.",
];

type AiStatus = "idle" | "loading" | "done" | "error";

type RelayState = {
  hydrated: boolean;
  me: MeProfile;
  connections: Record<string, ConnectionState>;
  notes: Record<string, string>;
  threads: Record<string, ChatMessage[]>;
  posts: CommunityPost[];
  aiByQuery: Record<string, AiExplanation>;
  aiStatus: Record<string, AiStatus>;
  aiError: Record<string, string>;
  setHydrated: (value: boolean) => void;
  updateMe: (patch: Partial<MeProfile>) => void;
  requestConnection: (id: string, note?: string) => void;
  acceptConnection: (id: string) => void;
  declineConnection: (id: string) => void;
  sendMessage: (personId: string, text: string) => void;
  typing: Record<string, boolean>;
  addPost: (input: { kind: PostKind; title: string; body: string }) => void;
  setAiStatus: (key: string, status: AiStatus, error?: string) => void;
  saveAi: (key: string, explanation: AiExplanation) => void;
  resetDemo: () => void;
  startChat: (id: string) => void;
  pendingCompose: boolean;
  requestCompose: () => void;
  takeCompose: () => void;
  /** The person's real position, once they allow it. */
  place: Place | null;
  setPlace: (place: Place | null) => void;
  /** Whether the automatic location ask has already run this device. */
  locationTried: boolean;
  setLocationTried: (value: boolean) => void;
  /** Neighbour names written for the place the person is in. */
  localNames: Record<string, string> | null;
  localNamesFor: string | null;
  setLocalNames: (forPlace: string, map: Record<string, string> | null) => void;
  /** The place whose names have been asked for — success or not, it is asked once. */
  namesTriedFor: string | null;
  setNamesTried: (forPlace: string) => void;
  /** Bumped when new names land, so the screens redraw. */
  namesVersion: number;
  bumpNames: () => void;
};

const seedSlice = {
  me: SEED_ME,
  connections: SEED_CONNECTIONS,
  notes: SEED_NOTES,
  threads: SEED_THREADS,
  posts: [] as CommunityPost[],
  aiByQuery: {} as Record<string, AiExplanation>,
  place: null as Place | null,
  locationTried: false,
  localNames: null as Record<string, string> | null,
  localNamesFor: null as string | null,
  namesTriedFor: null as string | null,
  namesVersion: 0,
};

export const useRelay = create<RelayState>()(
  persist(
    (set, get) => ({
      hydrated: false,
      ...seedSlice,
      aiStatus: {},
      aiError: {},
      typing: {},
      pendingCompose: false,
      setHydrated: (value) => set({ hydrated: value }),
      updateMe: (patch) => set({ me: { ...get().me, ...patch } }),
      setPlace: (place) =>
        set({ place, me: place ? { ...get().me, area: place.label } : get().me }),
      setLocationTried: (value) => set({ locationTried: value }),
      setLocalNames: (forPlace, map) => set({ localNamesFor: forPlace, localNames: map }),
      setNamesTried: (forPlace) => set({ namesTriedFor: forPlace }),
      bumpNames: () => set({ namesVersion: get().namesVersion + 1 }),
      requestConnection: (id, note) => {
        const current = get().connections[id];
        if (current === "connected" || current === "outgoing") return;
        if (current === "incoming") {
          get().acceptConnection(id);
          return;
        }
        set({
          connections: { ...get().connections, [id]: "outgoing" },
          notes: note?.trim()
            ? { ...get().notes, [id]: note.trim() }
            : get().notes,
        });
      },
      acceptConnection: (id) => {
        const note = get().notes[id];
        const threads = { ...get().threads };
        if (!threads[id]) {
          threads[id] = note
            ? [
                {
                  id: `${id}-note`,
                  from: "them",
                  text: note,
                  at: Date.now(),
                  label: "Just now",
                },
              ]
            : [];
        }
        set({
          connections: { ...get().connections, [id]: "connected" },
          threads,
        });
      },
      startChat: (id) => {
        if (get().connections[id] !== "connected") get().acceptConnection(id);
      },
      requestCompose: () => set({ pendingCompose: true }),
      takeCompose: () => set({ pendingCompose: false }),
      declineConnection: (id) => {
        const connections = { ...get().connections };
        const notes = { ...get().notes };
        delete connections[id];
        delete notes[id];
        set({ connections, notes });
      },
      sendMessage: (personId, text) => {
        const trimmed = text.trim();
        if (!trimmed) return;
        if (get().connections[personId] !== "connected") return;
        const mine: ChatMessage = {
          id: crypto.randomUUID(),
          from: "me",
          text: trimmed,
          at: Date.now(),
        };
        const existing = get().threads[personId] ?? [];
        set({ threads: { ...get().threads, [personId]: [...existing, mine] }, typing: { ...get().typing, [personId]: true } });

        const addReply = (text: string) => {
          const current = get().threads[personId] ?? [];
          if (current.some((message) => message.id === `${mine.id}-reply`)) return;
          const them: ChatMessage = {
            id: `${mine.id}-reply`,
            from: "them",
            text,
            at: Date.now(),
          };
          set({
            threads: { ...get().threads, [personId]: [...(get().threads[personId] ?? []), them] },
            typing: { ...get().typing, [personId]: false },
          });
        };

        const fallback = REPLIES[existing.length % REPLIES.length] ?? REPLIES[0] ?? "Thanks — I’ll reply properly when I can.";
        const person = neighbourById(personId);
        const history = [...existing, mine].map((message) => ({ from: message.from, text: message.text }));

        // The reply is written from the neighbour's own card; the canned line is the fallback.
        window.setTimeout(() => {
          if (!person) {
            addReply(fallback);
            return;
          }
          void neighbourReply({ data: { person: { name: person.name, role: person.role, area: person.area, walkMins: person.walkMins, skills: person.skills, services: person.services, resources: person.resources }, messages: history } })
            .then((result) => addReply(result.ok ? result.text : fallback))
            .catch(() => addReply(fallback));
        }, 900);
      },
      addPost: ({ kind, title, body }) => {
        const post: CommunityPost = {
          id: crypto.randomUUID(),
          kind,
          title: title.trim(),
          body: body.trim(),
          authorId: "me",
          area: get().me.area.trim() || "Nearby",
          when: "Today",
        };
        if (!post.title || !post.body) return;
        set({ posts: [post, ...get().posts] });
      },
      setAiStatus: (key, status, error) =>
        set({
          aiStatus: { ...get().aiStatus, [key]: status },
          aiError: error
            ? { ...get().aiError, [key]: error }
            : get().aiError,
        }),
      saveAi: (key, explanation) => {
        const next = { ...get().aiByQuery, [key]: explanation };
        const keys = Object.keys(next);
        while (keys.length > 8) {
          const oldest = keys.shift();
          if (oldest) delete next[oldest];
        }
        set({
          aiByQuery: next,
          aiStatus: { ...get().aiStatus, [key]: "done" },
        });
      },
      resetDemo: () =>
        set({
          ...seedSlice,
          me: { ...SEED_ME, skills: [...SEED_ME.skills], interests: [...SEED_ME.interests], services: [...SEED_ME.services], resources: [...SEED_ME.resources] },
          connections: { ...SEED_CONNECTIONS },
          notes: { ...SEED_NOTES },
          threads: {
            "tara-fernandes": SEED_THREADS["tara-fernandes"].map((message) => ({ ...message })),
          },
          posts: [],
          aiByQuery: {},
          aiStatus: {},
          aiError: {},
          typing: {},
          hydrated: true,
        }),
    }),
    {
      name: STORE_KEY,
      skipHydration: true,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        me: state.me,
        connections: state.connections,
        notes: state.notes,
        threads: state.threads,
        posts: state.posts,
        aiByQuery: state.aiByQuery,
        place: state.place,
        locationTried: state.locationTried,
        localNames: state.localNames,
        localNamesFor: state.localNamesFor,
        namesTriedFor: state.namesTriedFor,
      }),
      merge: (persisted, current) => {
        const stored = (persisted ?? {}) as Partial<RelayState>;
        const base = current as RelayState;
        const me = { ...SEED_ME, ...(stored.me ?? {}) };
        me.skills = Array.isArray(me.skills) ? me.skills : [...SEED_ME.skills];
        me.interests = Array.isArray(me.interests) ? me.interests : [...SEED_ME.interests];
        me.services = Array.isArray(me.services) ? me.services : [...SEED_ME.services];
        me.resources = Array.isArray(me.resources) ? me.resources : [...SEED_ME.resources];
        me.accountKind = me.accountKind === "professional" ? "professional" : "personal";
        me.practice = typeof me.practice === "string" ? me.practice : SEED_ME.practice;
        me.hours = typeof me.hours === "string" ? me.hours : SEED_ME.hours;
        me.acceptingClients = Boolean(me.acceptingClients);
        return {
          ...base,
          ...stored,
          me,
          hydrated: true,
        };
      },
    },
  ),
);

let hydrateStarted = false;

export function useHydrateRelay() {
  useEffect(() => {
    if (hydrateStarted) return;
    hydrateStarted = true;
    const finish = () => useRelay.getState().setHydrated(true);
    const pending = useRelay.persist.rehydrate();
    if (pending && typeof (pending as Promise<unknown>).then === "function") {
      void (pending as Promise<unknown>).then(finish, finish);
    } else {
      finish();
    }
  }, []);
}

export function normQuery(query: string): string {
  return query.trim().toLowerCase().replace(/\s+/g, " ");
}
