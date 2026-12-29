import { createServerFn } from "@tanstack/react-start";

export type RealPlace = {
  id: string;
  name: string;
  kind: string;
  area: string;
  metres: number;
  walkMins: number;
  osmUrl: string;
};

export type PlacesResult =
  | { ok: true; places: RealPlace[]; label: string }
  | { ok: false; error: string };

const RADIUS_M = 2000;

const KIND_LABEL: Record<string, string> = {
  tailor: "Tailor",
  clothes: "Clothes shop",
  electronics: "Electronics",
  mobile_phone: "Phone shop",
  computer: "Computer shop",
  electronics_repair: "Repair shop",
  restaurant: "Restaurant",
  bakery: "Bakery",
  confectionery: "Sweet shop",
  cafe: "Cafe",
  books: "Bookshop",
  library: "Library",
  grocery: "Grocery",
  supermarket: "Supermarket",
  convenience: "Corner shop",
  hairdresser: "Hair salon",
  florist: "Florist",
  garden_centre: "Garden centre",
  pharmacy: "Pharmacy",
  clinic: "Clinic",
  community_centre: "Community centre",
  park: "Park",
  fitness_centre: "Gym",
  sports_centre: "Sports centre",
};

type Rule = { match: RegExp; label: string; tags: string[] };

/** Need in words → the OpenStreetMap tags that answer it. */
const RULES: Rule[] = [
  {
    match: /shirt|sleeve|tear|torn|stitch|tailor|sew|hem|zip|button|mend|cloth/i,
    label: "Clothes and tailoring",
    tags: ['nwr["shop"="tailor"]', 'nwr["craft"="tailor"]', 'nwr["shop"="clothes"]'],
  },
  {
    match: /laptop|phone|charge|charger|repair|screen|battery|electronic|computer/i,
    label: "Repair and electronics",
    tags: [
      'nwr["shop"="electronics"]',
      'nwr["shop"="mobile_phone"]',
      'nwr["shop"="computer"]',
      'nwr["craft"="electronics_repair"]',
    ],
  },
  {
    match: /dinner|food|cook|meal|eat|restaurant|snack|lunch|breakfast|party/i,
    label: "Food and drink",
    tags: [
      'nwr["amenity"="restaurant"]',
      'nwr["shop"="bakery"]',
      'nwr["shop"="confectionery"]',
      'nwr["amenity"="cafe"]',
    ],
  },
  {
    match: /book|read|library|study|exam|notes/i,
    label: "Books and study",
    tags: ['nwr["shop"="books"]', 'nwr["amenity"="library"]'],
  },
  {
    match: /grocery|groceries|vegetable|milk|kitchen|daily/i,
    label: "Groceries",
    tags: ['nwr["shop"="grocery"]', 'nwr["shop"="supermarket"]', 'nwr["shop"="convenience"]'],
  },
  {
    match: /hair|haircut|salon|barber|trim/i,
    label: "Hair",
    tags: ['nwr["shop"="hairdresser"]'],
  },
  {
    match: /flower|plant|garden|bouquet|pot/i,
    label: "Plants and flowers",
    tags: ['nwr["shop"="florist"]', 'nwr["shop"="garden_centre"]'],
  },
  {
    match: /medicine|pharmacy|chemist|tablet|fever|doctor/i,
    label: "Pharmacy",
    tags: ['nwr["amenity"="pharmacy"]'],
  },
];

const FALLBACK_TAGS = ['nwr["shop"="clothes"]', 'nwr["shop"="electronics"]', 'nwr["shop"="books"]'];

function metresBetween(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const R = 6371000;
  const dLat = ((bLat - aLat) * Math.PI) / 180;
  const dLon = ((bLon - aLon) * Math.PI) / 180;
  const lat1 = (aLat * Math.PI) / 180;
  const lat2 = (bLat * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

type OverpassElement = {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
};

const cache = new Map<string, { at: number; value: PlacesResult }>();
const CACHE_MS = 10 * 60 * 1000;

export const nearbyPlaces = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const raw = (input ?? {}) as { query?: unknown; lat?: unknown; lon?: unknown };
    const query = typeof raw.query === "string" ? raw.query.trim().slice(0, 200) : "";
    const lat = typeof raw.lat === "number" ? raw.lat : Number(raw.lat);
    const lon = typeof raw.lon === "number" ? raw.lon : Number(raw.lon);
    const hasPosition = Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
    return { query, lat: hasPosition ? lat : null, lon: hasPosition ? lon : null };
  })
  .handler(async ({ data }): Promise<PlacesResult> => {
    if (data.query.length < 2) return { ok: false, error: "Describe a need first." };
    if (data.lat === null || data.lon === null) {
      return { ok: false, error: "Turn on your location to see real places nearby." };
    }

    const hit = RULES.find((rule) => rule.match.test(data.query));
    const tags = hit ? hit.tags : FALLBACK_TAGS;
    const label = hit ? hit.label : "Shops nearby";

    const cacheKey = `${tags.join("|")}@${data.lat.toFixed(2)},${data.lon.toFixed(2)}`;
    const cached = cache.get(cacheKey);
    if (cached && Date.now() - cached.at < CACHE_MS) return cached.value;

    const body = tags
      .map((tag) => `${tag}(around:${RADIUS_M},${data.lat},${data.lon});`)
      .join("");
    const ql = `[out:json][timeout:20];(${body});out center 24;`;

    try {
      const response = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST",
        signal: AbortSignal.timeout(18_000),
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "User-Agent": "Relay neighbourhood demo (https://relay-kappa-jet.vercel.app)",
        },
        body: new URLSearchParams({ data: ql }).toString(),
      });
      if (!response.ok) return { ok: false, error: "The map service did not answer just now." };

      const json = (await response.json()) as { elements?: OverpassElement[] };
      const seen = new Set<string>();
      const places: RealPlace[] = [];

      for (const element of json.elements ?? []) {
        const tagsIn = element.tags ?? {};
        const name = (tagsIn.name ?? "").trim();
        if (!name) continue;
        const lat = element.lat ?? element.center?.lat;
        const lon = element.lon ?? element.center?.lon;
        if (typeof lat !== "number" || typeof lon !== "number") continue;

        const key = name.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);

        const kindKey = tagsIn.shop ?? tagsIn.amenity ?? tagsIn.craft ?? "";
        const metres = Math.round(metresBetween(data.lat, data.lon, lat, lon));
        places.push({
          id: `${element.type}/${element.id}`,
          name: name.slice(0, 80),
          kind: KIND_LABEL[kindKey] ?? "Place",
          area: (tagsIn["addr:street"] ?? tagsIn["addr:suburb"] ?? "Nearby").slice(0, 60),
          metres,
          walkMins: Math.max(1, Math.round(metres / 80)),
          osmUrl: `https://www.openstreetmap.org/${element.type}/${element.id}`,
        });
      }

      places.sort((a, b) => a.metres - b.metres);
      const value: PlacesResult = { ok: true, places: places.slice(0, 6), label };
      cache.set(cacheKey, { at: Date.now(), value });
      return value;
    } catch {
      return { ok: false, error: "The map service is out of reach right now." };
    }
  });

/** A mixed slice of the neighbourhood: what the map has near you, whatever it is. */
const BOARD_TAGS = [
  'nwr["amenity"~"library|community_centre|cafe|pharmacy|clinic"]',
  'nwr["leisure"~"park|fitness_centre|sports_centre"]',
  'nwr["shop"~"tailor|electronics|books|grocery|clothes"]',
];
const BOARD_RADIUS_M = 1500;

const boardCache = new Map<string, { at: number; value: PlacesResult }>();

export const nearbyBoard = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const raw = (input ?? {}) as { lat?: unknown; lon?: unknown };
    const lat = typeof raw.lat === "number" ? raw.lat : Number(raw.lat);
    const lon = typeof raw.lon === "number" ? raw.lon : Number(raw.lon);
    const hasPosition = Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
    return { lat: hasPosition ? lat : null, lon: hasPosition ? lon : null };
  })
  .handler(async ({ data }): Promise<PlacesResult> => {
    if (data.lat === null || data.lon === null) {
      return { ok: false, error: "Turn on your location to see what is around you." };
    }

    const cacheKey = `${data.lat.toFixed(2)},${data.lon.toFixed(2)}`;
    const cached = boardCache.get(cacheKey);
    if (cached && Date.now() - cached.at < CACHE_MS) return cached.value;

    const body = BOARD_TAGS.map((tag) => `${tag}(around:${BOARD_RADIUS_M},${data.lat},${data.lon});`).join("");
    const ql = `[out:json][timeout:20];(${body});out center 60;`;

    try {
      const response = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST",
        signal: AbortSignal.timeout(18_000),
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "User-Agent": "Relay neighbourhood network (https://relay-kappa-jet.vercel.app)",
        },
        body: new URLSearchParams({ data: ql }).toString(),
      });
      if (!response.ok) return { ok: false, error: "The map service did not answer just now." };

      const json = (await response.json()) as { elements?: OverpassElement[] };
      const seen = new Set<string>();
      const all: RealPlace[] = [];

      for (const element of json.elements ?? []) {
        const tagsIn = element.tags ?? {};
        const name = (tagsIn.name ?? "").trim();
        if (!name) continue;
        const lat = element.lat ?? element.center?.lat;
        const lon = element.lon ?? element.center?.lon;
        if (typeof lat !== "number" || typeof lon !== "number") continue;

        const key = name.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);

        const kindKey = tagsIn.shop ?? tagsIn.amenity ?? tagsIn.leisure ?? "";
        const metres = Math.round(metresBetween(data.lat, data.lon, lat, lon));
        all.push({
          id: `${element.type}/${element.id}`,
          name: name.slice(0, 80),
          kind: KIND_LABEL[kindKey] ?? "Place",
          area: (tagsIn["addr:street"] ?? tagsIn["addr:suburb"] ?? "Nearby").slice(0, 60),
          metres,
          walkMins: Math.max(1, Math.round(metres / 80)),
          osmUrl: `https://www.openstreetmap.org/${element.type}/${element.id}`,
        });
      }

      all.sort((a, b) => a.metres - b.metres);
      // a spread rather than ten chemists: at most two of each kind, ten in all
      const perKind = new Map<string, number>();
      const places: RealPlace[] = [];
      for (const place of all) {
        const used = perKind.get(place.kind) ?? 0;
        if (used >= 2) continue;
        perKind.set(place.kind, used + 1);
        places.push(place);
        if (places.length >= 10) break;
      }

      const value: PlacesResult = { ok: true, places, label: "Around you" };
      boardCache.set(cacheKey, { at: Date.now(), value });
      return value;
    } catch {
      return { ok: false, error: "The map service is out of reach right now." };
    }
  });
