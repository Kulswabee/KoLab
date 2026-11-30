/**
 * The two announcement boards: who may act on them, and the figures their cards
 * print. Both sides of the market read from here so the rules stay in one place.
 */

import { SLOT_FEE_BANDS, TIERS } from "./catalog";
import { fitFor, type Fit } from "./fit";
import type { Me } from "./hooks";
import { busyBlocker, memberOf } from "./store";
import { compact, fmtDate, money } from "./time";
import type { Campaign, Creator, Db, Platform, Slot, Tier } from "./types";

/** Shown wherever a figure was never set, rather than a misleading zero. */
export const DASH = "—";

/** At or above this a slot counts as a match for the "fits me" filter. */
export const FITS_ME = 70;

export type GateKind =
  /** They may act on this board. */
  | "ok"
  /** Nothing to do here, but another screen is the right next step. */
  | "elsewhere"
  /** Every action is off, and the reason is the whole answer. */
  | "blocked";

export interface Gate {
  kind: GateKind;
  /** One line, written to be shown to the person it applies to. */
  reason: string | null;
  /** Where to send them instead, when somewhere useful exists. */
  action: { href: string; label: string } | null;
}

const OPEN: Gate = { kind: "ok", reason: null, action: null };

/**
 * Leading is for verified, experienced creators who are not already booked.
 * Everyone else reads the campaign board and acts nowhere on it.
 */
export function leadGate(db: Db, me: Me): Gate {
  if (me.role !== "creator" || !me.creator)
    return {
      kind: "blocked",
      reason: "Campaign announcements are posted for the creators who lead clans.",
      action: null,
    };
  if (!me.verified)
    return {
      kind: "blocked",
      reason: "Only verified creators can apply to lead. Finish verification first.",
      action: { href: "/verify", label: "Get verified" },
    };
  if (!me.creator.experienced)
    return {
      kind: "elsewhere",
      reason:
        "Leading is for experienced creators. Join a clan as a member first, and these open up to you.",
      action: { href: "/find-clans", label: "Find a clan instead" },
    };
  const busy = me.id ? busyBlocker(db, me.id) : null;
  if (busy) return { kind: "blocked", reason: busy, action: null };
  return OPEN;
}

/** Requesting a slot is for verified creators with preferences set and no campaign running. */
export function joinGate(db: Db, me: Me): Gate {
  if (me.role !== "creator" || !me.creator)
    return { kind: "blocked", reason: "Clan announcements are for creators.", action: null };
  if (!me.verified)
    return {
      kind: "blocked",
      reason: "Only verified creators can request a slot. Finish verification first.",
      action: { href: "/verify", label: "Get verified" },
    };
  if (!me.creator.prefs.set)
    return {
      kind: "blocked",
      reason: "Set your preferences first, so KoLab can rank you against a slot.",
      action: { href: "/preferences", label: "Set preferences" },
    };
  const busy = me.id ? busyBlocker(db, me.id) : null;
  if (busy) return { kind: "blocked", reason: busy, action: null };
  return OPEN;
}

/** The follower floor the brand's tier implies, as a stat tile prints it. */
export function minFollowers(tier: Tier): string {
  const band = TIERS.find((t) => t.tier === tier);
  if (!band) return DASH;
  return band.min === 0 ? "Any" : `${compact(band.min)}+`;
}

/** Display-only: the commission the brand advertises, or an em dash. */
export function commissionLabel(campaign: Campaign): string {
  return campaign.commissionPct > 0 ? `${campaign.commissionPct}%` : DASH;
}

export function budgetLabel(campaign: Campaign): string {
  if (!campaign.budgetMax) return DASH;
  return `${money(campaign.budgetMin)}–${money(campaign.budgetMax)}`;
}

export function openSlots(campaign: Campaign): Slot[] {
  return campaign.slots.filter((s) => !s.memberId);
}

/** What the open slots ask for, falling back to the brand's own pick. */
export function clanPlatforms(campaign: Campaign): Platform[] {
  const seen = new Set<Platform>();
  for (const slot of openSlots(campaign))
    for (const platform of slot.requirements.platforms) seen.add(platform);
  return seen.size > 0 ? [...seen] : campaign.platforms;
}

/** The categories a clan card chips, the brand's first and the slots' after it. */
export function clanCategories(campaign: Campaign): string[] {
  const seen = new Set<string>([campaign.category]);
  for (const slot of openSlots(campaign))
    for (const category of slot.requirements.categories) seen.add(category);
  return [...seen];
}

/**
 * One figure for the open slots, or a range. Rule 7: a member of this campaign
 * must not read another member's fee, so for them the tile stays an em dash.
 */
export function slotFeeLabel(campaign: Campaign, viewerId: string | null): string {
  if (viewerId && memberOf(campaign, viewerId)) return DASH;
  const fees = openSlots(campaign)
    .map((s) => s.fee)
    .sort((a, b) => a - b);
  if (fees.length === 0) return DASH;
  const low = fees[0];
  const high = fees[fees.length - 1];
  return low === high ? money(low) : `${money(low)}–${money(high)}`;
}

/** The soonest storyboard deadline across the open slots. */
export function clanDeadline(campaign: Campaign): string {
  const open = openSlots(campaign);
  if (open.length === 0) return DASH;
  return fmtDate(Math.min(...open.map((s) => s.deadline)));
}

/** The highest open fee, which is what the clan board sorts "highest fee" on. */
export function topSlotFee(campaign: Campaign): number {
  const open = openSlots(campaign);
  return open.length === 0 ? 0 : Math.max(...open.map((s) => s.fee));
}

export interface SlotFit {
  slot: Slot;
  fit: Fit;
}

/** The open slot this creator fits best: the score and chips a clan card shows. */
export function bestSlot(creator: Creator | null, slots: Slot[]): SlotFit | null {
  if (!creator || slots.length === 0) return null;
  let best: SlotFit | null = null;
  for (const slot of slots) {
    const fit = fitFor(creator, slot);
    if (!best || fit.score > best.fit.score) best = { slot, fit };
  }
  return best;
}

export function inSlotFeeBand(campaign: Campaign, bandId: string): boolean {
  const band = SLOT_FEE_BANDS.find((b) => b.id === bandId);
  if (!band) return true;
  return openSlots(campaign).some((s) => s.fee >= band.min && s.fee <= band.max);
}

/**
 * Stand-in colours for a campaign thumbnail, drawn from the palette so a
 * generated placeholder never lands outside it.
 */
const THUMB_COLORS = ["#91B2DD", "#E6C27A", "#8FC9A3", "#C9B1E0", "#E58F7E"] as const;

/** Stable per id, so a card keeps its colour between renders and reloads. */
export function thumbColor(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) hash = (hash * 31 + id.charCodeAt(i)) % 9973;
  return THUMB_COLORS[hash % THUMB_COLORS.length];
}

/** Up to two initials from a name, for a placeholder that has no logo to show. */
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "??";
  return words
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}
