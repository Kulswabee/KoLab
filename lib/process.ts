import type { Campaign, Member } from "./types";

export type StepStatus =
  | "Not started"
  | "In progress"
  | "Waiting for review"
  | "Changes requested"
  | "Approved";

export interface Step {
  n: number;
  label: string;
  /** Who has to act on this step, when someone does. */
  reviewer?: "Clan Leader" | "Brand" | "KoLab";
  status: StepStatus;
  due?: number;
}

const STAGE_LABELS: Record<Campaign["stage"], string> = {
  open: "Open for leader applications",
  offer: "Offer sent, waiting for the leader",
  direction: "Leader writing the direction",
  directionReview: "Direction waiting for the brand",
  directionChanges: "Direction changes requested",
  recruiting: "Recruiting the clan",
  production: "Storyboards and content",
  posting: "Posting",
  tracking: "Tracking period",
  done: "Completed",
};

export function stageLabel(campaign: Campaign): string {
  return STAGE_LABELS[campaign.stage];
}

const ORDER: Campaign["stage"][] = [
  "open",
  "offer",
  "direction",
  "recruiting",
  "production",
  "posting",
  "tracking",
  "done",
];

function stageIndex(stage: Campaign["stage"]): number {
  if (stage === "directionReview" || stage === "directionChanges") return ORDER.indexOf("direction");
  return ORDER.indexOf(stage);
}

/** Rolls the clan's storyboards (or content) up into one step status. */
function workStatus(members: Member[], key: "storyboard" | "content"): StepStatus {
  if (members.length === 0) return "Not started";
  const items = members.map((m) => m[key]);
  if (items.every((i) => i?.status === "approved")) return "Approved";
  if (items.some((i) => i?.status === "leaderChanges" || i?.status === "brandChanges"))
    return "Changes requested";
  if (items.some((i) => i?.status === "leaderReview" || i?.status === "brandReview"))
    return "Waiting for review";
  if (items.some((i) => i !== null)) return "In progress";
  return "Not started";
}

/** The nine steps of the tracker, with the reviewer and deadline on each. */
export function buildSteps(campaign: Campaign): Step[] {
  const index = stageIndex(campaign.stage);
  const done = campaign.stage === "done";
  const at = (stage: Campaign["stage"]) => ORDER.indexOf(stage);

  const directionStatus: StepStatus = !campaign.direction
    ? index > at("direction")
      ? "Approved"
      : "Not started"
    : campaign.direction.status === "approved"
      ? "Approved"
      : campaign.direction.status === "review"
        ? "Waiting for review"
        : campaign.direction.status === "changes"
          ? "Changes requested"
          : "In progress";

  const filled = campaign.slots.filter((s) => s.memberId).length;
  const clanStatus: StepStatus =
    campaign.slots.length === 0
      ? index > at("recruiting")
        ? "Approved"
        : "Not started"
      : filled === campaign.slots.length
        ? "Approved"
        : campaign.candidates.some((c) => c.status === "pending")
          ? "Waiting for review"
          : "In progress";

  const steps: Step[] = [
    { n: 1, label: "Campaign created", status: "Approved" },
    {
      n: 2,
      label: "Leader matched and accepted",
      reviewer: "KoLab",
      status: campaign.leaderId ? "Approved" : index >= at("offer") ? "Waiting for review" : "In progress",
    },
    {
      n: 3,
      label: "Direction written and approved",
      reviewer: "Brand",
      status: directionStatus,
      due: campaign.deadlines.direction,
    },
    {
      n: 4,
      label: "Clan posted, members selected",
      reviewer: "KoLab",
      status: clanStatus,
    },
    {
      n: 5,
      label: "Storyboards reviewed",
      reviewer: "Clan Leader",
      status: done ? "Approved" : workStatus(campaign.members, "storyboard"),
      due: campaign.deadlines.storyboard,
    },
    {
      n: 6,
      label: "Content reviewed",
      reviewer: "Brand",
      status: done ? "Approved" : workStatus(campaign.members, "content"),
      due: campaign.deadlines.content,
    },
    {
      n: 7,
      label: "Posted",
      status:
        index > at("posting") || done
          ? "Approved"
          : campaign.stage === "posting"
            ? "In progress"
            : "Not started",
      due: campaign.deadlines.posts,
    },
    {
      n: 8,
      label: "Tracking period",
      status:
        campaign.stage === "tracking" ? "In progress" : done ? "Approved" : "Not started",
    },
    { n: 9, label: "Completed", status: done ? "Approved" : "Not started" },
  ];

  return steps;
}
