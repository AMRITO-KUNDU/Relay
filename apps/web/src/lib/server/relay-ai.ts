import { createServerFn } from "@tanstack/react-start";
import type { AiExplanation, AiResult, Fit } from "@/lib/types";

type Candidate = {
  id: string;
  name: string;
  role: string;
  area: string;
  walkMins: number;
  skills: string[];
  services: string[];
  resources: string[];
  interests: string[];
};

const recentCalls: number[] = [];

function allowCall(): boolean {
  const now = Date.now();
  while (recentCalls.length > 0 && now - (recentCalls[0] ?? 0) > 60_000) recentCalls.shift();
  if (recentCalls.length >= 8) return false;
  recentCalls.push(now);
  return true;
}

function asFit(value: unknown): Fit {
  return value === "strong" || value === "good" || value === "possible" ? value : "good";
}

function parseExplanation(text: string, allowed: Set<string>): AiExplanation | null {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = fenced?.[1] ?? trimmed;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object") return null;
  const record = parsed as Record<string, unknown>;
  const matches = Array.isArray(record.matches) ? record.matches : [];
  const cleanMatches = matches
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const row = item as Record<string, unknown>;
      const id = typeof row.id === "string" ? row.id : "";
      const why = typeof row.why === "string" ? row.why.trim() : "";
      if (!allowed.has(id) || !why) return null;
      return { id, why: why.slice(0, 420), fit: asFit(row.fit) };
    })
    .filter((item): item is AiExplanation["matches"][number] => item !== null)
    .slice(0, 6);

  const crewRaw = record.crew;
  let crew: AiExplanation["crew"] = null;
  if (crewRaw && typeof crewRaw === "object") {
    const crewRecord = crewRaw as Record<string, unknown>;
    const members = Array.isArray(crewRecord.members) ? crewRecord.members : [];
    const cleanMembers = members
      .map((item) => {
        if (!item || typeof item !== "object") return null;
        const row = item as Record<string, unknown>;
        const id = typeof row.id === "string" ? row.id : "";
        const part = typeof row.part === "string" ? row.part.trim() : "";
        if (!allowed.has(id) || !part) return null;
        return { id, part: part.slice(0, 120) };
      })
      .filter((item): item is { id: string; part: string } => item !== null)
      .slice(0, 3);
    const seen = new Set<string>();
    const unique = cleanMembers.filter((member) => {
      if (seen.has(member.id)) return false;
      seen.add(member.id);
      return true;
    });
    if (unique.length >= 2) {
      crew = {
        title: typeof crewRecord.title === "string" ? crewRecord.title.slice(0, 120) : "A small crew",
        why: typeof crewRecord.why === "string" ? crewRecord.why.slice(0, 500) : "",
        members: unique,
      };
    }
  }

  const refinements = Array.isArray(record.refinements)
    ? record.refinements
        .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
        .map((item) => item.trim().slice(0, 80))
        .slice(0, 3)
    : [];

  return {
    summary: typeof record.summary === "string" ? record.summary.slice(0, 320) : "",
    refinements,
    matches: cleanMatches,
    crew,
  };
}

export const explainMatch = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    if (!input || typeof input !== "object") throw new Error("Describe a need first.");
    const raw = input as { query?: unknown; candidates?: unknown };
    const query = typeof raw.query === "string" ? raw.query.trim().slice(0, 400) : "";
    if (query.length < 2) throw new Error("Describe a need in a few words.");
    const list = Array.isArray(raw.candidates) ? raw.candidates.slice(0, 8) : [];
    const candidates: Candidate[] = list.map((item) => {
      const row = (item ?? {}) as Record<string, unknown>;
      const words = (value: unknown, max: number) =>
        (Array.isArray(value) ? value : [])
          .filter((entry): entry is string => typeof entry === "string")
          .slice(0, max)
          .map((entry) => entry.slice(0, 60));
      return {
        id: typeof row.id === "string" ? row.id.slice(0, 40) : "",
        name: typeof row.name === "string" ? row.name.slice(0, 80) : "",
        role: typeof row.role === "string" ? row.role.slice(0, 80) : "",
        area: typeof row.area === "string" ? row.area.slice(0, 80) : "",
        walkMins: typeof row.walkMins === "number" ? row.walkMins : 0,
        skills: words(row.skills, 6),
        services: words(row.services, 4),
        resources: words(row.resources, 4),
        interests: words(row.interests, 4),
      };
    }).filter((candidate) => candidate.id && candidate.name);
    return { query, candidates };
  })
  .handler(async ({ data }): Promise<AiResult> => {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return { ok: false, error: "Relay’s model isn’t available here. On-device matches still work." };
    }
    if (!allowCall()) {
      return { ok: false, error: "Relay is pausing briefly so this demo doesn’t over-ask. On-device matches still stand." };
    }

    const allowed = new Set(data.candidates.map((candidate) => candidate.id));
    const roster = data.candidates
      .map(
        (candidate) =>
          `- ${candidate.id}: ${candidate.name}, ${candidate.role}, around ${candidate.area}, ${candidate.walkMins} min walk. Skills: ${candidate.skills.join(", ")}. Offers: ${candidate.services.join(", ")}. Has: ${candidate.resources.join(", ")}.`,
      )
      .join("\n");

    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        signal: AbortSignal.timeout(20_000),
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "openai/gpt-oss-120b",
          temperature: 0.3,
          max_tokens: 700,
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content:
                "You are Relay, a calm neighbourhood matchmaker. Write short, specific, warm reasons. Never invent people, skills, or street addresses. Use only the candidate ids provided. Areas and walk times are already approximate — do not make them more precise. These neighbours are a fictional demo.",
            },
            {
              role: "user",
              content: `Need: ${data.query}

Candidates:
${roster}

Return JSON:
{
  "summary": "one sentence on how to read these matches",
  "refinements": ["three short follow-up needs, each under 8 words"],
  "matches": [{ "id": "candidate id", "why": "two sentences max, concrete", "fit": "strong" }],
  "crew": {
    "title": "short title",
    "why": "why these people together, two sentences max",
    "members": [{ "id": "candidate id", "part": "what they contribute, under 12 words" }]
  }
}
Order matches best-first, 3 to 5 of them. The crew is 2 or 3 different people. fit is strong, good, or possible.`,
            },
          ],
        }),
      });

      if (!response.ok) {
        console.error("relay ai status", response.status);
        return { ok: false, error: "Relay couldn’t write a note just now. On-device matches still stand." };
      }

      const body = (await response.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const text = body.choices?.[0]?.message?.content ?? "";
      const explanation = parseExplanation(text, allowed);
      if (!explanation) {
        return { ok: false, error: "Relay’s note didn’t come back cleanly. On-device matches still stand." };
      }
      return { ok: true, explanation };
    } catch (error) {
      console.error("relay ai failed", error instanceof Error ? error.name : "error");
      return { ok: false, error: "Relay couldn’t be reached. On-device matches still stand." };
    }
  });

type NeighbourCard = {
  name: string;
  role: string;
  area: string;
  walkMins: number;
  skills: string[];
  services: string[];
  resources: string[];
};

/** The reply to a message you sent, written in the neighbour's own voice from their card. */
export const neighbourReply = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const raw = (input ?? {}) as { person?: unknown; messages?: unknown };
    const row = (raw.person ?? {}) as Record<string, unknown>;
    const words = (value: unknown, max: number) =>
      (Array.isArray(value) ? value : [])
        .filter((entry): entry is string => typeof entry === "string")
        .slice(0, max)
        .map((entry) => entry.slice(0, 60));
    const person: NeighbourCard = {
      name: typeof row.name === "string" ? row.name.slice(0, 60) : "",
      role: typeof row.role === "string" ? row.role.slice(0, 80) : "",
      area: typeof row.area === "string" ? row.area.slice(0, 60) : "",
      walkMins: typeof row.walkMins === "number" ? row.walkMins : 0,
      skills: words(row.skills, 6),
      services: words(row.services, 4),
      resources: words(row.resources, 4),
    };
    const list = Array.isArray(raw.messages) ? raw.messages.slice(-8) : [];
    const messages = list
      .map((entry) => {
        const m = (entry ?? {}) as Record<string, unknown>;
        return {
          from: m.from === "them" ? ("them" as const) : ("me" as const),
          text: typeof m.text === "string" ? m.text.slice(0, 400) : "",
        };
      })
      .filter((m) => m.text.trim().length > 0);
    return { person, messages };
  })
  .handler(async ({ data }): Promise<{ ok: true; text: string } | { ok: false }> => {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey || data.person.name.length < 2 || data.messages.length === 0) return { ok: false };
    if (!allowCall()) return { ok: false };

    const person = data.person;
    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        signal: AbortSignal.timeout(15_000),
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "openai/gpt-oss-120b",
          temperature: 0.7,
          max_tokens: 160,
          messages: [
            {
              role: "system",
              content: `You are ${person.name}, a neighbour in a local help network called Relay, replying in a chat.
About you: ${person.role}. Skills: ${person.skills.join(", ") || "none listed"}. Offers: ${person.services.join(", ") || "none listed"}. Has: ${person.resources.join(", ") || "none listed"}. You live ${person.area || "nearby"}, about ${person.walkMins} minutes on foot from the person you are talking to.
Write 1 or 2 short sentences, in the first person, warm and concrete, in the voice of a busy neighbour. Ask a clarifying question or offer a time to meet. Never invent prices, phone numbers or street addresses, never mention being an AI or a model, no emojis, plain text only.`,
            },
            ...data.messages.map((m) => ({ role: m.from === "me" ? "user" : "assistant", content: m.text })),
          ],
        }),
      });
      if (!response.ok) return { ok: false };
      const body = (await response.json()) as { choices?: { message?: { content?: string } }[] };
      const text = (body.choices?.[0]?.message?.content ?? "").trim();
      if (!text) return { ok: false };
      return { ok: true, text: text.slice(0, 500) };
    } catch {
      return { ok: false };
    }
  });
