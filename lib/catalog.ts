/** The vocabularies a campaign, a creator and a slot are described with. */

export const CATEGORIES = [
  "Skincare",
  "Makeup",
  "Haircare",
  "Body care",
  "Fashion",
  "Wellness",
] as const;

export const SEGMENTS = [
  "Students",
  "Office workers",
  "New mums",
  "Sensitive skin",
  "Acne-prone skin",
  "Men's grooming",
] as const;

export const PLATFORMS = ["TikTok", "Instagram", "YouTube"] as const;

export const STYLES = ["Review", "Tutorial", "GRWM", "Vlog", "Photo set", "Editing"] as const;

export const REGIONS = ["Nationwide", "Bangkok", "Central", "North", "Northeast", "South"] as const;

export const SKIN_TYPES = ["Any", "Dry", "Oily", "Combination", "Sensitive"] as const;

/** Follower bands. A creator's tier follows their largest platform. */
export const TIERS = [
  { tier: "Nano", range: "under 10k followers", min: 0, max: 9_999 },
  { tier: "Micro", range: "10k – 50k followers", min: 10_000, max: 49_999 },
  { tier: "Mid", range: "50k followers and up", min: 50_000, max: Infinity },
] as const;

/** Packages replace "how many creators do you want" on the company form. */
export const PACKAGES = [
  { id: "starter", name: "Starter", creators: 3, blurb: "Three creators: a first, low-risk run." },
  { id: "standard", name: "Standard", creators: 5, blurb: "Five creators: the usual launch mix." },
  { id: "plus", name: "Plus", creators: 8, blurb: "Eight creators: a wider push." },
] as const;

export const CAMPAIGN_TYPES = [
  {
    type: "Product feedback",
    blurb: "Honest feedback on the product: ratings, written reviews, before and after.",
  },
  { type: "Awareness", blurb: "People see and remember the brand: views, likes, shares." },
  { type: "Sales", blurb: "Customers buy through tracked links and codes. Mock data only." },
] as const;

/** Each Clan Leader gets this many invite codes per campaign. */
export const REFERRAL_CODES_PER_CAMPAIGN = 3;

/** Hours a matched leader has to answer an offer. */
export const OFFER_HOURS = 48;

/** Fix requests the brand may make on final content. */
export const MAX_FIXES = 3;
