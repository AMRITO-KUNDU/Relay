import { createServerFn } from "@tanstack/react-start";

export type Place = { lat: number; lon: number; label: string };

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
  .handler(async ({ data }): Promise<{ ok: boolean; label: string }> => {
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=14&lat=${data.lat}&lon=${data.lon}`;
      const response = await fetch(url, {
        signal: AbortSignal.timeout(10_000),
        headers: { "User-Agent": "Relay neighbourhood network (https://relay-kappa-jet.vercel.app)" },
      });
      if (!response.ok) return { ok: false, label: "Your area" };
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
      return { ok: true, label };
    } catch {
      return { ok: false, label: "Your area" };
    }
  });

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
