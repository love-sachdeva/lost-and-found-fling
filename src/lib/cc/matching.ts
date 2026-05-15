import type { Item } from "./types";
import { imageSimilarityScore } from "./image";

const SYNONYMS: Record<string, string[]> = {
  bottle: ["bottle", "water bottle", "flask", "sipper", "milton"],
  wallet: ["wallet", "purse", "card holder"],
  id: ["id", "id card", "student id", "college id", "identity card"],
  airpods: ["airpods", "earbuds", "earphones", "buds"],
  charger: ["charger", "adapter", "type-c", "cable"],
  keys: ["keys", "keychain", "key"],
  bag: ["bag", "backpack", "laptop bag"],
  calculator: ["calculator", "casio"],
  notebook: ["notebook", "notes", "diary"],
  watch: ["watch", "wristwatch"],
};

function expand(text: string): Set<string> {
  const words = text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  const out = new Set<string>(words);
  for (const w of words) {
    for (const syns of Object.values(SYNONYMS)) {
      if (syns.some((s) => s.includes(w) || w.includes(s))) {
        syns.forEach((s) => s.split(" ").forEach((p) => out.add(p)));
      }
    }
  }
  return out;
}

export function scoreMatch(lost: Item, found: Item): number {
  if (lost.type === found.type) return 0;
  let score = 0;
  if (lost.category.toLowerCase() === found.category.toLowerCase()) score += 25;
  if (lost.color.toLowerCase() === found.color.toLowerCase()) score += 15;

  const lTags = expand([lost.title, lost.description, ...lost.tags].join(" "));
  const fTags = expand([found.title, found.description, ...found.tags].join(" "));
  let overlap = 0;
  lTags.forEach((t) => {
    if (fTags.has(t)) overlap++;
  });
  score += Math.min(15, overlap * 3); // brand/keyword
  score += Math.min(20, overlap * 2); // description similarity

  const locMatch = lost.location
    .toLowerCase()
    .split(/\s+/)
    .some((w) => w.length > 2 && found.location.toLowerCase().includes(w));
  if (locMatch) score += 15;

  const dayDiff =
    Math.abs(new Date(lost.dateTime).getTime() - new Date(found.dateTime).getTime()) /
    (1000 * 60 * 60 * 24);
  if (dayDiff < 1) score += 10;
  else if (dayDiff < 3) score += 6;
  else if (dayDiff < 7) score += 3;

  const imageScore = imageSimilarityScore(lost.imageHash, found.imageHash);
  if (imageScore >= 78) score += 20;
  else if (imageScore >= 62) score += 12;
  else if (imageScore >= 50) score += 6;

  return Math.min(100, score);
}

export function matchLabel(score: number): string | null {
  if (score >= 85) return "Strong Catch";
  if (score >= 65) return "Possible Catch";
  if (score >= 45) return "Maybe Catch";
  return null;
}

export function bestMatchFor(item: Item, all: Item[]): { item: Item; score: number } | null {
  const candidates = all.filter((x) => x.id !== item.id && x.type !== item.type);
  let best: { item: Item; score: number } | null = null;
  for (const c of candidates) {
    const lost = item.type === "lost" ? item : c;
    const found = item.type === "found" ? item : c;
    const s = scoreMatch(lost, found);
    if (!best || s > best.score) best = { item: c, score: s };
  }
  if (best && best.score >= 45) return best;
  return null;
}
