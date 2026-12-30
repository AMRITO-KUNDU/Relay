import type { Neighbour } from "@/lib/types";
import { STORE_KEY } from "@/lib/storage-key";

export const NEIGHBOURS: Neighbour[] = [
  {
    id: "ananya-sen",
    name: "Ananya Sen",
    role: "Tailor & invisible mending",
    bio: "Ananya takes in shirts, rebuilds split sleeves, and keeps a tin of matching thread by the machine. She prefers small jobs she can finish in an evening.",
    skills: ["Invisible mending", "Sleeve repairs", "Alterations", "Embroidery"],
    interests: ["Textiles", "Old films", "Street markets"],
    services: ["Mend a torn sleeve", "Take in a shirt", "Replace buttons and hems"],
    resources: ["Sewing machine", "Matching thread", "Spare buttons"],
    area: "Two lanes over",
    walkMins: 6,
    availability: "Weekday evenings, Saturday morning",
    weekend: true,
  },
  {
    id: "rina-dutta",
    name: "Rina Dutta",
    role: "Cloth, thread & haberdashery",
    bio: "Rina knows which stalls in the old market still sell the right cotton, and she keeps leftover thread in labelled jars. She will not sew the garment — she will find the cloth that lets someone else finish it.",
    skills: ["Fabric matching", "Haberdashery", "Sourcing cloth"],
    interests: ["Weaving", "Colour", "Market mornings"],
    services: ["Match thread to a torn shirt", "Find a cotton patch", "Advise on a zipper or button"],
    resources: ["Jars of thread", "Cotton offcuts", "Button tin"],
    area: "Near the market",
    walkMins: 11,
    availability: "Most mornings before noon",
    weekend: true,
  },
  {
    id: "meera-iyer",
    name: "Meera Iyer",
    role: "Home cook for shared tables",
    bio: "Meera cooks home-style food for small gatherings, not restaurants. She is calm with a dozen people and precise about what the kitchen needs before she says yes.",
    skills: ["Home cooking", "Meal planning", "Vegetarian menus"],
    interests: ["Recipes", "Hostels of friends", "Rainy-day dals"],
    services: ["Cook for a block dinner", "Plan a shared meal", "Teach one dish"],
    resources: ["Large pots", "Extra serving dishes"],
    area: "Near the market",
    walkMins: 14,
    availability: "Thursday and Sunday evenings",
    weekend: true,
  },
  {
    id: "leela-bose",
    name: "Leela Bose",
    role: "Gardener with a courtyard",
    bio: "Leela keeps a courtyard garden that can seat about twelve. She does not cook, but she will host if someone else brings the meal and the neighbours keep it kind.",
    skills: ["Courtyard hosting", "Container gardening", "Compost"],
    interests: ["Trees", "Birds", "Monsoon planting"],
    services: ["Lend the courtyard for a gathering", "Help start a balcony garden"],
    resources: ["Courtyard that seats twelve", "Extra chairs", "Mango tree"],
    area: "By the main road",
    walkMins: 9,
    availability: "Weekends, late afternoon",
    weekend: true,
  },
  {
    id: "rohan-das",
    name: "Rohan Das",
    role: "Guitar, quietly",
    bio: "Rohan teaches guitar to adults who stopped being embarrassed, and he will play a short set if the gathering stays small. He brings one speaker, not a sound system.",
    skills: ["Guitar", "Beginner lessons", "Small sets"],
    interests: ["Records", "Evening walks", "Rabindra Sangeet"],
    services: ["Play at a small gathering", "First guitar lesson"],
    resources: ["Acoustic guitar", "A small speaker"],
    area: "Around the corner",
    walkMins: 8,
    availability: "Evenings after seven",
    weekend: true,
  },
  {
    id: "kabir-ahmed",
    name: "Kabir Ahmed",
    role: "Phones, laptops & charging faults",
    bio: "Kabir fixes laptops and phones from a tidy desk near the market. Charging ports and tired batteries are most of his week. He will say when a job is not worth the money.",
    skills: ["Laptop repair", "Charging ports", "Battery swaps", "Phone screens"],
    interests: ["Cricket on the radio", "Old hardware", "Tea"],
    services: ["Diagnose a laptop that will not charge", "Replace a battery", "Look at a cracked phone"],
    resources: ["Spare chargers", "Basic parts", "Loaner cable"],
    area: "Five minutes on foot",
    walkMins: 12,
    availability: "Tuesday to Saturday, daytime",
    weekend: true,
  },
  {
    id: "imran-sheikh",
    name: "Imran Sheikh",
    role: "Electrician for small jobs",
    bio: "Imran does fans, lights, and doubtful sockets — the jobs too small for a contractor and too risky to ignore. He will not open a laptop, but he will tell you if the wall is the problem.",
    skills: ["Electrical work", "Fans and lights", "Socket checks"],
    interests: ["Football", "Night radio", "Street food"],
    services: ["Check a dead socket", "Replace a fan regulator", "Fit a safer plug point"],
    resources: ["Hand tools", "Common switches"],
    area: "Across the park",
    walkMins: 16,
    availability: "Mornings, most weekdays",
    weekend: false,
  },
  {
    id: "priya-mukherjee",
    name: "Priya Mukherjee",
    role: "Languages & a quiet table",
    bio: "Priya swaps conversation in English, French and Spanish, and she keeps a quiet table with a plug for neighbours who need an hour of calm. She is not a technician.",
    skills: ["English conversation", "French", "Spanish"],
    interests: ["Poetry", "Translation", "Lake walks"],
    services: ["Language exchange hour", "Lend a quiet table for a call"],
    resources: ["Quiet table with a plug", "Afternoon shade"],
    area: "Two lanes over",
    walkMins: 5,
    availability: "Weekday afternoons",
    weekend: false,
  },
  {
    id: "nisha-roy",
    name: "Nisha Roy",
    role: "Morning movement",
    bio: "Nisha leads a short, unfancy stretch in the local park. Twenty minutes, no experience, shoes optional. She is looking for neighbours who will actually show up.",
    skills: ["Yoga", "Breath work", "Beginner-friendly sessions"],
    interests: ["Dawn", "Herbs", "Long letters"],
    services: ["Morning stretch session", "A private first session"],
    resources: ["Two spare mats"],
    area: "Two lanes over",
    walkMins: 7,
    availability: "Sunrise and Sunday morning",
    weekend: true,
  },
  {
    id: "tara-fernandes",
    name: "Tara Fernandes",
    role: "Books & a reading circle",
    bio: "Tara sells second-hand books and hosts a small circle in the park on Sundays. She would rather you listen the first time than perform a opinion.",
    skills: ["Books", "Reading circles", "Second-hand finds"],
    interests: ["Essays", "Cities", "Fruit"],
    services: ["Suggest a book", "Hold a place at Sunday circle"],
    resources: ["A shelf of duplicates", "A shady spot by the lake"],
    area: "Near the market",
    walkMins: 13,
    availability: "Afternoons, Sunday circle",
    weekend: true,
  },
  {
    id: "sameer-jain",
    name: "Sameer Jain",
    role: "Baker with extra loaves",
    bio: "Sameer bakes sourdough for his building and usually has one loaf too many on Thursdays. He will bring bread to a gathering. He will not cook the rest of the meal.",
    skills: ["Sourdough", "Baking", "Sharing loaves"],
    interests: ["Fermentation", "Early ovens", "Jazz"],
    services: ["Extra loaf on Thursdays", "Bread for a gathering"],
    resources: ["Home oven", "A starter he will share"],
    area: "Behind the school",
    walkMins: 15,
    availability: "Thursday bake, weekend mornings",
    weekend: true,
  },
  {
    id: "vikram-sethi",
    name: "Vikram Sethi",
    role: "Tenant questions, plainly",
    bio: "Vikram is a lawyer who keeps one evening a week for neighbours with rent, deposit, and notice worries. He explains the next step. He does not take the case unless you both decide to.",
    skills: ["Tenant advice", "Reading a lease", "Deposit disputes"],
    interests: ["Civic records", "Chess", "Filter coffee"],
    services: ["Look over a rent notice", "Explain a deposit dispute"],
    resources: ["Evening clinic hour", "A checklist for tenants"],
    area: "Two lanes over",
    walkMins: 10,
    availability: "Wednesday evenings",
    weekend: false,
  },
  {
    id: "arjun-malhotra",
    name: "Arjun Malhotra",
    role: "Carpenter for small furniture",
    bio: "Arjun builds shelves, mends chairs, and will come look before he quotes. He works slowly and leaves the floor cleaner than he found it.",
    skills: ["Carpentry", "Shelves", "Chair repairs"],
    interests: ["Timber", "Maps", "Test cricket"],
    services: ["Mend a chair", "Put up a shelf", "Look at a wobbly table"],
    resources: ["Hand tools", "Offcuts of teak and pine"],
    area: "Near the market",
    walkMins: 18,
    availability: "Weekdays by arrangement",
    weekend: false,
  },
  {
    id: "ayesha-rahman",
    name: "Ayesha Rahman",
    role: "Childcare swaps",
    bio: "Ayesha organises after-school swaps among parents who already know each other. She is careful about who joins, and she says so before anyone relies on it.",
    skills: ["Childcare swaps", "After-school hours", "School-run backup"],
    interests: ["Picture books", "Parks", "Cooking with children"],
    services: ["Backup school run", "Two-hour after-school swap"],
    resources: ["A known parent circle", "Books and floor space"],
    area: "Across the park",
    walkMins: 19,
    availability: "Weekday school hours",
    weekend: false,
  },
];

export function neighbourById(id: string): Neighbour | undefined {
  return NEIGHBOURS.find((person) => person.id === id);
}

export function firstName(name: string): string {
  return name.split(" ")[0] ?? name;
}

/** The names as written in this file, so an override can always be undone. */
const ORIGINAL = NEIGHBOURS.map((person) => ({ id: person.id, name: person.name, bio: person.bio }));

/**
 * Swap the roster's names for ones that fit the place the person is in.
 * The bio opens with the first name, so that word is swapped too.
 */
export function applyNameOverrides(map: Record<string, string> | null) {
  for (const person of NEIGHBOURS) {
    const original = ORIGINAL.find((entry) => entry.id === person.id);
    if (!original) continue;
    const next = map?.[person.id];
    if (!next) {
      person.name = original.name;
      person.bio = original.bio;
      continue;
    }
    const oldFirst = original.name.split(" ")[0] ?? "";
    const newFirst = next.split(" ")[0] ?? next;
    person.name = next;
    person.bio = original.bio.startsWith(oldFirst)
      ? `${newFirst}${original.bio.slice(oldFirst.length)}`
      : original.bio;
  }
}

// Names written for the person's own place are applied before the first paint.
try {
  if (typeof localStorage !== "undefined") {
    const raw = localStorage.getItem(STORE_KEY);
    const map = raw ? (JSON.parse(raw) as { state?: { localNames?: Record<string, string> | null } })?.state?.localNames : null;
    if (map) applyNameOverrides(map);
  }
} catch {
  // a corrupt store just means the original names
}
