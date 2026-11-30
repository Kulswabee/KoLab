"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  MAX_FIXES,
  OFFER_HOURS,
  REFERRAL_CODES_PER_CAMPAIGN,
  TEAM_BRIEF_MAX,
} from "./catalog";
import { fitFor } from "./fit";
import { seed } from "./seed";
import type {
  Admin,
  Attachment,
  AudienceSpec,
  Campaign,
  CampaignType,
  Candidate,
  Category,
  Company,
  Creator,
  Db,
  Deadlines,
  Direction,
  Member,
  Platform,
  Preferences,
  Scene,
  Slot,
  Tier,
  WorkStatus,
} from "./types";

/* ---------- lookups ---------- */

export function findCreator(db: Db, id: string | null | undefined): Creator | undefined {
  if (!id) return undefined;
  return db.creators.find((c) => c.id === id);
}

export function findCompany(db: Db, id: string | null | undefined): Company | undefined {
  if (!id) return undefined;
  return db.companies.find((c) => c.id === id);
}

export function findAdmin(db: Db, id: string | null | undefined): Admin | undefined {
  if (!id) return undefined;
  return db.admins.find((a) => a.id === id);
}

export function findCampaign(db: Db, id: string | null | undefined): Campaign | undefined {
  if (!id) return undefined;
  return db.campaigns.find((c) => c.id === id);
}

export function nameOf(db: Db, id: string): string {
  return (
    findCreator(db, id)?.name ?? findCompany(db, id)?.name ?? findAdmin(db, id)?.name ?? "Someone"
  );
}

/** A campaign counts as running once a leader has accepted, until it closes. */
export function isRunning(campaign: Campaign): boolean {
  return campaign.stage !== "open" && campaign.stage !== "offer" && campaign.stage !== "done";
}

export function memberOf(campaign: Campaign, creatorId: string): Member | undefined {
  return campaign.members.find((m) => m.creatorId === creatorId);
}

/** Rule 5: one active campaign per creator, as leader or as member. */
export function activeCampaignOf(db: Db, creatorId: string): Campaign | undefined {
  return db.campaigns.find(
    (c) => isRunning(c) && (c.leaderId === creatorId || memberOf(c, creatorId) !== undefined),
  );
}

export function isBusy(db: Db, creatorId: string): boolean {
  return activeCampaignOf(db, creatorId) !== undefined;
}

export function statusOf(
  db: Db,
  creatorId: string,
): { label: string; tone: "success" | "warning" } {
  return isBusy(db, creatorId)
    ? { label: "In a campaign", tone: "warning" }
    : { label: "Available", tone: "success" };
}

/** Why this creator cannot take new work, or null when they can. */
export function busyBlocker(db: Db, creatorId: string): string | null {
  const active = activeCampaignOf(db, creatorId);
  if (!active) return null;
  return `You are in an active campaign (${active.product}). Finish it before taking another.`;
}

export function openOffer(campaign: Campaign) {
  return campaign.leadApps.find((a) => a.status === "offered");
}

export function codesLeft(campaign: Campaign): number {
  return Math.max(0, REFERRAL_CODES_PER_CAMPAIGN - campaign.codesUsed);
}

export function slotOf(campaign: Campaign, slotId: string): Slot | undefined {
  return campaign.slots.find((s) => s.id === slotId);
}

/** The whole budget: the leader's fee plus every slot fee. */
export function campaignTotal(campaign: Campaign): number {
  return campaign.leaderFee + campaign.slots.reduce((sum, s) => sum + s.fee, 0);
}

/* ---------- internal helpers ---------- */

function notify(db: Db, to: string, text: string, href?: string) {
  db.nextId += 1;
  db.notifications.unshift({ id: db.nextId, to, text, t: db.now, read: false, href });
}

function addFeed(
  db: Db,
  campaign: Campaign,
  who: string,
  text: string,
  kind: "" | "ok" | "bad" = "",
) {
  campaign.feed.unshift({ t: db.now, who, text, kind });
}

function notifyClan(db: Db, campaign: Campaign, text: string, except?: string) {
  const people = [campaign.leaderId, ...campaign.members.map((m) => m.creatorId)];
  for (const id of people) {
    if (!id || id === except) continue;
    notify(db, id, text, `/campaigns/${campaign.id}`);
  }
}

/** Offer countdowns, confirm windows and campaign end dates. */
function runTimers(db: Db) {
  for (const campaign of db.campaigns) {
    for (const app of campaign.leadApps) {
      if (app.status !== "offered" || app.offeredAt === null) continue;
      const left = OFFER_HOURS - (db.now - app.offeredAt);
      const creator = findCreator(db, app.creatorId);
      if (!creator) continue;
      if (left <= 0) {
        app.status = "expired";
        campaign.stage = "open";
        notify(db, app.creatorId, `Your offer to lead ${campaign.product} expired.`);
        for (const admin of db.admins)
          notify(
            db,
            admin.id,
            `${creator.name} did not answer within 48 hours. Match another leader for ${campaign.product}.`,
            "/admin",
          );
      } else if (left <= 12 && !app.reminded) {
        app.reminded = true;
        notify(
          db,
          app.creatorId,
          `Reminder: ${Math.ceil(left)} hours left to answer the offer for ${campaign.product}.`,
          "/inbox",
        );
      }
    }
    for (const candidate of campaign.candidates) {
      if (candidate.status !== "selected" || !candidate.selectedAt) continue;
      if (db.now - candidate.selectedAt >= OFFER_HOURS) {
        candidate.status = "declined";
        notify(db, candidate.creatorId, `Your place on ${campaign.product} expired.`);
        for (const admin of db.admins)
          notify(db, admin.id, `A selected creator did not confirm on ${campaign.product}.`, "/admin");
      }
    }
    if (campaign.stage === "tracking" && db.now >= campaign.end && !campaign.endNoted) {
      campaign.endNoted = true;
      notify(
        db,
        campaign.companyId,
        `The tracking period for ${campaign.product} has ended. Rate the clan to close it.`,
        `/campaigns/${campaign.id}`,
      );
    }
  }
}

/** Rule 5: committing to one campaign withdraws everything else. */
function commitToCampaign(db: Db, creatorId: string, keepId: string) {
  const name = nameOf(db, creatorId);
  for (const campaign of db.campaigns) {
    if (campaign.id === keepId) continue;
    for (const app of campaign.leadApps) {
      if (app.creatorId !== creatorId) continue;
      if (app.status === "offered") {
        app.status = "withdrawn";
        for (const admin of db.admins)
          notify(
            db,
            admin.id,
            `${name} took another campaign. Match a new leader for ${campaign.product}.`,
            "/admin",
          );
      } else if (app.status === "pending") {
        app.status = "withdrawn";
      }
    }
    for (const candidate of campaign.candidates) {
      if (candidate.creatorId !== creatorId) continue;
      if (["invited", "pending", "selected", "waitlist"].includes(candidate.status))
        candidate.status = "withdrawn";
    }
  }
}

export interface NewCampaignInput {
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
  platforms: Platform[];
  fullBrief: string;
  attachments: Attachment[];
}

export interface NewSlotInput {
  title: string;
  angle: string;
  requirements: Slot["requirements"];
  fee: number;
  deadline: number;
}

interface StoreState {
  db: Db;
  session: { userId: string | null };

  login: (userId: string | null) => void;
  logout: () => void;
  signUp: (kind: "creator" | "company") => string;
  submitVerification: (name: string, handle: string) => void;
  approveVerification: (userId: string) => void;
  savePreferences: (prefs: Preferences) => void;

  skipHours: (hours: number) => void;
  skipToEnd: (campaignId: string) => void;
  resetDemo: () => void;

  /* company */
  createCampaign: (input: NewCampaignInput) => string;
  confirmLeader: (campaignId: string) => void;
  reviewDirection: (campaignId: string, accept: boolean, comment: string) => string | null;
  completeCampaign: (campaignId: string, rating: number, review: string) => void;

  /* KoLab */
  matchLeader: (campaignId: string, creatorId: string) => void;
  decideCandidate: (
    campaignId: string,
    candidateId: string,
    decision: "selected" | "rejected" | "waitlist",
  ) => string | null;
  releasePayment: (campaignId: string) => void;

  /* creator: leading */
  applyToLead: (campaignId: string, idea: string, pastWork: string, whyFit: string) => string | null;
  acceptLeadOffer: (campaignId: string) => void;
  declineLeadOffer: (campaignId: string) => void;
  acceptNda: (campaignId: string) => void;
  saveDirection: (campaignId: string, direction: Omit<Direction, "status" | "v">, submit: boolean) => string | null;
  postClan: (
    campaignId: string,
    slots: NewSlotInput[],
    leaderFee: number,
    teamBrief: string,
  ) => string | null;
  inviteCreator: (campaignId: string, slotId: string, creatorId: string, note: string) => string | null;

  /* creator: joining */
  requestToJoin: (campaignId: string, slotId: string, note: string) => string | null;
  answerInvite: (campaignId: string, candidateId: string, accept: boolean) => string | null;
  confirmPlace: (campaignId: string, candidateId: string) => string | null;

  /* work */
  saveStoryboard: (
    campaignId: string,
    scenes: Scene[],
    hook: string,
    cta: string,
    hashtags: string,
    disclosure: string,
  ) => string | null;
  submitContent: (campaignId: string, title: string, notes: string, rating?: number) => string | null;
  reviewWork: (
    campaignId: string,
    creatorId: string,
    kind: "storyboard" | "content",
    accept: boolean,
    comment: string,
  ) => string | null;
  addPost: (campaignId: string, link: string, code: string) => void;
  startTracking: (campaignId: string) => string | null;
  rateMember: (campaignId: string, creatorId: string, rating: number) => void;

  postMessage: (campaignId: string, topic: string, text: string) => void;
  markNotificationsRead: () => void;
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => {
      const edit = (fn: (db: Db) => void) => {
        const db: Db = JSON.parse(JSON.stringify(get().db));
        fn(db);
        set({ db });
      };
      const me = () => get().session.userId;

      return {
        db: seed(),
        session: { userId: null },

        login: (userId) => set({ session: { userId } }),
        logout: () => set({ session: { userId: null } }),

        signUp: (kind) => {
          const db: Db = JSON.parse(JSON.stringify(get().db));
          db.nextId += 1;
          let id: string;
          if (kind === "creator") {
            id = `u${db.nextId}`;
            db.creators.push({
              id,
              name: "New creator",
              handle: "@new.creator",
              initials: "NC",
              color: "#91B2DD",
              platform: "TikTok",
              followers: 2500,
              engagement: 6,
              segments: [],
              categories: [],
              styles: [],
              region: "Bangkok",
              rating: 0,
              experienced: false,
              verified: "none",
              prefs: {
                categories: [],
                segments: [],
                platforms: [],
                styles: [],
                minFee: 5000,
                availableFrom: db.now,
                set: false,
              },
              history: [],
              portfolio: [],
            });
          } else {
            id = `c${db.nextId}`;
            db.companies.push({
              id,
              name: "New brand",
              initials: "NB",
              color: "#E58F7E",
              contact: "KOL contact",
              verified: "none",
            });
          }
          set({ db, session: { userId: id } });
          return id;
        },

        submitVerification: (name, handle) => {
          const userId = me();
          if (!userId) return;
          edit((db) => {
            const account = findCreator(db, userId) ?? findCompany(db, userId);
            if (!account) return;
            account.verified = "pending";
            if (name) {
              account.name = name;
              account.initials = name.slice(0, 2).toUpperCase();
            }
            if (handle && "handle" in account) account.handle = handle;
            for (const admin of db.admins)
              notify(db, admin.id, `${account.name} submitted verification.`, "/admin");
          });
        },

        approveVerification: (userId) =>
          edit((db) => {
            const account = findCreator(db, userId) ?? findCompany(db, userId);
            if (!account) return;
            account.verified = "verified";
            notify(db, userId, "KoLab verified your account. You can use the full platform.");
          }),

        savePreferences: (prefs) => {
          const userId = me();
          if (!userId) return;
          edit((db) => {
            const creator = findCreator(db, userId);
            if (!creator) return;
            creator.prefs = { ...prefs, set: true };
          });
        },

        skipHours: (hours) =>
          edit((db) => {
            db.now += hours;
            runTimers(db);
          }),

        skipToEnd: (campaignId) =>
          edit((db) => {
            const campaign = findCampaign(db, campaignId);
            if (!campaign) return;
            if (campaign.end > db.now) db.now = campaign.end;
            runTimers(db);
          }),

        resetDemo: () => set({ db: seed(), session: { userId: null } }),

        createCampaign: (input) => {
          const userId = me();
          const db: Db = JSON.parse(JSON.stringify(get().db));
          db.nextId += 1;
          const id = `k${db.nextId}`;
          db.campaigns.unshift({
            id,
            companyId: userId ?? "",
            product: input.product,
            objective: input.objective,
            type: input.type,
            category: input.category,
            audience: input.audience,
            budgetMin: input.budgetMin,
            budgetMax: input.budgetMax,
            start: input.start,
            end: input.end,
            deadlines: input.deadlines,
            tier: input.tier,
            packageId: input.packageId,
            deliverables: input.deliverables,
            platforms: input.platforms,
            // Display-only mock; a brand sets no commission through this form.
            commissionPct: 0,
            announcedAt: db.now,
            fullBrief: input.fullBrief,
            attachments: input.attachments,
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
            feed: [{ t: db.now, who: nameOf(db, userId ?? ""), text: "Campaign created and sent to KoLab.", kind: "" }],
            thread: [],
            postedAt: null,
            rating: 0,
            review: "",
            memberRatings: [],
            paymentReleased: false,
          });
          for (const admin of db.admins)
            notify(db, admin.id, `${nameOf(db, userId ?? "")} created ${input.product}.`, "/admin");
          set({ db });
          return id;
        },

        confirmLeader: (campaignId) =>
          edit((db) => {
            const campaign = findCampaign(db, campaignId);
            if (!campaign || !campaign.leaderId) return;
            campaign.companyConfirmedLeader = true;
            addFeed(db, campaign, nameOf(db, campaign.companyId), `Confirmed ${nameOf(db, campaign.leaderId)} as Clan Leader.`, "ok");
            notify(db, campaign.leaderId, `${nameOf(db, campaign.companyId)} confirmed you as Clan Leader.`, `/campaigns/${campaign.id}`);
          }),

        reviewDirection: (campaignId, accept, comment) => {
          const campaign = findCampaign(get().db, campaignId);
          if (!campaign?.direction) return "Nothing to review.";
          if (!accept && !comment.trim()) return "Write a comment so the leader knows what to change.";
          edit((db) => {
            const c = findCampaign(db, campaignId);
            if (!c?.direction || !c.leaderId) return;
            const brand = nameOf(db, c.companyId);
            if (accept) {
              c.direction.status = "approved";
              c.stage = "recruiting";
              addFeed(db, c, brand, "Approved the creative direction.", "ok");
              notify(db, c.leaderId, `${brand} approved your direction for ${c.product}. Post the clan to find creators.`, `/campaigns/${c.id}`);
            } else {
              c.direction.status = "changes";
              c.direction.comment = comment;
              c.stage = "directionChanges";
              addFeed(db, c, brand, `Asked for changes to the direction: “${comment}”`, "bad");
              notify(db, c.leaderId, `${brand} asked for changes to your direction for ${c.product}.`, `/campaigns/${c.id}`);
            }
          });
          return null;
        },

        completeCampaign: (campaignId, rating, review) =>
          edit((db) => {
            const campaign = findCampaign(db, campaignId);
            if (!campaign) return;
            const brand = nameOf(db, campaign.companyId);
            campaign.stage = "done";
            campaign.rating = rating;
            campaign.review = review || "Thank you for the work.";
            const people = [campaign.leaderId, ...campaign.members.map((m) => m.creatorId)];
            for (const id of people) {
              const creator = findCreator(db, id);
              if (!creator) continue;
              creator.history.unshift({
                campaign: campaign.product,
                brand,
                type: campaign.type,
                role: id === campaign.leaderId ? "Clan Leader" : "Member",
                rating,
              });
              const sum = creator.history.reduce((t, h) => t + h.rating, 0);
              creator.rating = Math.round((sum / creator.history.length) * 10) / 10;
              notify(db, creator.id, `${campaign.product} is complete. ${brand} rated the clan ${rating}/5.`);
            }
            addFeed(db, campaign, brand, `Completed the campaign and rated the clan ${rating}/5.`, "ok");
            for (const admin of db.admins)
              notify(db, admin.id, `${campaign.product} is complete. Release the payment.`, "/admin");
          }),

        matchLeader: (campaignId, creatorId) =>
          edit((db) => {
            const campaign = findCampaign(db, campaignId);
            if (!campaign) return;
            const app = campaign.leadApps.find((a) => a.creatorId === creatorId);
            if (!app) return;
            app.status = "offered";
            app.offeredAt = db.now;
            app.reminded = false;
            campaign.stage = "offer";
            addFeed(db, campaign, "KoLab team", `Matched ${nameOf(db, creatorId)} as Clan Leader. Offer sent.`, "");
            notify(db, creatorId, `KoLab matched you as Clan Leader for ${campaign.product}. You have 48 hours to answer.`, "/inbox");
            notify(db, campaign.companyId, `KoLab matched ${nameOf(db, creatorId)} as Clan Leader for ${campaign.product}.`, `/campaigns/${campaign.id}`);
          }),

        decideCandidate: (campaignId, candidateId, decision) => {
          const db0 = get().db;
          const campaign = findCampaign(db0, campaignId);
          const candidate = campaign?.candidates.find((c) => c.id === candidateId);
          if (!campaign || !candidate) return "Candidate not found.";
          if (decision === "selected" && isBusy(db0, candidate.creatorId))
            return "This creator is already in an active campaign.";
          edit((db) => {
            const c = findCampaign(db, campaignId);
            const cand = c?.candidates.find((x) => x.id === candidateId);
            if (!c || !cand) return;
            cand.status = decision;
            const slot = slotOf(c, cand.slotId);
            if (decision === "selected") {
              cand.selectedAt = db.now;
              notify(db, cand.creatorId, `KoLab selected you for “${slot?.title}” on ${c.product}. Confirm within 48 hours.`, "/inbox");
            } else if (decision === "rejected") {
              notify(db, cand.creatorId, `You were not selected for “${slot?.title}” on ${c.product}.`);
            } else {
              notify(db, cand.creatorId, `You are on the waitlist for “${slot?.title}” on ${c.product}.`);
            }
          });
          return null;
        },

        releasePayment: (campaignId) =>
          edit((db) => {
            const campaign = findCampaign(db, campaignId);
            if (!campaign) return;
            campaign.paymentReleased = true;
            addFeed(db, campaign, "KoLab team", "Released the payment to the clan.", "ok");
            notifyClan(db, campaign, `KoLab released the payment for ${campaign.product}.`);
          }),

        applyToLead: (campaignId, idea, pastWork, whyFit) => {
          const db0 = get().db;
          const userId = me();
          const creator = findCreator(db0, userId);
          const campaign = findCampaign(db0, campaignId);
          if (!creator || !campaign) return "Something went wrong.";
          if (creator.verified !== "verified") return "Only verified creators can apply to lead.";
          if (!creator.experienced)
            return "Leading is open to experienced creators. Join a clan as a member first.";
          const blocker = busyBlocker(db0, creator.id);
          if (blocker) return blocker;
          const existing = campaign.leadApps.find((a) => a.creatorId === creator.id);
          if (existing && ["pending", "offered", "accepted"].includes(existing.status))
            return "You already applied to lead this campaign.";
          if (!idea.trim() || !whyFit.trim()) return "Add your idea and why you fit.";
          edit((db) => {
            const c = findCampaign(db, campaignId);
            if (!c) return;
            const fresh = {
              creatorId: creator.id,
              idea,
              pastWork,
              whyFit,
              status: "pending" as const,
              offeredAt: null,
            };
            const index = c.leadApps.findIndex((a) => a.creatorId === creator.id);
            if (index >= 0) c.leadApps[index] = fresh;
            else c.leadApps.push(fresh);
            for (const admin of db.admins)
              notify(db, admin.id, `${creator.name} applied to lead ${c.product}.`, "/admin");
          });
          return null;
        },

        acceptLeadOffer: (campaignId) => {
          const userId = me();
          if (!userId) return;
          edit((db) => {
            const campaign = findCampaign(db, campaignId);
            if (!campaign) return;
            const name = nameOf(db, userId);
            for (const app of campaign.leadApps) {
              if (app.creatorId === userId) app.status = "accepted";
              else if (app.status === "pending") {
                app.status = "notChosen";
                notify(db, app.creatorId, `KoLab matched another leader for ${campaign.product}.`);
              }
            }
            campaign.leaderId = userId;
            campaign.stage = "direction";
            addFeed(db, campaign, name, "Accepted the offer and is now Clan Leader.", "ok");
            notify(db, campaign.companyId, `${name} accepted and will lead ${campaign.product}. Confirm the match on the campaign page.`, `/campaigns/${campaign.id}`);
            commitToCampaign(db, userId, campaign.id);
          });
        },

        declineLeadOffer: (campaignId) => {
          const userId = me();
          if (!userId) return;
          edit((db) => {
            const campaign = findCampaign(db, campaignId);
            if (!campaign) return;
            const app = campaign.leadApps.find((a) => a.creatorId === userId);
            if (!app) return;
            app.status = "declined";
            campaign.stage = "open";
            for (const admin of db.admins)
              notify(db, admin.id, `${nameOf(db, userId)} declined ${campaign.product}. Match another leader.`, "/admin");
          });
        },

        acceptNda: (campaignId) =>
          edit((db) => {
            const campaign = findCampaign(db, campaignId);
            if (!campaign) return;
            campaign.ndaAccepted = true;
          }),

        saveDirection: (campaignId, fields, submit) => {
          if (submit && (!fields.concept.trim() || !fields.keyMessage.trim()))
            return "Add at least the concept and the key message before submitting.";
          edit((db) => {
            const campaign = findCampaign(db, campaignId);
            if (!campaign) return;
            const current = campaign.direction;
            campaign.direction = {
              ...fields,
              status: submit ? "review" : "draft",
              v: submit ? (current?.v ?? 0) + 1 : (current?.v ?? 0),
            };
            if (submit) {
              campaign.stage = "directionReview";
              addFeed(db, campaign, nameOf(db, campaign.leaderId ?? ""), `Submitted the creative direction (version ${campaign.direction.v}).`);
              notify(db, campaign.companyId, `${nameOf(db, campaign.leaderId ?? "")} submitted the direction for ${campaign.product}.`, `/campaigns/${campaign.id}`);
            }
          });
          return null;
        },

        postClan: (campaignId, slots, leaderFee, teamBrief) => {
          if (slots.length === 0) return "Add at least one slot.";
          if (slots.some((s) => !s.title.trim())) return "Every slot needs a title.";
          const brief = teamBrief.trim();
          if (!brief) return "Write a team brief: what kind of team are you after?";
          if (brief.length > TEAM_BRIEF_MAX)
            return `Keep the team brief under ${TEAM_BRIEF_MAX} characters.`;
          edit((db) => {
            const campaign = findCampaign(db, campaignId);
            if (!campaign) return;
            campaign.teamBrief = brief;
            campaign.clanPostedAt = db.now;
            campaign.slots = slots.map((s, i) => ({
              id: `s${i + 1}`,
              title: s.title,
              angle: s.angle,
              requirements: s.requirements,
              fee: s.fee,
              deadline: s.deadline,
              memberId: null,
            }));
            campaign.leaderFee = leaderFee;
            campaign.stage = "recruiting";
            addFeed(db, campaign, nameOf(db, campaign.leaderId ?? ""), `Posted the clan with ${slots.length} open slots.`, "ok");
            for (const admin of db.admins)
              notify(db, admin.id, `${campaign.product} is recruiting: ${slots.length} slots open.`, "/admin");
          });
          return null;
        },

        inviteCreator: (campaignId, slotId, creatorId, note) => {
          const db0 = get().db;
          const campaign = findCampaign(db0, campaignId);
          if (!campaign) return "Campaign not found.";
          if (codesLeft(campaign) <= 0) return "You have used all of your invite codes.";
          if (isBusy(db0, creatorId)) return "This creator is already in an active campaign.";
          if (campaign.candidates.some((c) => c.creatorId === creatorId && c.status !== "withdrawn"))
            return "This creator is already on the shortlist.";
          if (!slotOf(campaign, slotId)) return "Pick a slot for the invite first.";
          edit((db) => {
            const c = findCampaign(db, campaignId);
            if (!c) return;
            const creator = findCreator(db, creatorId);
            const slot = slotOf(c, slotId);
            if (!creator || !slot) return;
            db.nextId += 1;
            const code = `${nameOf(db, c.leaderId ?? "").toUpperCase()}-${c.codesUsed + 1}`;
            c.codesUsed += 1;
            c.candidates.push({
              id: `cd${db.nextId}`,
              slotId,
              creatorId,
              source: "invite",
              note,
              fit: fitFor(creator, slot).score,
              status: "invited",
              code,
            });
            notify(db, creatorId, `${nameOf(db, c.leaderId ?? "")} invited you to “${slot.title}” on ${c.product}.`, "/inbox");
          });
          return null;
        },

        requestToJoin: (campaignId, slotId, note) => {
          const db0 = get().db;
          const userId = me();
          const creator = findCreator(db0, userId);
          const campaign = findCampaign(db0, campaignId);
          const slot = campaign ? slotOf(campaign, slotId) : undefined;
          if (!creator || !campaign || !slot) return "Something went wrong.";
          if (creator.verified !== "verified") return "Only verified creators can request a place.";
          if (!creator.prefs.set) return "Set your preferences first, so KoLab can match you.";
          const blocker = busyBlocker(db0, creator.id);
          if (blocker) return blocker;
          if (campaign.candidates.some((c) => c.creatorId === creator.id && c.status !== "withdrawn" && c.status !== "rejected"))
            return "You already have a request on this clan.";
          edit((db) => {
            const c = findCampaign(db, campaignId);
            const s = c ? slotOf(c, slotId) : undefined;
            if (!c || !s) return;
            db.nextId += 1;
            c.candidates.push({
              id: `cd${db.nextId}`,
              slotId,
              creatorId: creator.id,
              source: "request",
              note,
              fit: fitFor(creator, s).score,
              status: "pending",
            });
            for (const admin of db.admins)
              notify(db, admin.id, `${creator.name} requested “${s.title}” on ${c.product}.`, "/admin");
          });
          return null;
        },

        answerInvite: (campaignId, candidateId, accept) => {
          const db0 = get().db;
          const userId = me();
          if (!userId) return "Not signed in.";
          if (accept) {
            const blocker = busyBlocker(db0, userId);
            if (blocker) return blocker;
          }
          edit((db) => {
            const campaign = findCampaign(db, campaignId);
            const candidate = campaign?.candidates.find((c) => c.id === candidateId);
            if (!campaign || !candidate) return;
            candidate.status = accept ? "pending" : "declined";
            const slot = slotOf(campaign, candidate.slotId);
            if (accept) {
              for (const admin of db.admins)
                notify(db, admin.id, `${nameOf(db, userId)} accepted an invite for “${slot?.title}” on ${campaign.product}. Confirm the selection.`, "/admin");
            } else if (campaign.leaderId) {
              notify(db, campaign.leaderId, `${nameOf(db, userId)} declined your invite for ${campaign.product}.`);
            }
          });
          return null;
        },

        confirmPlace: (campaignId, candidateId) => {
          const db0 = get().db;
          const userId = me();
          if (!userId) return "Not signed in.";
          const blocker = busyBlocker(db0, userId);
          if (blocker) return blocker;
          edit((db) => {
            const campaign = findCampaign(db, campaignId);
            const candidate = campaign?.candidates.find((c) => c.id === candidateId);
            if (!campaign || !candidate) return;
            const slot = slotOf(campaign, candidate.slotId);
            if (!slot) return;
            candidate.status = "confirmed";
            slot.memberId = userId;
            campaign.members.push({
              creatorId: userId,
              slotId: slot.id,
              fee: slot.fee,
              storyboard: null,
              content: null,
            });
            addFeed(db, campaign, nameOf(db, userId), `Joined the clan for “${slot.title}”.`, "ok");
            if (campaign.leaderId)
              notify(db, campaign.leaderId, `${nameOf(db, userId)} confirmed for “${slot.title}”.`, `/campaigns/${campaign.id}`);
            // Everyone in: production starts.
            if (campaign.slots.every((s) => s.memberId)) {
              campaign.stage = "production";
              addFeed(db, campaign, "KoLab team", "The clan is complete. Storyboards can start.", "ok");
              notifyClan(db, campaign, `The clan for ${campaign.product} is complete. Start your storyboard.`);
              notify(db, campaign.companyId, `The clan for ${campaign.product} is complete.`, `/campaigns/${campaign.id}`);
            }
            commitToCampaign(db, userId, campaign.id);
          });
          return null;
        },

        saveStoryboard: (campaignId, scenes, hook, cta, hashtags, disclosure) => {
          const userId = me();
          if (!userId) return "Not signed in.";
          if (scenes.length < 3) return "A storyboard needs at least 3 scenes.";
          if (scenes.length > 8) return "Keep it to 8 scenes at most.";
          if (scenes.some((s) => !s.shot.trim())) return "Every scene needs a shot description.";
          if (!hook.trim()) return "Add the hook: the first three seconds.";
          edit((db) => {
            const campaign = findCampaign(db, campaignId);
            const member = campaign ? memberOf(campaign, userId) : undefined;
            if (!campaign || !member) return;
            const current = member.storyboard;
            member.storyboard = {
              scenes,
              hook,
              cta,
              hashtags,
              disclosure,
              status: "leaderReview",
              v: (current?.v ?? 0) + 1,
              leaderComment: current?.leaderComment ?? "",
              brandComment: current?.brandComment ?? "",
            };
            addFeed(db, campaign, nameOf(db, userId), `Submitted a storyboard (version ${member.storyboard.v}).`);
            if (campaign.leaderId)
              notify(db, campaign.leaderId, `${nameOf(db, userId)} submitted a storyboard for your review.`, `/campaigns/${campaign.id}`);
          });
          return null;
        },

        submitContent: (campaignId, title, notes, rating) => {
          const userId = me();
          if (!userId) return "Not signed in.";
          if (!title.trim() || !notes.trim()) return "Add a title and a short description.";
          const campaign = findCampaign(get().db, campaignId);
          const member = campaign ? memberOf(campaign, userId) : undefined;
          if (!campaign || !member) return "You are not in this clan.";
          if (member.storyboard?.status !== "approved")
            return "Your storyboard must be approved before you upload content.";
          edit((db) => {
            const c = findCampaign(db, campaignId);
            const m = c ? memberOf(c, userId) : undefined;
            if (!c || !m) return;
            const current = m.content;
            m.content = {
              title,
              notes,
              rating,
              status: "leaderReview",
              v: (current?.v ?? 0) + 1,
              fixes: current?.fixes ?? 0,
              leaderComment: current?.leaderComment ?? "",
              brandComment: current?.brandComment ?? "",
              link: current?.link ?? "",
              code: current?.code ?? "",
            };
            addFeed(db, c, nameOf(db, userId), `Uploaded content (version ${m.content.v}).`);
            if (c.leaderId)
              notify(db, c.leaderId, `${nameOf(db, userId)} uploaded content for your review.`, `/campaigns/${c.id}`);
          });
          return null;
        },

        reviewWork: (campaignId, creatorId, kind, accept, comment) => {
          const db0 = get().db;
          const userId = me();
          const campaign = findCampaign(db0, campaignId);
          const member = campaign ? memberOf(campaign, creatorId) : undefined;
          const item = kind === "storyboard" ? member?.storyboard : member?.content;
          if (!campaign || !member || !item) return "Nothing to review.";
          const asLeader = userId === campaign.leaderId;
          const asBrand = userId === campaign.companyId;
          if (!asLeader && !asBrand) return "Only the Clan Leader or the brand can review this.";
          if (!accept && !comment.trim()) return "Write a comment so the creator knows what to change.";
          if (
            !accept &&
            asBrand &&
            kind === "content" &&
            member.content &&
            member.content.fixes >= MAX_FIXES
          )
            return `All ${MAX_FIXES} fixes are used. This upload can only be approved.`;
          edit((db) => {
            const c = findCampaign(db, campaignId);
            const m = c ? memberOf(c, creatorId) : undefined;
            if (!c || !m) return;
            const work = kind === "storyboard" ? m.storyboard : m.content;
            if (!work) return;
            const who = nameOf(db, userId ?? "");
            const what = kind === "storyboard" ? "storyboard" : "content";
            if (asLeader) {
              if (accept) {
                work.status = "brandReview";
                addFeed(db, c, who, `Approved ${nameOf(db, creatorId)}'s ${what} and sent it to the brand.`, "ok");
                notify(db, c.companyId, `${nameOf(db, creatorId)}'s ${what} is waiting for your review on ${c.product}.`, `/campaigns/${c.id}`);
                notify(db, creatorId, `Your ${what} passed the Clan Leader's review.`, `/campaigns/${c.id}`);
              } else {
                work.status = "leaderChanges";
                work.leaderComment = comment;
                addFeed(db, c, who, `Asked ${nameOf(db, creatorId)} for changes on the ${what}.`, "bad");
                notify(db, creatorId, `The Clan Leader asked for changes on your ${what}.`, `/campaigns/${c.id}`);
              }
            } else {
              if (accept) {
                work.status = "approved";
                addFeed(db, c, who, `Approved ${nameOf(db, creatorId)}'s ${what}.`, "ok");
                notify(db, creatorId, `The brand approved your ${what}.`, `/campaigns/${c.id}`);
                if (c.leaderId) notify(db, c.leaderId, `The brand approved ${nameOf(db, creatorId)}'s ${what}.`, `/campaigns/${c.id}`);
                // Everyone's content approved: time to post.
                if (kind === "content" && c.members.every((x) => x.content?.status === "approved")) {
                  c.stage = "posting";
                  notifyClan(db, c, `All content on ${c.product} is approved. Add your post links.`);
                }
              } else {
                work.status = "brandChanges";
                work.brandComment = comment;
                if (kind === "content" && m.content) m.content.fixes += 1;
                const counter = kind === "content" && m.content ? ` (${m.content.fixes}/${MAX_FIXES})` : "";
                addFeed(db, c, who, `Asked for a fix${counter} on ${nameOf(db, creatorId)}'s ${what}: “${comment}”`, "bad");
                notify(db, creatorId, `The brand asked for a fix${counter} on your ${what}.`, `/campaigns/${c.id}`);
                if (c.leaderId) notify(db, c.leaderId, `The brand asked for a fix on ${nameOf(db, creatorId)}'s ${what}.`, `/campaigns/${c.id}`);
              }
            }
          });
          return null;
        },

        addPost: (campaignId, link, code) => {
          const userId = me();
          if (!userId) return;
          edit((db) => {
            const campaign = findCampaign(db, campaignId);
            const member = campaign ? memberOf(campaign, userId) : undefined;
            if (!campaign || !member || !member.content) return;
            member.content.link = link;
            member.content.code = code || `${nameOf(db, userId).toUpperCase()}10`;
            addFeed(db, campaign, nameOf(db, userId), "Added a post link.");
          });
        },

        startTracking: (campaignId) => {
          const campaign = findCampaign(get().db, campaignId);
          if (!campaign) return "Campaign not found.";
          if (!campaign.members.every((m) => m.content?.link))
            return "Every member needs to add their post link first.";
          edit((db) => {
            const c = findCampaign(db, campaignId);
            if (!c) return;
            c.stage = "tracking";
            c.postedAt = db.now;
            if (c.end <= db.now + 24) c.end = db.now + 24 * 14;
            addFeed(db, c, nameOf(db, c.leaderId ?? ""), "All posts are live. Tracking period started.", "ok");
            notify(db, c.companyId, `Content for ${c.product} is live. The dashboard is running.`, `/campaigns/${c.id}`);
          });
          return null;
        },

        rateMember: (campaignId, creatorId, rating) =>
          edit((db) => {
            const campaign = findCampaign(db, campaignId);
            if (!campaign) return;
            const existing = campaign.memberRatings.find((r) => r.creatorId === creatorId);
            if (existing) existing.rating = rating;
            else campaign.memberRatings.push({ creatorId, rating });
          }),

        postMessage: (campaignId, topic, text) => {
          const userId = me();
          if (!userId || !text.trim()) return;
          edit((db) => {
            const campaign = findCampaign(db, campaignId);
            if (!campaign) return;
            campaign.thread.push({ t: db.now, fromId: userId, text: text.trim(), topic });
            const sender = nameOf(db, userId);
            const people = [
              campaign.companyId,
              campaign.leaderId,
              ...campaign.members.map((m) => m.creatorId),
            ];
            for (const to of people) {
              if (!to || to === userId) continue;
              notify(db, to, `${sender} wrote a message on ${campaign.product}.`, `/campaigns/${campaign.id}`);
            }
          });
        },

        markNotificationsRead: () => {
          const userId = me();
          if (!userId) return;
          edit((db) => {
            for (const n of db.notifications) if (n.to === userId) n.read = true;
          });
        },
      };
    },
    {
      name: "kolab-demo-v2",
      // Bumped when the campaign shape changes: the announcement boards added
      // platforms, a commission figure, posting times and the leader's team
      // brief. Demo data is seed data, so an older saved demo is reseeded
      // rather than patched field by field.
      version: 2,
      migrate: (persisted, from) => {
        if (from >= 2) return persisted as StoreState;
        const session = (persisted as Partial<StoreState> | undefined)?.session;
        // Keep whoever was signed in, so a reload does not drop out of the demo.
        return { db: seed(), session: session ?? { userId: null } } as StoreState;
      },
    },
  ),
);

export { MAX_FIXES, OFFER_HOURS, REFERRAL_CODES_PER_CAMPAIGN };
export type { WorkStatus };
