import { firstName, NEIGHBOURS } from "@/lib/people";
import type { Fit, Neighbour } from "@/lib/types";

const STOP = new Set([
  "the",
  "and",
  "for",
  "with",
  "near",
  "from",
  "that",
  "this",
  "have",
  "need",
  "want",
  "just",
  "about",
  "into",
  "your",
  "someone",
  "help",
  "please",
  "could",
  "would",
  "there",
  "here",
  "what",
  "when",
  "where",
  "who",
  "how",
  "can",
  "you",
  "are",
  "was",
  "but",
  "not",
  "its",
  "before",
  "after",
  "will",
  "wont",
  "dont",
  "does",
  "did",
  "our",
  "their",
  "them",
  "then",
  "than",
  "too",
  "very",
  "really",
  "some",
  "any",
  "around",
  "over",
  "under",
  "while",
  "because",
  "looking",
  "look",
  "repair",
  "repairs",
  "home",
]);

const SYNONYMS: Record<string, string[]> = {
  shirt: ["tailor", "alteration", "garment", "sewing", "sleeve"],
  torn: ["mend", "mending", "stitch"],
  tear: ["mend", "mending", "stitch"],
  sleeve: ["tailor", "alteration", "sewing"],
  mend: ["mending", "tailor", "stitch", "sewing"],
  mending: ["mend", "tailor", "alteration"],
  tailor: ["alteration", "sewing", "mending"],
  sew: ["sewing", "tailor", "stitch"],
  sewing: ["tailor", "mending", "stitch"],
  button: ["haberdashery", "thread"],
  hem: ["alteration", "tailor"],
  fabric: ["cloth", "thread", "textile"],
  cloth: ["fabric", "thread", "textile"],
  thread: ["fabric", "haberdashery"],
  dinner: ["cook", "meal", "kitchen"],
  lunch: ["cook", "meal", "kitchen"],
  cook: ["cooking", "meal", "kitchen"],
  cooking: ["cook", "meal"],
  meal: ["cook", "dinner", "kitchen"],
  host: ["courtyard", "gathering", "hosting"],
  party: ["gathering", "courtyard", "hosting"],
  block: ["gathering", "courtyard"],
  gathering: ["courtyard", "hosting"],
  courtyard: ["hosting", "garden"],
  garden: ["courtyard", "plants"],
  guitar: ["music", "speaker"],
  music: ["guitar", "speaker"],
  speaker: ["music", "guitar"],
  laptop: ["device", "computer", "charging"],
  computer: ["laptop", "device"],
  phone: ["device", "screen"],
  charge: ["charging", "battery", "charger", "socket", "plug"],
  charging: ["charge", "battery", "charger"],
  battery: ["charging", "laptop"],
  charger: ["charging", "plug"],
  socket: ["electrician", "plug", "electrical"],
  plug: ["socket", "electrician"],
  electric: ["electrician", "wiring", "socket"],
  electrician: ["wiring", "socket", "electrical"],
  fan: ["electrician", "electrical"],
  light: ["electrician", "wiring"],
  shelf: ["carpenter", "carpentry", "wood"],
  furniture: ["carpenter", "carpentry"],
  chair: ["carpenter", "carpentry"],
  wood: ["carpenter", "carpentry"],
  book: ["books", "reading"],
  books: ["reading", "book"],
  read: ["reading", "books"],
  reading: ["books"],
  bread: ["sourdough", "baking", "loaf"],
  loaf: ["sourdough", "baking"],
  bake: ["baking", "sourdough"],
  cake: ["baking"],
  child: ["childcare", "children"],
  kids: ["childcare", "children"],
  childcare: ["children", "school"],
  school: ["childcare"],
  rent: ["tenant", "lease", "deposit"],
  tenant: ["rent", "lease", "deposit"],
  landlord: ["tenant", "rent"],
  deposit: ["tenant", "rent"],
  lease: ["tenant", "rent"],
  yoga: ["stretch", "breath"],
  stretch: ["yoga", "breath"],
  language: ["bengali", "french", "english"],
  bengali: ["language"],
  french: ["language"],
  mango: ["courtyard", "garden", "tree"],
};

type Facet = {
  id: string;
  label: string;
  triggers: string[];
  match: string[];
  related?: string[];
};

const FACETS: Facet[] = [
  {
    id: "mend",
    label: "Mending",
    triggers: ["shirt", "sleeve", "torn", "tear", "hem", "mend", "tailor", "stitch", "sewing", "alteration", "garment", "button"],
    match: ["mend", "tailor", "alteration", "sleeve", "sewing", "stitch", "hem", "embroidery"],
    related: ["materials"],
  },
  {
    id: "materials",
    label: "Cloth and thread",
    triggers: ["fabric", "thread", "cloth", "textile", "zipper", "haberdashery"],
    match: ["fabric", "thread", "cloth", "haberdash", "textile", "button", "offcut"],
  },
  {
    id: "cook",
    label: "Cooking",
    triggers: ["dinner", "cook", "cooking", "meal", "kitchen", "lunch", "recipe", "hungry"],
    match: ["cook", "meal", "kitchen", "recipe"],
    related: ["venue"],
  },
  {
    id: "bake",
    label: "Bread",
    triggers: ["bread", "loaf", "bake", "baking", "sourdough", "cake", "dessert"],
    match: ["bread", "sourdough", "bak", "loaf"],
  },
  {
    id: "venue",
    label: "A place to gather",
    triggers: ["host", "party", "courtyard", "gather", "gathering", "block", "venue", "space"],
    match: ["courtyard", "host", "gathering", "chairs"],
    related: ["music"],
  },
  {
    id: "music",
    label: "Music",
    triggers: ["music", "guitar", "song", "speaker", "playlist"],
    match: ["guitar", "music", "speaker", "song"],
  },
  {
    id: "devices",
    label: "Device repair",
    triggers: ["laptop", "phone", "computer", "charge", "charging", "battery", "charger", "screen"],
    match: ["laptop", "phone", "device", "battery", "charg", "screen", "port"],
    related: ["electric"],
  },
  {
    id: "electric",
    label: "Power and sockets",
    triggers: ["electric", "electrician", "wiring", "socket", "fan", "plug"],
    match: ["electric", "wiring", "socket", "fan", "plug"],
  },
  {
    id: "desk",
    label: "A quiet place to plug in",
    triggers: ["desk", "table", "quiet", "call"],
    match: ["quiet table", "plug"],
  },
  {
    id: "wood",
    label: "Woodwork",
    triggers: ["shelf", "furniture", "chair", "table", "carpenter", "wood"],
    match: ["carpent", "shelf", "chair", "wood"],
  },
  {
    id: "books",
    label: "Books",
    triggers: ["book", "books", "read", "reading", "essay", "novel"],
    match: ["book", "reading", "essay"],
  },
  {
    id: "body",
    label: "Movement",
    triggers: ["yoga", "stretch", "breath", "morning"],
    match: ["yoga", "stretch", "breath", "mat"],
  },
  {
    id: "legal",
    label: "Tenant advice",
    triggers: ["rent", "tenant", "landlord", "deposit", "lease", "notice", "evict"],
    match: ["tenant", "rent", "lease", "deposit"],
  },
  {
    id: "language",
    label: "Language",
    triggers: ["language", "bengali", "french", "english", "translate"],
    match: ["bengali", "french", "language", "english"],
  },
  {
    id: "children",
    label: "Childcare",
    triggers: ["child", "kids", "childcare", "school", "babysit"],
    match: ["childcare", "school", "children"],
  },
  {
    id: "garden",
    label: "Garden",
    triggers: ["garden", "plant", "mango", "compost", "tree"],
    match: ["garden", "courtyard", "mango", "compost", "plant"],
  },
];

export type RankedNeighbour = {
  person: Neighbour;
  score: number;
  fit: Fit;
  why: string;
  hits: string[];
};

export type CrewMember = {
  person: Neighbour;
  part: string;
  facet: string;
};

export type CrewPlan = {
  title: string;
  why: string;
  members: CrewMember[];
};

function rawTokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/'/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOP.has(word));
}

function tokens(text: string): string[] {
  const set = new Set<string>();
  for (const word of rawTokens(text)) {
    set.add(word);
    if (word.endsWith("s") && word.length > 4) set.add(word.slice(0, -1));
    if (word.endsWith("es") && word.length > 5) set.add(word.slice(0, -2));
  }
  return [...set].filter((word) => word.length > 2 && !STOP.has(word));
}

function covers(label: string, word: string): boolean {
  if (word.length < 4) return false;
  const parts = label
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  return parts.some(
    (part) =>
      part === word ||
      (word.length >= 4 && part.startsWith(word)) ||
      (part.length >= 5 && word.startsWith(part)),
  );
}

function hayHas(hay: string, term: string): boolean {
  const needle = term.toLowerCase();
  if (needle.includes(" ")) return hay.includes(needle);
  return new RegExp(`\\b${needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(hay);
}

function expand(words: string[]): Set<string> {
  const set = new Set(words);
  for (const word of words) {
    for (const synonym of SYNONYMS[word] ?? []) set.add(synonym);
  }
  return set;
}

function blob(person: Neighbour): string {
  return [
    person.role,
    person.bio,
    person.skills.join(" "),
    person.services.join(" "),
    person.resources.join(" "),
    person.interests.join(" "),
  ]
    .join(" ")
    .toLowerCase();
}

function labelsOf(person: Neighbour): { text: string; weight: number }[] {
  return [
    ...person.skills.map((text) => ({ text, weight: 8 })),
    ...person.services.map((text) => ({ text, weight: 7 })),
    ...person.resources.map((text) => ({ text, weight: 5 })),
    { text: person.role, weight: 6 },
  ];
}

function fitFor(score: number): Fit {
  if (score >= 16) return "strong";
  if (score >= 9) return "good";
  return "possible";
}

function humanJoin(items: string[]): string {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0] ?? "";
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

function whyFor(person: Neighbour, hits: string[]): string {
  const who = firstName(person.name);
  const place = `${person.walkMins} min walk · ${person.area}`;
  if (hits.length === 0) {
    return `${who} is close (${place}), though the overlap with your words is light.`;
  }
  return `${who} lines up on ${humanJoin(hits.slice(0, 2).map((hit) => hit.toLowerCase()))}. ${place}.`;
}

export function rankNeighbours(query: string): RankedNeighbour[] {
  const words = tokens(query);
  const expanded = expand(words);
  const ranked = NEIGHBOURS.map((person) => {
    const hits: string[] = [];
    let score = 0;
    for (const label of labelsOf(person)) {
      const direct = words.some((word) => covers(label.text, word));
      const near = [...expanded].some((word) => covers(label.text, word));
      if (!direct && !near) continue;
      hits.push(label.text);
      score += direct ? label.weight + 2 : Math.max(3, label.weight - 3);
    }
    if (person.walkMins <= 8) score += 3;
    else if (person.walkMins <= 14) score += 2;
    else score += 1;
    return {
      person,
      score,
      fit: fitFor(score),
      hits,
      why: whyFor(person, hits),
    };
  });

  ranked.sort((a, b) => b.score - a.score || a.person.walkMins - b.person.walkMins);
  const useful = ranked.filter((item) => item.hits.length > 0 && item.score >= 7);
  return (useful.length >= 1 ? useful : ranked.filter((item) => item.hits.length > 0)).slice(0, 6);
}

function facetHits(facet: Facet, words: string[]): number {
  return facet.triggers.reduce((count, trigger) => count + (words.includes(trigger) ? 1 : 0), 0);
}

function personFacetScore(person: Neighbour, facet: Facet): number {
  const hay = blob(person);
  return facet.match.reduce((count, term) => count + (hayHas(hay, term) ? 1 : 0), 0);
}

export function assembleCrew(query: string): CrewPlan {
  const words = tokens(query);
  const direct = new Map<string, number>();
  for (const facet of FACETS) {
    const hits = facetHits(facet, words);
    if (hits > 0) direct.set(facet.id, hits * 2);
  }
  const scores = new Map(direct);
  const broaden = direct.size >= 2 || [...direct.values()].some((score) => score >= 4);
  if (broaden) {
    for (const facet of FACETS) {
      if (!direct.has(facet.id)) continue;
      for (const related of facet.related ?? []) {
        scores.set(related, (scores.get(related) ?? 0) + 1);
      }
    }
  }

  const ordered = FACETS.filter((facet) => (scores.get(facet.id) ?? 0) > 0).sort(
    (a, b) => (scores.get(b.id) ?? 0) - (scores.get(a.id) ?? 0),
  );

  const used = new Set<string>();
  const members: CrewMember[] = [];

  for (const facet of ordered) {
    if (members.length >= 3) break;
    const best = [...NEIGHBOURS]
      .map((person) => ({ person, score: personFacetScore(person, facet) }))
      .filter((item) => item.score > 0 && !used.has(item.person.id))
      .sort((a, b) => b.score - a.score || a.person.walkMins - b.person.walkMins)[0];
    if (!best) continue;
    used.add(best.person.id);
    members.push({
      person: best.person,
      facet: facet.label,
      part: `${facet.label} — ${best.person.role.toLowerCase()}`,
    });
  }

  if (members.length < 2 && words.length >= 4) {
    for (const ranked of rankNeighbours(query)) {
      if (members.length >= 3) break;
      if (used.has(ranked.person.id)) continue;
      if (ranked.hits.length === 0) continue;
      used.add(ranked.person.id);
      members.push({
        person: ranked.person,
        facet: ranked.hits[0] ?? ranked.person.role,
        part: ranked.hits[0] ?? ranked.person.role,
      });
    }
  }

  const title = query.trim()
    ? `A crew for “${query.trim()}”`
    : "A crew, not a single contact";
  const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
  const why =
    members.length >= 2
      ? `${humanJoin(members.map((member) => firstName(member.person.name)))} each bring a different part — ${humanJoin(members.map((member) => lowerFirst(member.facet)))}.`
      : "Relay could not split this into complementary parts yet. Try a more concrete need.";

  return { title, why, members };
}

export function candidateFrom(person: Neighbour) {
  return {
    id: person.id,
    name: person.name,
    role: person.role,
    area: person.area,
    walkMins: person.walkMins,
    skills: person.skills.slice(0, 6),
    services: person.services.slice(0, 4),
    resources: person.resources.slice(0, 4),
    interests: person.interests.slice(0, 4),
  };
}
