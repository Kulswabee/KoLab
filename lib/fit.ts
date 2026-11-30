import type { Creator, Slot } from "./types";

/**
 * A simple, explainable match score: not a real matching algorithm, just a
 * weighted overlap between what the creator wants and what the slot needs,
 * nudged by their rating and engagement.
 */
const WEIGHTS = {
  categories: 30,
  segments: 25,
  platform: 20,
  styles: 15,
  fee: 10,
};

function overlapScore(wanted: readonly string[], needed: readonly string[]): number {
  if (needed.length === 0) return 1;
  const hits = needed.filter((n) => wanted.includes(n)).length;
  return hits / needed.length;
}

export interface FitReason {
  label: string;
  hit: boolean;
}

export interface Fit {
  score: number;
  reasons: FitReason[];
}

export function fitFor(creator: Creator, slot: Slot): Fit {
  const prefs = creator.prefs;
  // Preferences carry the creator's intent; their profile carries the facts.
  const categories = overlapScore(
    [...prefs.categories, ...creator.categories],
    slot.requirements.categories,
  );
  const segments = overlapScore([...prefs.segments, ...creator.segments], slot.requirements.segments);
  const platform = overlapScore(
    [...prefs.platforms, creator.platform],
    slot.requirements.platforms,
  );
  const styles = overlapScore([...prefs.styles, ...creator.styles], slot.requirements.styles);
  const feeFits = slot.fee >= prefs.minFee ? 1 : Math.max(0, slot.fee / Math.max(1, prefs.minFee));

  let score =
    categories * WEIGHTS.categories +
    segments * WEIGHTS.segments +
    platform * WEIGHTS.platform +
    styles * WEIGHTS.styles +
    feeFits * WEIGHTS.fee;

  // A small nudge for a strong track record, capped so it never dominates.
  score += Math.min(8, creator.rating * 1.2 + creator.engagement / 2);

  const reasons: FitReason[] = [
    {
      label: slot.requirements.categories.join(", ") || "Any category",
      hit: categories >= 0.5,
    },
    { label: slot.requirements.segments.join(", ") || "Any audience", hit: segments >= 0.5 },
    { label: slot.requirements.platforms.join(", ") || "Any platform", hit: platform >= 0.5 },
    { label: slot.requirements.styles.join(", ") || "Any style", hit: styles >= 0.5 },
    { label: "Fee fits your minimum", hit: slot.fee >= prefs.minFee },
  ];

  return { score: Math.max(0, Math.min(100, Math.round(score))), reasons };
}

export function fitTone(score: number): "success" | "accent" | "warning" {
  if (score >= 75) return "success";
  if (score >= 50) return "accent";
  return "warning";
}
