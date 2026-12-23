import { assembleCrew, candidateFrom, rankNeighbours } from "@/lib/match";
import { explainMatch } from "@/lib/server/relay-ai";
import { normQuery, useRelay } from "@/lib/store";

const inflight = new Set<string>();

export async function askRelay(query: string) {
  const key = normQuery(query);
  if (key.length < 2) return;
  const state = useRelay.getState();
  if (state.aiByQuery[key] || inflight.has(key)) return;

  const ranked = rankNeighbours(query);
  const crew = assembleCrew(query);
  const seen = new Set<string>();
  const people = [...crew.members.map((member) => member.person), ...ranked.map((item) => item.person)]
    .filter((person) => {
      if (seen.has(person.id)) return false;
      seen.add(person.id);
      return true;
    })
    .slice(0, 8);

  inflight.add(key);
  state.setAiStatus(key, "loading");
  try {
    const result = await explainMatch({
      data: { query: query.trim(), candidates: people.map(candidateFrom) },
    });
    if (result.ok) useRelay.getState().saveAi(key, result.explanation);
    else useRelay.getState().setAiStatus(key, "error", result.error);
  } catch {
    useRelay.getState().setAiStatus(key, "error", "Relay couldn’t be reached. On-device matches still stand.");
  } finally {
    inflight.delete(key);
  }
}

type MatchNavigate = (opts: { to: "/match"; search: { q: string } }) => unknown;

export function openMatch(query: string, navigate: MatchNavigate, ask: boolean) {
  const q = query.trim();
  if (q.length < 2) return;
  navigate({ to: "/match", search: { q } });
  if (ask) void askRelay(q);
}
