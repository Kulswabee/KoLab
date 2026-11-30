import type { BadgeProps } from "@/components/ui/badge";
import type { CandidateStatus, LeadApplicationStatus, WorkStatus } from "./types";

type Tone = NonNullable<BadgeProps["tone"]>;

export const LEAD_STATUS: Record<LeadApplicationStatus, { label: string; tone: Tone }> = {
  pending: { label: "With KoLab", tone: "muted" },
  offered: { label: "Offer sent", tone: "warning" },
  accepted: { label: "Matched", tone: "success" },
  declined: { label: "Declined", tone: "danger" },
  expired: { label: "Expired", tone: "danger" },
  notChosen: { label: "Not selected", tone: "muted" },
  withdrawn: { label: "Withdrawn", tone: "muted" },
};

export const MY_LEAD_STATUS: Record<LeadApplicationStatus, { label: string; tone: Tone }> = {
  pending: { label: "Waiting for KoLab", tone: "muted" },
  offered: { label: "Offer: answer needed", tone: "warning" },
  accepted: { label: "You lead this", tone: "success" },
  declined: { label: "Declined by you", tone: "muted" },
  expired: { label: "Expired", tone: "danger" },
  notChosen: { label: "Not selected", tone: "muted" },
  withdrawn: { label: "Withdrawn", tone: "muted" },
};

export const CANDIDATE_STATUS: Record<CandidateStatus, { label: string; tone: Tone }> = {
  invited: { label: "Invite sent", tone: "warning" },
  pending: { label: "With KoLab", tone: "muted" },
  selected: { label: "Selected: confirm", tone: "warning" },
  confirmed: { label: "Confirmed", tone: "success" },
  rejected: { label: "Not selected", tone: "muted" },
  waitlist: { label: "Waitlisted", tone: "accent" },
  declined: { label: "Declined", tone: "danger" },
  withdrawn: { label: "Withdrawn", tone: "muted" },
};

export const WORK_STATUS: Record<WorkStatus, { label: string; tone: Tone }> = {
  draft: { label: "Not submitted", tone: "muted" },
  leaderReview: { label: "With the Clan Leader", tone: "warning" },
  leaderChanges: { label: "Leader asked for changes", tone: "danger" },
  brandReview: { label: "With the brand", tone: "warning" },
  brandChanges: { label: "Brand asked for changes", tone: "danger" },
  approved: { label: "Approved", tone: "success" },
};

export const STEP_TONE: Record<string, Tone> = {
  "Not started": "muted",
  "In progress": "accent",
  "Waiting for review": "warning",
  "Changes requested": "danger",
  Approved: "success",
};
