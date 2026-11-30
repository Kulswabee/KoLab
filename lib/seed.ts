import { REFERRAL_CODES_PER_CAMPAIGN } from "./catalog";
import type {
  Admin,
  Attachment,
  AudienceSpec,
  Campaign,
  Candidate,
  Category,
  Company,
  Creator,
  Db,
  Direction,
  LeadApplication,
  Member,
  PastCampaign,
  Platform,
  Preferences,
  Region,
  Scene,
  Segment,
  Slot,
  Style,
} from "./types";

const PALETTE = ["#91B2DD", "#E6C27A", "#8FC9A3", "#E58F7E", "#C9B1E0", "#BFAE9C"];

function prefs(
  categories: Category[],
  segments: Segment[],
  platforms: Platform[],
  styles: Style[],
  minFee: number,
  set = true,
): Preferences {
  return { categories, segments, platforms, styles, minFee, availableFrom: 0, set };
}

interface CreatorSpec {
  n: number;
  name: string;
  platform: Platform;
  followers: number;
  engagement: number;
  segments: Segment[];
  categories: Category[];
  styles: Style[];
  region: Region;
  rating: number;
  experienced?: boolean;
  history?: PastCampaign[];
  verified?: Creator["verified"];
  prefsSet?: boolean;
  minFee?: number;
}

function creator(spec: CreatorSpec): Creator {
  return {
    id: `u${spec.n}`,
    name: spec.name,
    handle: `@${spec.name.toLowerCase()}.daily`,
    initials: spec.name.slice(0, 2).toUpperCase(),
    color: PALETTE[spec.n % PALETTE.length],
    platform: spec.platform,
    followers: spec.followers,
    engagement: spec.engagement,
    segments: spec.segments,
    categories: spec.categories,
    styles: spec.styles,
    region: spec.region,
    rating: spec.rating,
    experienced: spec.experienced ?? false,
    verified: spec.verified ?? "verified",
    prefs: prefs(
      spec.categories,
      spec.segments,
      [spec.platform],
      spec.styles,
      spec.minFee ?? 6000,
      spec.prefsSet ?? true,
    ),
    history: spec.history ?? [],
    portfolio: ["Routine reel", "Shade swatches", "Honest review"],
  };
}

function past(
  campaign: string,
  brand: string,
  type: PastCampaign["type"],
  role: PastCampaign["role"],
  rating: number,
): PastCampaign {
  return { campaign, brand, type, role, rating };
}

function audience(
  segments: Segment[],
  categories: Category[],
  skin: AudienceSpec["skin"],
  regions: Region[],
  ageMin: number,
  ageMax: number,
): AudienceSpec {
  return { segments, categories, skin, regions, ageMin, ageMax };
}

function file(name: string, size: string): Attachment {
  return { name, size };
}

function slot(
  id: string,
  title: string,
  angle: string,
  categories: Category[],
  segments: Segment[],
  platforms: Platform[],
  styles: Style[],
  fee: number,
  deadline: number,
  memberId: string | null = null,
): Slot {
  return {
    id,
    title,
    angle,
    requirements: { categories, segments, platforms, styles },
    fee,
    deadline,
    memberId,
  };
}

function scene(n: number, sketch: string, shot: string, text: string, seconds: number): Scene {
  return { n, sketch, shot, text, seconds };
}

function direction(
  concept: string,
  keyMessage: string,
  mood: string,
  deliverables: string,
  dos: string,
  donts: string,
  status: Direction["status"],
  comment = "",
  v = 1,
): Direction {
  return { concept, keyMessage, mood, deliverables, dos, donts, status, comment, v };
}

export function seed(): Db {
  const creators: Creator[] = [
    creator({
      n: 1,
      name: "Mint",
      platform: "TikTok",
      followers: 48000,
      engagement: 7.2,
      segments: ["Students", "Acne-prone skin"],
      categories: ["Skincare", "Makeup"],
      styles: ["Review", "GRWM"],
      region: "Bangkok",
      rating: 4.8,
      experienced: true,
      history: [
        past("Petal Blush Duo", "Glow Beauty", "Awareness", "Clan Leader", 5),
        past("Morning Mist Cleanser", "Hana Skin", "Product feedback", "Member", 4.6),
      ],
    }),
    creator({
      n: 2,
      name: "Bam",
      platform: "Instagram",
      followers: 32000,
      engagement: 5.4,
      segments: ["Office workers", "Sensitive skin"],
      categories: ["Skincare", "Wellness"],
      styles: ["Photo set", "Review"],
      region: "Bangkok",
      rating: 4.6,
      experienced: true,
      history: [past("Silk Brow Pencil", "Lumi Cosmetics", "Sales", "Clan Leader", 4.6)],
    }),
    creator({
      n: 3,
      name: "Pim",
      platform: "YouTube",
      followers: 85000,
      engagement: 4.1,
      segments: ["Office workers"],
      categories: ["Skincare", "Haircare"],
      styles: ["Tutorial", "Editing"],
      region: "Bangkok",
      rating: 4.9,
      experienced: true,
      history: [
        past("Night Repair Mask", "Hana Skin", "Sales", "Clan Leader", 5),
        past("Petal Blush Duo", "Glow Beauty", "Awareness", "Member", 4.8),
      ],
    }),
    creator({
      n: 4,
      name: "Nine",
      platform: "TikTok",
      followers: 12000,
      engagement: 8.4,
      segments: ["Students"],
      categories: ["Fashion", "Makeup"],
      styles: ["GRWM", "Vlog"],
      region: "Central",
      rating: 4.4,
      history: [past("Silk Brow Pencil", "Lumi Cosmetics", "Sales", "Member", 4.4)],
    }),
    creator({
      n: 5,
      name: "Fah",
      platform: "Instagram",
      followers: 9000,
      engagement: 9.1,
      segments: ["Students", "Acne-prone skin"],
      categories: ["Skincare"],
      styles: ["Photo set", "Review"],
      region: "Bangkok",
      rating: 4.5,
      history: [past("Morning Mist Cleanser", "Hana Skin", "Product feedback", "Member", 4.5)],
    }),
    creator({
      n: 6,
      name: "Jai",
      platform: "TikTok",
      followers: 67000,
      engagement: 6.8,
      segments: ["Students"],
      categories: ["Skincare", "Makeup"],
      styles: ["GRWM", "Editing"],
      region: "Bangkok",
      rating: 4.7,
      experienced: true,
      history: [
        past("Cloud Cushion", "Lumi Cosmetics", "Awareness", "Clan Leader", 4.7),
        past("Night Repair Mask", "Hana Skin", "Sales", "Member", 4.7),
      ],
    }),
    creator({
      n: 7,
      name: "Kao",
      platform: "YouTube",
      followers: 22000,
      engagement: 3.9,
      segments: ["Men's grooming"],
      categories: ["Skincare", "Haircare"],
      styles: ["Tutorial", "Editing"],
      region: "North",
      rating: 4.3,
    }),
    creator({
      n: 8,
      name: "Ploy",
      platform: "Instagram",
      followers: 15000,
      engagement: 6.2,
      segments: ["Office workers"],
      categories: ["Makeup", "Fashion"],
      styles: ["Photo set"],
      region: "Bangkok",
      rating: 4.5,
      history: [past("Cloud Cushion", "Lumi Cosmetics", "Awareness", "Member", 4.5)],
    }),
    creator({
      n: 9,
      name: "Tan",
      platform: "TikTok",
      followers: 28000,
      engagement: 7.7,
      segments: ["Acne-prone skin", "Students"],
      categories: ["Skincare"],
      styles: ["Review", "Vlog"],
      region: "Northeast",
      rating: 4.2,
    }),
    creator({
      n: 10,
      name: "Mook",
      platform: "Instagram",
      followers: 7000,
      engagement: 9.8,
      segments: ["New mums", "Sensitive skin"],
      categories: ["Skincare", "Body care"],
      styles: ["Review", "Photo set"],
      region: "Central",
      rating: 4.6,
      history: [past("Morning Mist Cleanser", "Hana Skin", "Product feedback", "Clan Leader", 4.6)],
      experienced: true,
    }),
    creator({
      n: 11,
      name: "Beam",
      platform: "TikTok",
      followers: 41000,
      engagement: 6.1,
      segments: ["Students"],
      categories: ["Fashion", "Makeup"],
      styles: ["GRWM", "Vlog"],
      region: "Bangkok",
      rating: 4.4,
    }),
    creator({
      n: 12,
      name: "Earn",
      platform: "YouTube",
      followers: 18000,
      engagement: 4.6,
      segments: ["Office workers"],
      categories: ["Skincare", "Wellness"],
      styles: ["Editing", "Review"],
      region: "Bangkok",
      rating: 4.5,
      history: [past("Night Repair Mask", "Hana Skin", "Sales", "Member", 4.5)],
    }),
    creator({
      n: 13,
      name: "Ice",
      platform: "Instagram",
      followers: 24000,
      engagement: 5.2,
      segments: ["Students", "Office workers"],
      categories: ["Fashion"],
      styles: ["Photo set", "GRWM"],
      region: "Bangkok",
      rating: 4.3,
      prefsSet: false,
    }),
    creator({
      n: 14,
      name: "Gun",
      platform: "TikTok",
      followers: 5500,
      engagement: 11.2,
      segments: ["Men's grooming", "Students"],
      categories: ["Skincare", "Haircare"],
      styles: ["Review", "Tutorial"],
      region: "South",
      rating: 4.1,
    }),
    creator({
      n: 15,
      name: "Fern",
      platform: "Instagram",
      followers: 3200,
      engagement: 12.4,
      segments: ["New mums"],
      categories: ["Body care", "Wellness"],
      styles: ["Photo set"],
      region: "Central",
      rating: 0,
      verified: "none",
      prefsSet: false,
    }),
    creator({
      n: 16,
      name: "Noon",
      platform: "TikTok",
      followers: 16000,
      engagement: 8.1,
      segments: ["Sensitive skin", "Office workers"],
      categories: ["Skincare"],
      styles: ["Review", "Tutorial"],
      region: "Bangkok",
      rating: 4.4,
    }),
    creator({
      n: 17,
      name: "Prae",
      platform: "Instagram",
      followers: 11000,
      engagement: 7.3,
      segments: ["New mums", "Sensitive skin"],
      categories: ["Skincare", "Body care"],
      styles: ["Review", "Photo set"],
      region: "North",
      rating: 4.5,
    }),
    creator({
      n: 18,
      name: "Tar",
      platform: "YouTube",
      followers: 9500,
      engagement: 5.5,
      segments: ["Men's grooming"],
      categories: ["Haircare", "Skincare"],
      styles: ["Tutorial", "Editing"],
      region: "Northeast",
      rating: 4.2,
    }),
    creator({
      n: 19,
      name: "Oil",
      platform: "TikTok",
      followers: 33000,
      engagement: 6.9,
      segments: ["Students", "Acne-prone skin"],
      categories: ["Skincare", "Makeup"],
      styles: ["GRWM", "Review"],
      region: "Central",
      rating: 4.6,
    }),
    creator({
      n: 20,
      name: "Praw",
      platform: "Instagram",
      followers: 6400,
      engagement: 10.3,
      segments: ["Office workers", "Sensitive skin"],
      categories: ["Skincare", "Wellness"],
      styles: ["Photo set", "Review"],
      region: "Bangkok",
      rating: 4.3,
    }),
    // Free and experienced, so the second recruiting clan has a leader of its own.
    creator({
      n: 21,
      name: "Namo",
      platform: "TikTok",
      followers: 52000,
      engagement: 7.4,
      segments: ["Students", "Men's grooming"],
      categories: ["Body care", "Wellness"],
      styles: ["Vlog", "Tutorial"],
      region: "Bangkok",
      rating: 4.7,
      history: [past("Fresh Start Body Wash", "Lumi Cosmetics", "Awareness", "Clan Leader", 4.7)],
      experienced: true,
    }),
  ];

  const companies: Company[] = [
    {
      id: "c1",
      name: "Glow Beauty",
      initials: "GB",
      color: "#E6C27A",
      contact: "Dao S., KOL contact",
      verified: "verified",
    },
    {
      id: "c2",
      name: "Hana Skin",
      initials: "HS",
      color: "#8FC9A3",
      contact: "Ken T., KOL contact",
      verified: "verified",
    },
    {
      id: "c3",
      name: "Lumi Cosmetics",
      initials: "LC",
      color: "#C9B1E0",
      contact: "Aom R., KOL contact",
      verified: "verified",
    },
  ];

  const admins: Admin[] = [
    { id: "a1", name: "KoLab team", initials: "KL", color: "#91B2DD" },
  ];

  const base = (id: string, companyId: string, product: string): Campaign => ({
    id,
    companyId,
    product,
    objective: "",
    type: "Awareness",
    category: "Skincare",
    audience: audience(["Students"], ["Skincare"], "Any", ["Bangkok"], 18, 30),
    budgetMin: 40000,
    budgetMax: 60000,
    start: 0,
    end: 720,
    deadlines: { direction: 72, storyboard: 168, content: 336, posts: 408 },
    tier: "Micro",
    packageId: "starter",
    deliverables: "",
    platforms: ["TikTok", "Instagram"],
    commissionPct: 0,
    announcedAt: -48,
    fullBrief: "",
    attachments: [],
    stage: "open",
    leadApps: [],
    leaderId: null,
    leaderFee: 0,
    ndaAccepted: false,
    companyConfirmedLeader: false,
    direction: null,
    teamBrief: "",
    clanPostedAt: null,
    slots: [],
    candidates: [],
    codesUsed: 0,
    members: [],
    feed: [],
    thread: [],
    postedAt: null,
    rating: 0,
    review: "",
    memberRatings: [],
    paymentReleased: false,
  });

  const app = (
    creatorId: string,
    idea: string,
    pastWork: string,
    whyFit: string,
    status: LeadApplication["status"] = "pending",
    offeredAt: number | null = null,
  ): LeadApplication => ({ creatorId, idea, pastWork, whyFit, status, offeredAt });

  /* 1. Open for leader applications. */
  const k1: Campaign = {
    ...base("k1", "c1", "Dewy Glow Serum"),
    type: "Awareness",
    category: "Skincare",
    objective: "Make the new serum known to students before the summer term.",
    audience: audience(["Students", "Acne-prone skin"], ["Skincare"], "Combination", ["Bangkok", "Central"], 18, 26),
    budgetMin: 50000,
    budgetMax: 70000,
    start: 168,
    end: 888,
    deadlines: { direction: 96, storyboard: 240, content: 408, posts: 480 },
    tier: "Micro",
    packageId: "standard",
    deliverables: "1 hero video per creator, 2 supporting clips, 1 photo set",
    platforms: ["TikTok", "Instagram"],
    announcedAt: -36,
    fullBrief:
      "Launch window is the second week of term. The serum's hero claim is 48-hour hydration; do not claim acne treatment. Mention the 'first drop' discount only in captions, never on screen. Competitor mentions are not allowed. Samples ship two weeks before the start date.",
    attachments: [file("dewy-glow-brand-guideline.pdf", "2.4 MB"), file("product-shots.zip", "18.6 MB")],
    leadApps: [
      app(
        "u1",
        "A 'seven mornings' series: one clip a day, the glow building through the week, each creator taking a different morning.",
        "Led Petal Blush Duo for Glow Beauty, 1.2M views across the clan.",
        "My audience is exactly students with combination skin, and I shoot fast in natural light.",
      ),
      app(
        "u6",
        "Short, funny 'before class' cuts with one hero video and three remixes by the clan.",
        "Led Cloud Cushion for Lumi, 800k views.",
        "I edit everything myself, so turnaround is quick.",
      ),
      app(
        "u2",
        "A calm photo-led story: texture close-ups and an honest 'week one' note.",
        "Led Silk Brow Pencil for Lumi.",
        "Office-worker audience spills into the student segment, and I can shoot stills to brand standard.",
      ),
    ],
    feed: [{ t: -20, who: "Glow Beauty", text: "Campaign created and sent to KoLab.", kind: "" }],
  };

  /* 2. Leader matched by KoLab, 48-hour offer running. */
  const k2: Campaign = {
    ...base("k2", "c2", "Rice Water Toner"),
    type: "Product feedback",
    category: "Skincare",
    objective: "Collect honest 14-day feedback from sensitive-skin users before the relaunch.",
    audience: audience(["Sensitive skin", "Office workers"], ["Skincare"], "Sensitive", ["Bangkok"], 24, 38),
    budgetMin: 35000,
    budgetMax: 50000,
    start: 120,
    end: 840,
    deadlines: { direction: 72, storyboard: 192, content: 384, posts: 456 },
    tier: "Nano",
    packageId: "starter",
    deliverables: "One feedback report per creator: rating, written review, before and after photos",
    platforms: ["Instagram", "YouTube"],
    announcedAt: -120,
    fullBrief:
      "Testers must have used no new actives for two weeks before starting. Photos on day 1, 7 and 14 in the same light. Honest negatives are welcome and must not be edited out.",
    attachments: [file("rice-water-ingredient-sheet.pdf", "1.1 MB")],
    stage: "offer",
    leadApps: [
      app(
        "u6",
        "A structured 14-day skin diary from three skin types, with one shared template so the reports compare.",
        "Led Cloud Cushion for Lumi Cosmetics.",
        "My audience tests actives constantly and I can hold a clan to one format.",
        "offered",
        -12,
      ),
      app(
        "u10",
        "A quiet photo diary with weekly notes from three testers.",
        "Led Morning Mist Cleanser feedback for Hana Skin.",
        "Sensitive-skin audience and I run feedback campaigns regularly.",
      ),
    ],
    feed: [
      { t: -12, who: "KoLab team", text: "Matched Jai as Clan Leader. Offer sent, 48 hours to answer.", kind: "" },
    ],
  };

  /* 3. Clan posted, requests and invites waiting for KoLab selection. */
  const k3: Campaign = {
    ...base("k3", "c3", "Velvet Lip Tint"),
    type: "Awareness",
    category: "Makeup",
    objective: "Build buzz for six new shades with short-form video.",
    audience: audience(["Students"], ["Makeup"], "Any", ["Nationwide"], 18, 25),
    budgetMin: 45000,
    budgetMax: 60000,
    start: -72,
    end: 576,
    deadlines: { direction: -24, storyboard: 120, content: 288, posts: 360 },
    tier: "Micro",
    packageId: "starter",
    deliverables: "3 videos per creator and one clan duet challenge",
    platforms: ["TikTok", "Instagram", "YouTube"],
    announcedAt: -240,
    teamBrief:
      "I want three creators who can film a real first reaction in daylight and keep it under fifteen seconds. Comfortable on camera without a script.",
    clanPostedAt: -96,
    fullBrief:
      "Six shades, each creator takes two. The duet challenge runs in week two. Do not compare with other brands by name.",
    attachments: [file("velvet-shade-guide.pdf", "3.2 MB")],
    stage: "recruiting",
    leaderId: "u1",
    leaderFee: 18000,
    ndaAccepted: true,
    companyConfirmedLeader: true,
    codesUsed: 1,
    leadApps: [app("u1", "A 'first swipe' reaction series.", "Petal Blush Duo.", "Shade-led content is my thing.", "accepted", -200)],
    direction: direction(
      "First swipe: the half-second reaction when the shade lands.",
      "Six shades, one swipe, no filter.",
      "Warm daylight, close-ups, no heavy grading. Reference boards: morning light, matte ceramics.",
      "3 videos per creator plus one duet with the leader",
      "Show the shade name on screen; film in daylight; tag #VelvetFirstSwipe",
      "No filters that change the shade; no competitor names; no claims about longevity beyond 8 hours",
      "approved",
      "",
      2,
    ),
    slots: [
      slot("s1", "Gen Z TikTok reaction", "The fast, funny first-swipe reaction", ["Makeup"], ["Students"], ["TikTok"], ["GRWM", "Review"], 9000, 240),
      slot("s2", "Office IG reels", "The 'desk to dinner' shade switch", ["Makeup", "Fashion"], ["Office workers"], ["Instagram"], ["Photo set", "GRWM"], 8000, 240),
      slot("s3", "Tutorial YouTube short", "How the six shades layer", ["Makeup"], ["Students"], ["YouTube"], ["Tutorial", "Editing"], 8000, 240),
    ],
    candidates: [
      {
        id: "cd1",
        slotId: "s1",
        creatorId: "u19",
        source: "invite",
        note: "Invited by Mint: 'Your shade reactions are the exact tone we want.'",
        fit: 0,
        status: "pending",
        code: "MINT-1",
      },
      {
        id: "cd2",
        slotId: "s1",
        creatorId: "u14",
        source: "request",
        note: "I film three shade reactions a week, this is my format.",
        fit: 0,
        status: "pending",
      },
      {
        id: "cd3",
        slotId: "s2",
        creatorId: "u8",
        source: "request",
        note: "Desk-to-dinner is what my feed already is.",
        fit: 0,
        status: "pending",
      },
      {
        id: "cd4",
        slotId: "s2",
        creatorId: "u13",
        source: "request",
        note: "Happy to shoot the shade switch as a carousel plus reel.",
        fit: 0,
        status: "pending",
      },
      {
        id: "cd5",
        slotId: "s3",
        creatorId: "u7",
        source: "request",
        note: "I can cut the layering tutorial in a day.",
        fit: 0,
        status: "pending",
      },
    ],
    feed: [
      { t: -30, who: "Mint", text: "Posted the clan with 3 open slots.", kind: "ok" },
      { t: -48, who: "Lumi Cosmetics", text: "Approved the creative direction.", kind: "ok" },
      { t: -200, who: "KoLab team", text: "Matched Mint as Clan Leader.", kind: "" },
    ],
    thread: [
      {
        t: -40,
        fromId: "c3",
        text: "Can the duet challenge run in week one instead?",
        topic: "direction",
      },
      { t: -38, fromId: "u1", text: "Week two works better: shades land first, duets build on them.", topic: "direction" },
    ],
  };

  /* 4. Storyboards in review on both levels. */
  const sb = (
    status: Scene[] extends never ? never : import("./types").WorkStatus,
    v: number,
    leaderComment = "",
    brandComment = "",
  ): import("./types").Storyboard => ({
    scenes: [
      scene(1, "Hand reaching for the jar", "Close-up, morning window light", "“Day 1 of the cica test”", 3),
      scene(2, "Texture on fingertip", "Macro, slow pan", "“It sinks in before my coffee does”", 4),
      scene(3, "Face before and after", "Static, same framing both days", "“Day 1 vs day 7, same light”", 5),
      scene(4, "Jar on the shelf", "Wide, product in frame", "“Honest notes in the caption”", 3),
    ],
    hook: "Day 1 of the cica test, no filter.",
    cta: "Full notes in the caption, ask me anything.",
    hashtags: "#CicaCalm #ad",
    disclosure: "#ad",
    status,
    v,
    leaderComment,
    brandComment,
  });

  const member = (creatorId: string, slotId: string, fee: number, storyboard: Member["storyboard"], content: Member["content"] = null): Member => ({
    creatorId,
    slotId,
    fee,
    storyboard,
    content,
  });

  const k4: Campaign = {
    ...base("k4", "c1", "Cica Calm Cream"),
    type: "Product feedback",
    category: "Skincare",
    objective: "Honest 14-day feedback from sensitive-skin testers before the relaunch.",
    audience: audience(["Sensitive skin", "New mums"], ["Skincare"], "Sensitive", ["Bangkok", "Central"], 25, 40),
    budgetMin: 40000,
    budgetMax: 55000,
    start: -480,
    end: 480,
    deadlines: { direction: -400, storyboard: -24, content: 192, posts: 264 },
    tier: "Nano",
    packageId: "starter",
    deliverables: "One feedback report per creator with before and after photos",
    platforms: ["Instagram", "YouTube"],
    announcedAt: -480,
    teamBrief:
      "Looking for creators with sensitive or acne-prone skin who will keep an honest fourteen-day diary, photograph it in the same light each day, and say it plainly if the cream does nothing.",
    clanPostedAt: -384,
    fullBrief:
      "Three skin types, 14 days each. Report the negatives. Photos must use the same light on day 1, 7 and 14.",
    attachments: [file("cica-ingredient-sheet.pdf", "960 KB")],
    stage: "production",
    leaderId: "u2",
    leaderFee: 16000,
    ndaAccepted: true,
    companyConfirmedLeader: true,
    codesUsed: 2,
    leadApps: [app("u2", "A structured 14-day diary.", "Silk Brow Pencil.", "Sensitive-skin audience.", "accepted", -460)],
    direction: direction(
      "The honest fortnight: three skin types, the same routine, no edits.",
      "Calm skin takes two weeks, not two hours.",
      "Soft daylight, bare faces, no retouching. Reference: clinical but warm.",
      "One feedback report per creator: rating, written review, day 1/7/14 photos",
      "Use the same light each time; write the negatives; note the texture honestly",
      "No filters; no 'cure' or 'treatment' claims; no comparisons by brand name",
      "approved",
      "",
      1,
    ),
    slots: [
      slot("s1", "Sensitive skin diary", "The fortnight on reactive skin", ["Skincare"], ["Sensitive skin"], ["Instagram"], ["Review", "Photo set"], 7000, -24, "u17"),
      slot("s2", "Student routine", "Two minutes a day, between classes", ["Skincare"], ["Students"], ["Instagram"], ["Review"], 7000, -24, "u5"),
      slot("s3", "Acne-prone check", "Does it sit under makeup", ["Skincare"], ["Acne-prone skin"], ["TikTok"], ["Review", "Vlog"], 7000, -24, "u9"),
    ],
    candidates: [
      { id: "cd1", slotId: "s1", creatorId: "u17", source: "invite", note: "Invited by Bam.", fit: 86, status: "confirmed", code: "BAM-1" },
      { id: "cd2", slotId: "s2", creatorId: "u5", source: "request", note: "I have kept a skin diary before.", fit: 83, status: "confirmed" },
      { id: "cd3", slotId: "s3", creatorId: "u9", source: "invite", note: "Invited by Bam.", fit: 78, status: "confirmed", code: "BAM-2" },
    ],
    members: [
      member("u17", "s1", 7000, sb("brandReview", 1)),
      member("u5", "s2", 7000, sb("leaderReview", 1)),
      member("u9", "s3", 7000, sb("leaderChanges", 1, "Scene 3 needs the same framing on both days, please reshoot that card.")),
    ],
    feed: [
      { t: -6, who: "Prae", text: "Submitted a storyboard (version 1).", kind: "" },
      { t: -8, who: "Bam", text: "Approved Prae's storyboard and sent it to the brand.", kind: "ok" },
      { t: -10, who: "Bam", text: "Asked Tan for changes on scene 3.", kind: "bad" },
      { t: -300, who: "Glow Beauty", text: "Approved the creative direction.", kind: "ok" },
    ],
    thread: [
      { t: -9, fromId: "c1", text: "Does the day-7 photo have to be the same time of day?", topic: "direction" },
      { t: -9, fromId: "u2", text: "Same light, not the same hour. I will note it in the template.", topic: "direction" },
    ],
  };

  /* 5. Posted and tracking, with dashboard data. */
  const content = (
    title: string,
    notes: string,
    link: string,
    code: string,
    rating?: number,
  ): Member["content"] => ({
    title,
    notes,
    rating,
    status: "approved",
    v: 2,
    fixes: 1,
    leaderComment: "",
    brandComment: "",
    link,
    code,
  });

  const k5: Campaign = {
    ...base("k5", "c2", "Sun Veil SPF50"),
    type: "Awareness",
    category: "Skincare",
    objective: "Make the new sunscreen known before the hot season.",
    audience: audience(["Office workers", "Students"], ["Skincare"], "Any", ["Nationwide"], 22, 40),
    budgetMin: 70000,
    budgetMax: 90000,
    start: -600,
    end: 192,
    deadlines: { direction: -520, storyboard: -400, content: -300, posts: -216 },
    tier: "Micro",
    packageId: "starter",
    deliverables: "2 videos per creator",
    platforms: ["TikTok", "YouTube"],
    commissionPct: 8,
    announcedAt: -600,
    teamBrief:
      "Two creators who test a primer under full makeup and film the eight-hour check honestly, including the parts that slip.",
    clanPostedAt: -504,
    fullBrief: "No white cast is the hero claim. SPF label must appear in the first 3 seconds.",
    attachments: [file("sunveil-approved-claims.pdf", "1.8 MB")],
    stage: "tracking",
    leaderId: "u3",
    leaderFee: 24000,
    ndaAccepted: true,
    companyConfirmedLeader: true,
    codesUsed: 1,
    postedAt: -216,
    leadApps: [app("u3", "A no-white-cast test in real sunlight.", "Night Repair Mask.", "Tutorial audience.", "accepted", -580)],
    direction: direction(
      "No white cast, in real sunlight, on three skin tones.",
      "Sunscreen you forget you are wearing.",
      "Hard noon light, outdoors, no colour grading.",
      "2 videos per creator",
      "Show the SPF label in the first 3 seconds; film outdoors",
      "No indoor-only shots; no claims beyond the approved sheet",
      "approved",
      "",
      1,
    ),
    slots: [
      slot("s1", "Hero sunlight test", "The outdoor test on three tones", ["Skincare"], ["Office workers"], ["YouTube"], ["Tutorial"], 12000, -300, "u3"),
      slot("s2", "Beach day clips", "A day out, reapplying", ["Skincare"], ["Students"], ["TikTok"], ["Vlog"], 10000, -300, "u11"),
      slot("s3", "Under-makeup check", "Does it pill under base", ["Skincare", "Makeup"], ["Office workers"], ["Instagram"], ["Review"], 10000, -300, "u20"),
    ],
    candidates: [
      { id: "cd1", slotId: "s1", creatorId: "u3", source: "request", note: "Leader slot.", fit: 90, status: "confirmed" },
      { id: "cd2", slotId: "s2", creatorId: "u11", source: "invite", note: "Invited by Pim.", fit: 81, status: "confirmed", code: "PIM-1" },
      { id: "cd3", slotId: "s3", creatorId: "u20", source: "request", note: "Under-makeup tests are my usual format.", fit: 77, status: "confirmed" },
    ],
    members: [
      member("u3", "s1", 12000, sb("approved", 1), content("No white cast: the noon test", "Three tones, same bench, no grading.", "https://example.com/post/pim-sunveil", "PIM15")),
      member("u11", "s2", 10000, sb("approved", 1), content("Beach day, two reapplications", "Clips from the pier.", "https://example.com/post/beam-sunveil", "BEAM15")),
      member("u20", "s3", 10000, sb("approved", 2), content("Under base, eight hours", "No pilling at hour eight.", "https://example.com/post/praw-sunveil", "PRAW15")),
    ],
    feed: [
      { t: -216, who: "Pim", text: "All posts are live. Tracking period started.", kind: "ok" },
      { t: -240, who: "Hana Skin", text: "Approved the final content.", kind: "ok" },
      { t: -290, who: "Hana Skin", text: "Asked for a fix (1/3): show the SPF label sooner.", kind: "bad" },
    ],
  };

  /* 6-8. More announcements on the campaign board, so the filters and the
     sorting have something to act on. */
  const k6: Campaign = {
    ...base("k6", "c3", "Barrier Repair Balm"),
    type: "Product feedback",
    category: "Skincare",
    objective: "Hear from sensitive-skin testers before the pharmacy listing.",
    audience: audience(["Sensitive skin", "New mums"], ["Skincare"], "Sensitive", ["Bangkok", "Central"], 25, 40),
    budgetMin: 28000,
    budgetMax: 38000,
    start: 240,
    end: 960,
    deadlines: { direction: 120, storyboard: 264, content: 432, posts: 504 },
    tier: "Nano",
    packageId: "starter",
    deliverables: "One 14-day diary per creator, 3 photos a week",
    platforms: ["Instagram"],
    announcedAt: -12,
    fullBrief:
      "Testers must stop other actives for the fortnight. The balm is a barrier product, not a treatment: no eczema or dermatitis claims anywhere.",
    attachments: [file("barrier-balm-testing-protocol.pdf", "1.1 MB")],
    feed: [{ t: -12, who: "Lumi Cosmetics", text: "Campaign created and sent to KoLab.", kind: "" }],
  };

  const k7: Campaign = {
    ...base("k7", "c1", "Sunrise Lip Oil"),
    type: "Awareness",
    category: "Makeup",
    objective: "Put the lip oil in front of students ahead of the festival season.",
    audience: audience(["Students"], ["Makeup", "Fashion"], "Any", ["Nationwide"], 18, 28),
    budgetMin: 60000,
    budgetMax: 85000,
    start: 336,
    end: 1056,
    deadlines: { direction: 168, storyboard: 360, content: 528, posts: 600 },
    tier: "Mid",
    packageId: "plus",
    deliverables: "2 videos and 1 photo set per creator",
    platforms: ["TikTok", "Instagram", "YouTube"],
    announcedAt: -72,
    fullBrief:
      "Eight creators, four shades, two each. The gloss must be shown in daylight; studio lighting flattens the shimmer. No mention of the discontinued previous formula.",
    attachments: [file("sunrise-shade-cards.pdf", "4.8 MB")],
    feed: [{ t: -72, who: "Glow Beauty", text: "Campaign created and sent to KoLab.", kind: "" }],
  };

  const k8: Campaign = {
    ...base("k8", "c2", "Daily Body Veil"),
    type: "Sales",
    category: "Body care",
    objective: "Drive first purchases through tracked links during the mid-month sale.",
    audience: audience(["Office workers", "Students"], ["Body care", "Wellness"], "Any", ["Bangkok"], 22, 35),
    budgetMin: 55000,
    budgetMax: 65000,
    start: 192,
    end: 744,
    deadlines: { direction: 108, storyboard: 240, content: 384, posts: 456 },
    tier: "Micro",
    packageId: "standard",
    // Left unset on purpose: the board shows an em dash rather than inventing one.
    platforms: ["TikTok", "Instagram"],
    commissionPct: 12,
    announcedAt: -6,
    fullBrief:
      "Tracked links only, one code per creator. Sale pricing may not appear on screen before the sale opens. Mock data: nothing in this prototype pays a commission out.",
    attachments: [],
    feed: [{ t: -6, who: "Hana Skin", text: "Campaign created and sent to KoLab.", kind: "" }],
  };

  /* 9. A second clan recruiting, so the clan board ranks more than one. */
  const k9: Campaign = {
    ...base("k9", "c3", "Cloud Mist Body Lotion"),
    type: "Awareness",
    category: "Body care",
    objective: "Make the lotion the easy answer for after-gym dryness.",
    audience: audience(["Students", "Men's grooming"], ["Body care", "Wellness"], "Any", ["Bangkok", "Central"], 18, 32),
    budgetMin: 55000,
    budgetMax: 75000,
    start: -48,
    end: 672,
    deadlines: { direction: -12, storyboard: 144, content: 312, posts: 384 },
    tier: "Mid",
    packageId: "starter",
    deliverables: "2 videos per creator plus one before-and-after photo set",
    platforms: ["TikTok", "YouTube"],
    announcedAt: -336,
    stage: "recruiting",
    leaderId: "u21",
    leaderFee: 20000,
    ndaAccepted: true,
    companyConfirmedLeader: true,
    codesUsed: 0,
    leadApps: [
      app(
        "u21",
        "The thirty-second routine: lotion on before the gym bag is even packed.",
        "Fresh Start Body Wash for Lumi Cosmetics.",
        "My audience is students and men's grooming, which is exactly this product's gap.",
        "accepted",
        -360,
      ),
    ],
    direction: direction(
      "The thirty-second routine: dry skin handled before you have left the changing room.",
      "On in thirty seconds, soft all day.",
      "Gym light and daylight, no gloss, real skin texture. Reference boards: morning runs, locker rooms.",
      "2 videos per creator plus one before-and-after photo set",
      "Film the texture close up; show the pump count; tag #ThirtySecondRoutine",
      "No airbrushing the skin; no before-and-after that changes the lighting; no medical claims",
      "approved",
      "",
      1,
    ),
    teamBrief:
      "Two creators who train and will film in a real changing room, not a studio. Show the texture honestly, and say so if it feels greasy.",
    clanPostedAt: -24,
    slots: [
      slot("s1", "Post-gym TikTok", "The thirty-second routine, filmed in the changing room", ["Body care"], ["Students"], ["TikTok"], ["Vlog"], 9500, 144),
      slot("s2", "Men's grooming YouTube", "Where a lotion fits into a bare-minimum routine", ["Body care", "Wellness"], ["Men's grooming"], ["YouTube"], ["Tutorial", "Review"], 11000, 144),
      slot("s3", "Texture close-up set", "The pump, the spread, the finish", ["Body care"], ["Students"], ["TikTok"], ["Photo set", "Editing"], 13000, 144),
    ],
    feed: [
      { t: -360, who: "KoLab team", text: "Matched Namo as Clan Leader.", kind: "ok" },
      { t: -24, who: "Namo", text: "Posted the clan with 3 open slots.", kind: "ok" },
    ],
  };

  const db: Db = {
    now: 0,
    nextId: 100,
    creators,
    companies,
    admins,
    campaigns: [k1, k2, k3, k4, k5, k6, k7, k8, k9],
    notifications: [
      { id: 1, to: "a1", text: "3 creators applied to lead Dewy Glow Serum. Match a Clan Leader.", t: -20, read: false, href: "/admin" },
      { id: 2, to: "a1", text: "5 candidates are waiting for selection on Velvet Lip Tint.", t: -30, read: false, href: "/admin" },
      { id: 3, to: "u6", text: "KoLab matched you as Clan Leader for Rice Water Toner. You have 48 hours to answer.", t: -12, read: false, href: "/inbox" },
      { id: 4, to: "c1", text: "Prae's storyboard is waiting for your review on Cica Calm Cream.", t: -6, read: false, href: "/campaigns/k4" },
      { id: 5, to: "u2", text: "Fah submitted a storyboard for your review.", t: -7, read: false, href: "/campaigns/k4" },
    ],
  };

  // Referral codes are per campaign; the seeded ones above are already spent.
  void REFERRAL_CODES_PER_CAMPAIGN;
  return db;
}

/**
 * Guard for the demo data: nobody may hold an offer, an invite or a request
 * while they are already in a running campaign (rule 5).
 */
export function seedConflicts(): string[] {
  const db = seed();
  const running = db.campaigns.filter(
    (c) => c.stage !== "open" && c.stage !== "offer" && c.stage !== "done",
  );
  const busy = new Set<string>();
  for (const c of running) {
    if (c.leaderId) busy.add(c.leaderId);
    for (const m of c.members) busy.add(m.creatorId);
  }
  const problems: string[] = [];
  for (const c of db.campaigns) {
    for (const a of c.leadApps)
      if (busy.has(a.creatorId) && ["pending", "offered"].includes(a.status))
        problems.push(`${a.creatorId} is busy but has a ${a.status} lead application on ${c.id}`);
    for (const x of c.candidates)
      if (busy.has(x.creatorId) && ["invited", "pending", "selected"].includes(x.status))
        problems.push(`${x.creatorId} is busy but has a ${x.status} candidacy on ${c.id}`);
  }
  return problems;
}
