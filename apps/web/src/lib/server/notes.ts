import { createServerFn } from "@tanstack/react-start";

export type MapNote = {
  id: number;
  text: string;
  at: number;
  replies: number;
  status: string;
  url: string;
};

export type NotesResult = { ok: true; notes: MapNote[] } | { ok: false; error: string };

/** How far around the person to look for notes, in degrees (~1.3 km each way). */
const SPAN = 0.012;
const CACHE_MS = 5 * 60 * 1000;

type NoteFeature = {
  geometry?: { coordinates?: [number, number] };
  properties?: {
    id?: number;
    date_created?: string;
    status?: string;
    comments?: { text?: string; date?: string; action?: string }[];
  };
};

const cache = new Map<string, { at: number; value: NotesResult }>();

/**
 * Live notes from OpenStreetMap: what people have left on the map around here,
 * newest first. No key, ODbL, refreshed on every request.
 */
export const nearbyNotes = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const raw = (input ?? {}) as { lat?: unknown; lon?: unknown };
    const lat = typeof raw.lat === "number" ? raw.lat : Number(raw.lat);
    const lon = typeof raw.lon === "number" ? raw.lon : Number(raw.lon);
    const hasPosition = Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
    return { lat: hasPosition ? lat : null, lon: hasPosition ? lon : null };
  })
  .handler(async ({ data }): Promise<NotesResult> => {
    if (data.lat === null || data.lon === null) {
      return { ok: false, error: "Turn on your location to see notes near you." };
    }

    const cacheKey = `${data.lat.toFixed(3)},${data.lon.toFixed(3)}`;
    const cached = cache.get(cacheKey);
    if (cached && Date.now() - cached.at < CACHE_MS) return cached.value;

    const bbox = [data.lon - SPAN, data.lat - SPAN, data.lon + SPAN, data.lat + SPAN]
      .map((value) => value.toFixed(5))
      .join(",");
    const url = `https://api.openstreetmap.org/api/0.6/notes.json?bbox=${bbox}&limit=25&closed=7`;

    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(12_000),
        headers: { "User-Agent": "Relay neighbourhood network (https://relay-kappa-jet.vercel.app)" },
      });
      if (!response.ok) return { ok: false, error: "OpenStreetMap did not answer just now." };

      const json = (await response.json()) as { features?: NoteFeature[] };
      const notes: MapNote[] = [];
      for (const feature of json.features ?? []) {
        const props = feature.properties ?? {};
        const id = typeof props.id === "number" ? props.id : 0;
        const comments = Array.isArray(props.comments) ? props.comments : [];
        const first = comments[0]?.text ?? "";
        const text = first.replace(/\s+/g, " ").trim().slice(0, 180);
        if (!id || text.length < 4) continue;
        const at = props.date_created ? Date.parse(props.date_created.replace(" UTC", "Z").replace(" ", "T")) : NaN;
        notes.push({
          id,
          text,
          at: Number.isFinite(at) ? at : Date.now(),
          replies: Math.max(0, comments.length - 1),
          status: props.status === "closed" ? "closed" : "open",
          url: `https://www.openstreetmap.org/note/${id}`,
        });
      }

      const value: NotesResult = { ok: true, notes: notes.slice(0, 6) };
      cache.set(cacheKey, { at: Date.now(), value });
      return value;
    } catch {
      return { ok: false, error: "OpenStreetMap is out of reach right now." };
    }
  });
