import type { PostKind } from "@/lib/types";

type Signal = [RegExp, number];

/**
 * Reads a note and says which of the four things it is.
 * On-device, no key, no network — the same idea as the search: the words decide.
 * A phrase that opens the note ("I can…", "Does anyone…") counts double.
 */
const SIGNALS: Record<PostKind, Signal[]> = {
  request: [
    [/\bneed(s|ed)?\b/i, 2],
    [/\banyone\b/i, 2],
    [/\bcan someone\b/i, 2],
    [/\bdoes anyone\b/i, 2],
    [/\blooking for\b/i, 2],
    [/\bplease\b/i, 2],
    [/\bhelp\b/i, 1],
    [/\bborrow\b/i, 1],
    [/\bfix\b/i, 1],
    [/\brepair\b/i, 1],
    [/\btorn\b/i, 1],
    [/\bbroken\b/i, 1],
    [/\bstuck\b/i, 1],
    [/\bwon'?t\b/i, 1],
    [/\bmissing\b/i, 1],
    [/\bnot working\b/i, 1],
    [/\bwanted\b/i, 1],
  ],
  offer: [
    [/\bi can\b/i, 2],
    [/\bi have\b/i, 2],
    [/\bi will\b/i, 2],
    [/\bi'll\b/i, 2],
    [/\bi'm happy to\b/i, 2],
    [/\boffer(s|ing)?\b/i, 2],
    [/\bspare\b/i, 1],
    [/\bhappy to\b/i, 1],
    [/\bwilling\b/i, 1],
    [/\bfree\b/i, 1],
    [/\bgive away\b/i, 1],
    [/\bplenty\b/i, 1],
    [/\bmore .* than\b/i, 1],
    [/\bbring\b/i, 1],
    [/\bcan lend\b/i, 1],
  ],
  activity: [
    [/\bjoin\b/i, 2],
    [/\bclass(es)?\b/i, 2],
    [/\bwalk\b/i, 2],
    [/\bmeet(ing)?\b/i, 1],
    [/\bgame\b/i, 1],
    [/\breading\b/i, 1],
    [/\bcircle\b/i, 1],
    [/\bclub\b/i, 1],
    [/\bsession\b/i, 1],
    [/\bstretch\b/i, 1],
    [/\bsunday\b/i, 1],
    [/\bsaturday\b/i, 1],
    [/\bmorning\b/i, 1],
    [/\blesson(s)?\b/i, 1],
    [/\bworkshop\b/i, 1],
    [/\bpractice\b/i, 1],
    [/\bplay\b/i, 1],
    [/\bweekend\b/i, 1],
  ],
  collab: [
    [/\btogether\b/i, 2],
    [/\blet'?s\b/i, 2],
    [/\bplan\b/i, 2],
    [/\bblock dinner\b/i, 2],
    [/\bco-?build/i, 2],
    [/\bco-?create/i, 2],
    [/\borganis(e|ing)\b/i, 1],
    [/\borganiz(e|ing)\b/i, 1],
    [/\bteam\b/i, 1],
    [/\bshare the\b/i, 1],
    [/\bjoint(ly)?\b/i, 1],
    [/\bcome together\b/i, 1],
    [/\bpieces\b/i, 1],
  ],
};

const ORDER: PostKind[] = ["request", "offer", "activity", "collab"];

export function detectKind(text: string): PostKind | null {
  const trimmed = text.trim();
  if (trimmed.length < 4) return null;

  let best: PostKind | null = null;
  let bestScore = 0;
  for (const kind of ORDER) {
    const score = SIGNALS[kind].reduce((sum, [pattern, weight]) => sum + (pattern.test(trimmed) ? weight : 0), 0);
    if (score > bestScore) {
      bestScore = score;
      best = kind;
    }
  }
  return bestScore > 0 ? best : null;
}
