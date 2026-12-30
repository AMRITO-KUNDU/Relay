import { createServerFn } from "@tanstack/react-start";

export type NamesResult = { ok: true; names: string[] } | { ok: false };

const cache = new Map<string, { at: number; value: NamesResult }>();
const CACHE_MS = 24 * 60 * 60 * 1000;

/**
 * Fourteen ordinary names that fit the place the person is in — so a neighbour
 * in Lisbon is not called Ananya Sen.
 */
export const localNames = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const raw = (input ?? {}) as { label?: unknown; country?: unknown };
    return {
      label: typeof raw.label === "string" ? raw.label.slice(0, 60) : "",
      country: typeof raw.country === "string" ? raw.country.slice(0, 60) : "",
    };
  })
  .handler(async ({ data }): Promise<NamesResult> => {
    if (data.label.length < 2) return { ok: false };

    const key = `${data.label}|${data.country}`;
    const cached = cache.get(key);
    if (cached && Date.now() - cached.at < CACHE_MS) return cached.value;

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) return { ok: false };

    const where = data.country ? `${data.label}, ${data.country}` : data.label;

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
          temperature: 0.9,
          max_tokens: 400,
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content:
                "You invent ordinary, believable names for people who live in a given place. Use first and last names that are common there, a mix of ages and genders, nothing famous, nothing made up or fantasy.",
            },
            {
              role: "user",
              content: `Place: ${where}

Return JSON: { "names": ["First Last", ...] } with exactly 14 names.`,
            },
          ],
        }),
      });
      if (!response.ok) return { ok: false };

      const body = (await response.json()) as { choices?: { message?: { content?: string } }[] };
      const text = body.choices?.[0]?.message?.content ?? "";
      let parsed: unknown;
      try {
        parsed = JSON.parse(text);
      } catch {
        return { ok: false };
      }
      const list = (parsed as { names?: unknown })?.names;
      if (!Array.isArray(list)) return { ok: false };
      const names = list
        .filter((entry): entry is string => typeof entry === "string")
        .map((entry) => entry.replace(/\s+/g, " ").trim().slice(0, 40))
        .filter((entry) => entry.length >= 3)
        .slice(0, 14);
      if (names.length < 14) return { ok: false };

      const value: NamesResult = { ok: true, names };
      cache.set(key, { at: Date.now(), value });
      return value;
    } catch {
      return { ok: false };
    }
  });
