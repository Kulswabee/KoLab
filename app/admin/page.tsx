"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, SectionLabel } from "@/components/ui/card";
import { Page, PageHeading } from "@/components/layout/app-shell";
import { useMe } from "@/lib/hooks";
import { stageLabel } from "@/lib/process";
import { useStore } from "@/lib/store";

export default function AdminPage() {
  const me = useMe();
  const db = useStore((s) => s.db);

  if (me.role !== "kolab") {
    return (
      <Page narrow="md">
        <PageHeading kicker="KoLab team" title="Team" emphasis="only" />
        <Card>
          <p className="text-[15px]">Switch to the KoLab account to match leaders and select members.</p>
        </Card>
      </Page>
    );
  }

  const toMatch = db.campaigns.filter(
    (c) => c.stage === "open" && c.leadApps.some((a) => a.status === "pending"),
  );
  const toSelect = db.campaigns.filter((c) => c.candidates.some((x) => x.status === "pending"));

  return (
    <Page>
      <PageHeading kicker="KoLab team" title="Matching and" emphasis="selection" />

      <section className="flex flex-col gap-3">
        <SectionLabel>Match a Clan Leader</SectionLabel>
        {toMatch.length === 0 ? (
          <Card>
            <p className="text-[15px] text-text-muted">No campaigns are waiting for a leader.</p>
          </Card>
        ) : (
          toMatch.map((c) => (
            <Card key={c.id} className="flex-row flex-wrap items-center">
              <div className="flex min-w-0 flex-1 flex-col">
                <strong>{c.product}</strong>
                <span className="text-[13px] text-text-muted">
                  {c.type} · {c.leadApps.filter((a) => a.status === "pending").length} applicants
                </span>
              </div>
              <Link href={`/admin/match/${c.id}`} className={buttonVariants()}>
                Compare applicants
              </Link>
            </Card>
          ))
        )}
      </section>

      <section className="flex flex-col gap-3">
        <SectionLabel>Select clan members</SectionLabel>
        {toSelect.length === 0 ? (
          <Card>
            <p className="text-[15px] text-text-muted">No slots are waiting for selection.</p>
          </Card>
        ) : (
          toSelect.map((c) => (
            <Card key={c.id} className="flex-row flex-wrap items-center">
              <div className="flex min-w-0 flex-1 flex-col">
                <strong>{c.product}</strong>
                <span className="text-[13px] text-text-muted">
                  {c.candidates.filter((x) => x.status === "pending").length} candidates ·{" "}
                  {c.slots.filter((s) => !s.memberId).length} open slots
                </span>
              </div>
              <Link href={`/admin/select/${c.id}`} className={buttonVariants()}>
                Open selection
              </Link>
            </Card>
          ))
        )}
      </section>

      <section className="flex flex-col gap-3">
        <SectionLabel>Every campaign</SectionLabel>
        <div className="grid gap-3 lg:grid-cols-2">
          {db.campaigns.map((c) => (
            <Card key={c.id} className="flex-row flex-wrap items-center gap-3">
              <div className="flex min-w-0 flex-1 flex-col">
                <strong className="truncate">{c.product}</strong>
                <span className="truncate text-[13px] text-text-muted">{c.type}</span>
              </div>
              <Badge tone="muted">{stageLabel(c)}</Badge>
              <Link
                href={`/campaigns/${c.id}`}
                className={buttonVariants({ variant: "ghost", size: "sm" })}
              >
                Open
              </Link>
            </Card>
          ))}
        </div>
      </section>
    </Page>
  );
}
