import { useState } from "react";
import { MapPin } from "lucide-react";
import { askForPosition, reverseGeocode } from "@/lib/location";
import { useRelay } from "@/lib/store";
import { cn } from "@/lib/utils";

/** The area the app is working from — real coordinates, asked for on a tap. */
export function LocationChip({ className }: { className?: string }) {
  const place = useRelay((state) => state.place);
  const setPlace = useRelay((state) => state.setPlace);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function locate() {
    setBusy(true);
    setError(null);
    try {
      const position = await askForPosition();
      const geo = await reverseGeocode({ data: position });
      setPlace({ ...position, label: geo.ok ? geo.label : "Your area", country: geo.country });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not get your location.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <button
        type="button"
        onClick={locate}
        aria-label={place ? `Your area is ${place.label}. Use my location again` : "Use my location"}
        className="press inline-flex min-h-10 items-center gap-1.5 rounded-full border-thick bg-card px-3 text-xs font-bold uppercase shadow-hard-sm"
      >
        <MapPin className="size-4" aria-hidden="true" />
        {busy ? "Locating…" : place ? place.label : "Use my location"}
      </button>
      {error ? <span className="text-xs font-bold">{error}</span> : null}
    </span>
  );
}
