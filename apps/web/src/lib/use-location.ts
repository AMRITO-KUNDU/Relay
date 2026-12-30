import { useEffect } from "react";
import { askForPosition, estimatePlace, reverseGeocode } from "@/lib/location";
import { applyNameOverrides, NEIGHBOURS } from "@/lib/people";
import { localNames } from "@/lib/server/names";
import { useRelay } from "@/lib/store";

/**
 * Asks the browser for the position on the first visit — no button to press.
 * If the answer is no, the timezone names a city and the map does the rest.
 */
export function useAutoLocation() {
  const hydrated = useRelay((state) => state.hydrated);
  const place = useRelay((state) => state.place);
  const locationTried = useRelay((state) => state.locationTried);
  const setPlace = useRelay((state) => state.setPlace);
  const setLocationTried = useRelay((state) => state.setLocationTried);

  useEffect(() => {
    if (!hydrated || place || locationTried) return;
    setLocationTried(true);
    let alive = true;
    void (async () => {
      try {
        const position = await askForPosition();
        const geo = await reverseGeocode({ data: position });
        if (!alive) return;
        setPlace({ ...position, label: geo.ok ? geo.label : "Your area", country: geo.country });
      } catch {
        const estimated = await estimatePlace();
        if (alive && estimated) setPlace(estimated);
      }
    })();
    return () => {
      alive = false;
    };
  }, [hydrated, place, locationTried, setPlace, setLocationTried]);
}

/** Writes the roster's names for the place the person is in, once per place. */
export function useLocalNames() {
  const hydrated = useRelay((state) => state.hydrated);
  const place = useRelay((state) => state.place);
  const localNamesFor = useRelay((state) => state.localNamesFor);
  const setLocalNames = useRelay((state) => state.setLocalNames);

  useEffect(() => {
    if (!hydrated || !place) return;
    if (localNamesFor === place.label) return;
    let alive = true;
    void (async () => {
      const result = await localNames({ data: { label: place.label, country: place.country ?? "" } });
      if (!alive || !result.ok) return;
      const map: Record<string, string> = {};
      NEIGHBOURS.forEach((person, index) => {
        const name = result.names[index];
        if (name) map[person.id] = name;
      });
      setLocalNames(place.label, map);
      applyNameOverrides(map);
      // the roster is a plain array, so a reload is what redraws every screen with the new names
      window.location.reload();
    })();
    return () => {
      alive = false;
    };
  }, [hydrated, place, localNamesFor, setLocalNames]);
}
