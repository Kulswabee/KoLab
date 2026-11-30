import type {
  CATEGORIES,
  PLATFORMS,
  REGIONS,
  SEGMENTS,
  SKIN_TYPES,
  STYLES,
} from "./catalog";

export type Category = (typeof CATEGORIES)[number];
export type Segment = (typeof SEGMENTS)[number];
export type Platform = (typeof PLATFORMS)[number];
export type Style = (typeof STYLES)[number];
export type Region = (typeof REGIONS)[number];
export type SkinType = (typeof SKIN_TYPES)[number];

export type Verification = "none" | "pending" | "verified";
export type CampaignType = "Product feedback" | "Awareness" | "Sales";
export type Tier = "Nano" | "Micro" | "Mid";

export interface PastCampaign {
  campaign: string;
  brand: string;
  type: CampaignType;
  role: "Clan Leader" | "Member";
  rating: number;
}

/** What a creator wants, used to rank clans on Find Clan. */
export interface Preferences {
  categories: Category[];
  segments: Segment[];
  platforms: Platform[];
  styles: Style[];
  minFee: number;
  /** Simulated hours: they are free from this point. */
  availableFrom: number;
  /** False until they have filled the preferences form once. */
  set: boolean;
}

export interface Creator {
  id: string;
  name: string;
  handle: string;
  initials: string;
  color: string;
  platform: Platform;
  followers: number;
  engagement: number;
  segments: Segment[];
  categories: Category[];
  styles: Style[];
  region: Region;
  rating: number;
  /** Only experienced creators may apply to lead. */
  experienced: boolean;
  verified: Verification;
  prefs: Preferences;
  history: PastCampaign[];
  portfolio: string[];
}

export interface Company {
  id: string;
  name: string;
  initials: string;
  color: string;
  contact: string;
  verified: Verification;
}

export interface Admin {
  id: string;
  name: string;
  initials: string;
  color: string;
}

export interface Attachment {
  name: string;
  size: string;
}

/** Who the brand wants reached. Categories, not just a generation. */
export interface AudienceSpec {
  segments: Segment[];
  categories: Category[];
  skin: SkinType;
  regions: Region[];
  ageMin: number;
  ageMax: number;
}

export type LeadApplicationStatus =
  | "pending"
  | "offered"
  | "accepted"
  | "declined"
  | "expired"
  | "notChosen"
  | "withdrawn";

/** A creator's pitch to lead a campaign. */
export interface LeadApplication {
  creatorId: string;
  idea: string;
  pastWork: string;
  whyFit: string;
  status: LeadApplicationStatus;
  /** Simulated hour the offer was sent, or null while pending. */
  offeredAt: number | null;
  reminded?: boolean;
}

export type DirectionStatus = "draft" | "review" | "changes" | "approved";

/** The leader's overall creative direction, approved by the brand before recruiting. */
export interface Direction {
  concept: string;
  keyMessage: string;
  mood: string;
  deliverables: string;
  dos: string;
  donts: string;
  status: DirectionStatus;
  comment: string;
  v: number;
}

export interface SlotRequirements {
  categories: Category[];
  segments: Segment[];
  platforms: Platform[];
  styles: Style[];
}

/** One place in the clan, with the angle that creator will take. */
export interface Slot {
  id: string;
  title: string;
  angle: string;
  requirements: SlotRequirements;
  fee: number;
  deadline: number;
  memberId: string | null;
}

export type CandidateStatus =
  /** The leader has invited them; the creator has not answered yet. */
  | "invited"
  | "pending"
  | "selected"
  | "confirmed"
  | "rejected"
  | "waitlist"
  | "declined"
  | "withdrawn";

/** A request or an invite for one slot, decided by the KoLab team. */
export interface Candidate {
  id: string;
  slotId: string;
  creatorId: string;
  source: "request" | "invite";
  note: string;
  fit: number;
  status: CandidateStatus;
  /** Set when the leader spent one of their invite codes. */
  code?: string;
  /** Simulated hour the selection was sent, for the 48-hour confirm window. */
  selectedAt?: number | null;
}

export interface Scene {
  n: number;
  sketch: string;
  shot: string;
  text: string;
  seconds: number;
}

/** Both the storyboard and the finished content climb the same review ladder. */
export type WorkStatus =
  | "draft"
  | "leaderReview"
  | "leaderChanges"
  | "brandReview"
  | "brandChanges"
  | "approved";

export interface Storyboard {
  scenes: Scene[];
  hook: string;
  cta: string;
  hashtags: string;
  disclosure: string;
  status: WorkStatus;
  v: number;
  leaderComment: string;
  brandComment: string;
}

export interface ContentPiece {
  title: string;
  notes: string;
  /** Product feedback campaigns: the creator's 1-5 rating. */
  rating?: number;
  status: WorkStatus;
  v: number;
  fixes: number;
  leaderComment: string;
  brandComment: string;
  link: string;
  code: string;
}

export interface Member {
  creatorId: string;
  slotId: string;
  fee: number;
  storyboard: Storyboard | null;
  content: ContentPiece | null;
}

export interface FeedEntry {
  t: number;
  who: string;
  text: string;
  kind: "" | "ok" | "bad";
}

export interface Message {
  t: number;
  fromId: string;
  text: string;
  /** Threads hang off an item: the direction, a storyboard, a content piece. */
  topic: string;
}

export interface Deadlines {
  direction: number;
  storyboard: number;
  content: number;
  posts: number;
}

export type CampaignStage =
  | "open"
  | "offer"
  | "direction"
  | "directionReview"
  | "directionChanges"
  | "recruiting"
  | "production"
  | "posting"
  | "tracking"
  | "done";

export interface Campaign {
  id: string;
  companyId: string;
  product: string;
  objective: string;
  type: CampaignType;
  category: Category;
  audience: AudienceSpec;
  budgetMin: number;
  budgetMax: number;
  start: number;
  end: number;
  deadlines: Deadlines;
  tier: Tier;
  packageId: string;
  deliverables: string;
  /** Platforms the brand wants posted on. Drives the icon row on a board card. */
  platforms: Platform[];
  /**
   * Display-only mock: the commission rate the brand advertises alongside the
   * fee. Nothing in the app pays it out — there is no affiliate logic anywhere.
   * 0 means the brand did not set one, and the card shows an em dash.
   */
  commissionPct: number;
  /** Simulated hour the campaign announcement went up, for "newest" on the board. */
  announcedAt: number;
  /** Private: only the matched leader sees these, after the confidentiality tick. */
  fullBrief: string;
  attachments: Attachment[];
  stage: CampaignStage;
  leadApps: LeadApplication[];
  leaderId: string | null;
  leaderFee: number;
  /** The leader ticked the confidentiality box and unlocked the full brief. */
  ndaAccepted: boolean;
  companyConfirmedLeader: boolean;
  direction: Direction | null;
  /**
   * The leader's own words about the team they are after, written when they post
   * the clan. Public on the clan announcement: it is what a creator reads first.
   */
  teamBrief: string;
  /** Simulated hour the clan announcement went up, or null before it is posted. */
  clanPostedAt: number | null;
  slots: Slot[];
  candidates: Candidate[];
  codesUsed: number;
  members: Member[];
  feed: FeedEntry[];
  thread: Message[];
  postedAt: number | null;
  rating: number;
  review: string;
  memberRatings: { creatorId: string; rating: number }[];
  paymentReleased: boolean;
  endNoted?: boolean;
}

export interface Notification {
  id: number;
  to: string;
  text: string;
  t: number;
  read: boolean;
  href?: string;
}

export interface Db {
  now: number;
  nextId: number;
  creators: Creator[];
  companies: Company[];
  admins: Admin[];
  campaigns: Campaign[];
  notifications: Notification[];
}
