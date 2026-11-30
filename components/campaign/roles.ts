import type { Campaign } from "@/lib/types";
import { memberOf } from "@/lib/store";

export type Viewer = "company" | "leader" | "member" | "kolab" | "guest";

export function viewerOf(campaign: Campaign, userId: string | null, role: string | null): Viewer {
  if (!userId) return "guest";
  if (userId === campaign.companyId) return "company";
  if (userId === campaign.leaderId) return "leader";
  if (memberOf(campaign, userId)) return "member";
  if (role === "kolab") return "kolab";
  return "guest";
}
