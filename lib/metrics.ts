import type { Campaign, Db } from "./types";
import { findCreator } from "./store";
import { compact, money } from "./time";

/** Small deterministic hash, so the fake series is stable between reloads. */
function noise(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

const UNIT_PRICE = 390;

const SUMMARIES = [
  "Calmed redness within a week; wants a lighter day version.",
  "Loved the scent-free formula; the pump felt stiff.",
  "Good under makeup; slightly rich for oily skin.",
  "Would repurchase; asks for a travel size.",
  "Sank in fast, no pilling under sunscreen.",
];

export interface Kpi {
  label: string;
  value: string;
}

export interface SeriesPoint {
  day: string;
  value: number;
}

export interface PerCreatorRow {
  name: string;
  role: string;
  a: string;
  b: string;
  c: string;
}

export interface Dashboard {
  kpis: Kpi[];
  series: SeriesPoint[];
  seriesLabel: string;
  columns: { a: string; b: string; c: string };
  rows: PerCreatorRow[];
}

const EMPTY: Dashboard = {
  kpis: [],
  series: [],
  seriesLabel: "",
  columns: { a: "", b: "", c: "" },
  rows: [],
};

export function dashboardFor(db: Db, campaign: Campaign): Dashboard {
  if (campaign.postedAt === null) return EMPTY;
  const until = Math.min(db.now, campaign.end);
  const days = Math.max(1, Math.min(90, Math.floor((until - campaign.postedAt) / 24) + 1));
  const members = campaign.members;
  if (members.length === 0) return EMPTY;

  const daily = new Array<number>(days).fill(0);
  const rows: PerCreatorRow[] = [];
  let primary = 0;
  let clicks = 0;
  let ratingSum = 0;

  members.forEach((member, i) => {
    const creator = findCreator(db, member.creatorId);
    if (!creator) return;
    let own = 0;
    let ownClicks = 0;
    for (let d = 0; d < days; d++) {
      const r = noise(`${campaign.id}${creator.id}d${d}`);
      const decay = 1 / (1 + d * 0.12);
      if (campaign.type === "Sales") {
        const c = creator.followers * (0.012 + r * 0.02) * decay;
        const sales = c * (0.05 + noise(`${campaign.id}${creator.id}s${d}`) * 0.05);
        own += sales;
        ownClicks += c;
        daily[d] += sales;
      } else if (campaign.type === "Awareness") {
        const views = creator.followers * (0.2 + r * 0.5) * decay;
        own += views;
        daily[d] += views;
      } else {
        const comments = creator.followers * 0.0015 * (0.5 + r) * decay;
        own += comments;
        daily[d] += comments;
      }
    }
    primary += own;
    clicks += ownClicks;
    const isLeader = creator.id === campaign.leaderId;
    const role = isLeader ? "Clan Leader" : (campaign.slots.find((s) => s.id === member.slotId)?.title ?? "Member");
    if (campaign.type === "Sales") {
      rows.push({
        name: creator.name,
        role,
        a: compact(own),
        b: compact(ownClicks),
        c: money(own * UNIT_PRICE),
      });
    } else if (campaign.type === "Awareness") {
      rows.push({
        name: creator.name,
        role,
        a: compact(own),
        b: compact(own * 0.08),
        c: compact(own * 0.004),
      });
    } else {
      const rating = member.content?.rating ?? Math.round((3.6 + noise(`${campaign.id}${creator.id}`) * 1.3) * 10) / 10;
      ratingSum += rating;
      rows.push({
        name: creator.name,
        role,
        a: `${rating} / 5`,
        b: compact(own),
        c: SUMMARIES[i % SUMMARIES.length],
      });
    }
  });

  const from = Math.max(0, days - 14);
  const series = daily.slice(from).map((value, i) => ({
    day: `D${from + i + 1}`,
    value: Math.round(value),
  }));

  let kpis: Kpi[];
  let columns: Dashboard["columns"];
  let seriesLabel: string;

  if (campaign.type === "Sales") {
    kpis = [
      { label: "Sales", value: compact(primary) },
      { label: "Revenue", value: money(primary * UNIT_PRICE) },
      { label: "Link clicks", value: compact(clicks) },
      {
        label: "Conversion rate",
        value: `${clicks ? ((primary / clicks) * 100).toFixed(1) : "0.0"}%`,
      },
    ];
    columns = { a: "Sales", b: "Clicks", c: "Revenue" };
    seriesLabel = "Sales per day";
  } else if (campaign.type === "Awareness") {
    kpis = [
      { label: "Views", value: compact(primary) },
      { label: "Likes", value: compact(primary * 0.08) },
      { label: "Shares and comments", value: compact(primary * 0.018) },
      { label: "New followers", value: compact(primary * 0.004) },
    ];
    columns = { a: "Views", b: "Likes", c: "New followers" };
    seriesLabel = "Views per day";
  } else {
    kpis = [
      { label: "Reviews submitted", value: String(members.length) },
      { label: "Average rating", value: (ratingSum / members.length).toFixed(1) },
      { label: "Comments", value: compact(primary) },
      { label: "Reports with photos", value: String(members.length) },
    ];
    columns = { a: "Rating", b: "Comments", c: "Feedback summary" };
    seriesLabel = "Comments per day";
  }

  return { kpis, series, seriesLabel, columns, rows };
}

export function kpiHint(type: Campaign["type"]): string {
  if (type === "Sales") return "Tracked links and codes. Mock figures, no commission logic.";
  if (type === "Awareness") return "Reach and engagement across the clan's posts.";
  return "Ratings and written feedback collected by the clan.";
}
