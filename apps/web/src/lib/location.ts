import { createServerFn } from "@tanstack/react-start";

export type Place = { lat: number; lon: number; label: string; country?: string };

/** Turn coordinates into the name of the area the person is standing in. */
export const reverseGeocode = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const raw = (input ?? {}) as { lat?: unknown; lon?: unknown };
    const lat = typeof raw.lat === "number" ? raw.lat : Number(raw.lat);
    const lon = typeof raw.lon === "number" ? raw.lon : Number(raw.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) throw new Error("No coordinates.");
    return {
      lat: Math.max(-90, Math.min(90, lat)),
      lon: Math.max(-180, Math.min(180, lon)),
    };
  })
  .handler(async ({ data }): Promise<{ ok: boolean; label: string; country: string }> => {
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=14&lat=${data.lat}&lon=${data.lon}`;
      const response = await fetch(url, {
        signal: AbortSignal.timeout(10_000),
        headers: { "User-Agent": "Relay neighbourhood network (https://relay-kappa-jet.vercel.app)" },
      });
      if (!response.ok) return { ok: false, label: "Your area", country: "" };
      const json = (await response.json()) as { address?: Record<string, string> };
      const address = json.address ?? {};
      const label =
        address.suburb ||
        address.neighbourhood ||
        address.city_district ||
        address.city ||
        address.town ||
        address.village ||
        address.county ||
        "Your area";
      return { ok: true, label, country: address.country ?? "" };
    } catch {
      return { ok: false, label: "Your area", country: "" };
    }
  });

/** Name → coordinates, for the fallback when the browser will not share a position. */
export const geocodePlace = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const raw = (input ?? {}) as { name?: unknown };
    return { name: typeof raw.name === "string" ? raw.name.slice(0, 80) : "" };
  })
  .handler(async ({ data }): Promise<{ ok: boolean; lat: number; lon: number; label: string; country: string }> => {
    const empty = { ok: false, lat: 0, lon: 0, label: "", country: "" };
    if (data.name.trim().length < 2) return empty;
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&addressdetails=1&q=${encodeURIComponent(data.name)}`;
      const response = await fetch(url, {
        signal: AbortSignal.timeout(10_000),
        headers: { "User-Agent": "Relay neighbourhood network (https://relay-kappa-jet.vercel.app)" },
      });
      if (!response.ok) return empty;
      const json = (await response.json()) as {
        lat?: string;
        lon?: string;
        address?: Record<string, string>;
      }[];
      const first = json[0];
      if (!first?.lat || !first?.lon) return empty;
      const address = first.address ?? {};
      const label = address.city || address.town || address.village || address.county || data.name;
      return {
        ok: true,
        lat: Number(Number(first.lat).toFixed(5)),
        lon: Number(Number(first.lon).toFixed(5)),
        label,
        country: address.country ?? "",
      };
    } catch {
      return empty;
    }
  });

/**
 * No permission, no problem: read the browser's timezone ("Asia/Kolkata" → Kolkata)
 * and look that place up on the map.
 */
export async function estimatePlace(): Promise<Place | null> {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
    const city = (zone.split("/").pop() ?? "").replace(/_/g, " ").trim();
    if (city.length < 2) return null;
    const found = await geocodePlace({ data: { name: city } });
    if (!found.ok) return null;
    return { lat: found.lat, lon: found.lon, label: found.label || city, country: found.country };
  } catch {
    return null;
  }
}

/** Ask the browser for the person's position. Only called from a tap. */
export function askForPosition(): Promise<{ lat: number; lon: number }> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      reject(new Error("This browser cannot share a location."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) =>
        resolve({
          lat: Number(position.coords.latitude.toFixed(5)),
          lon: Number(position.coords.longitude.toFixed(5)),
        }),
      () => reject(new Error("Location permission was not given.")),
      { enableHighAccuracy: false, timeout: 12_000, maximumAge: 10 * 60 * 1000 },
    );
  });
}
