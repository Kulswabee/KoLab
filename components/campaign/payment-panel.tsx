"use client";

import { Badge } from "@/components/ui/badge";
import { Card, SectionLabel, Stat } from "@/components/ui/card";
import { Table, TableBox, Td, Th } from "@/components/ui/table";
import { campaignTotal, findCreator, memberOf, slotOf, useStore } from "@/lib/store";
import { money } from "@/lib/time";
import type { Campaign } from "@/lib/types";
import type { Viewer } from "./roles";

/**
 * Rule 7: a member sees their own fee only. The leader and KoLab see the whole
 * split; the brand sees the total it pays, not who gets what.
 */
export function PaymentPanel({ campaign, viewer }: { campaign: Campaign; viewer: Viewer }) {
  const db = useStore((s) => s.db);
  const me = useStore((s) => s.session.userId);
  const released = campaign.paymentReleased;
  const seesSplit = viewer === "leader" || viewer === "kolab";
  const mine = me ? memberOf(campaign, me) : undefined;
  const total = campaignTotal(campaign);

  const rows = seesSplit
    ? [
        {
          name: findCreator(db, campaign.leaderId)?.name ?? "Clan Leader",
          role: "Clan Leader",
          fee: campaign.leaderFee,
        },
        ...campaign.members.map((m) => ({
          name: findCreator(db, m.creatorId)?.name ?? "Member",
          role: slotOf(campaign, m.slotId)?.title ?? "Member",
          fee: m.fee,
        })),
      ]
    : [];

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 lg:grid-cols-2">
        {viewer === "company" || seesSplit ? (
          <Stat label="Campaign total (mock)" value={money(total)} />
        ) : (
          <Stat
            label="Your fee"
            value={money(mine?.fee ?? 0)}
            hint="Agreed with the Clan Leader for your slot."
          />
        )}
        <Stat
          label="Status"
          value={released ? "Released" : "Held"}
          hint={
            released
              ? "KoLab released the payment after the campaign closed."
              : "KoLab holds the payment until the campaign is complete."
          }
        />
      </div>

      {seesSplit ? (
        <Card>
          <SectionLabel>The split</SectionLabel>
          <TableBox>
            <Table>
              <thead>
                <tr>
                  <Th>Who</Th>
                  <Th>Slot</Th>
                  <Th>Fee</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={`${row.name}-${i}`}>
                    <Td>
                      <strong>{row.name}</strong>
                    </Td>
                    <Td>{row.role}</Td>
                    <Td>{money(row.fee)}</Td>
                    <Td>
                      <Badge tone={released ? "success" : "warning"}>
                        {released ? "Released" : "Held"}
                      </Badge>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </TableBox>
          <p className="text-[13px] text-text-muted">
            Members never see each other&apos;s fee. Leaders earn only from the campaigns they run:
            there are no recruitment rewards.
          </p>
        </Card>
      ) : (
        <Card>
          <p className="text-[15px] text-text-muted">
            {viewer === "company"
              ? "You see the campaign total. How the Clan Leader splits it is between the leader, the clan and KoLab."
              : "You see your own fee only. The rest of the split is between the Clan Leader and KoLab."}
          </p>
        </Card>
      )}

      {campaign.stage === "done" ? (
        <Card>
          <SectionLabel>Brand rating</SectionLabel>
          <div className="flex flex-wrap items-center gap-4">
            <span className="serif-display text-[34px] leading-none text-accent">
              {campaign.rating}/5
            </span>
            <p className="min-w-0 flex-1 text-[15px]">{campaign.review}</p>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
