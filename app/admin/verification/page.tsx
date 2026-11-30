"use client";

import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, SectionLabel } from "@/components/ui/card";
import { Page, PageHeading } from "@/components/layout/app-shell";
import { useMe } from "@/lib/hooks";
import { useStore } from "@/lib/store";
import { compact } from "@/lib/time";

export default function VerificationQueuePage() {
  const me = useMe();
  const db = useStore((s) => s.db);
  const approve = useStore((s) => s.approveVerification);

  if (me.role !== "kolab") {
    return (
      <Page narrow="md">
        <PageHeading kicker="KoLab team" title="Team" emphasis="only" />
        <Card>
          <p className="text-[15px]">Switch to the KoLab account to work the queue.</p>
        </Card>
      </Page>
    );
  }

  const creators = db.creators.filter((c) => c.verified !== "verified");
  const companies = db.companies.filter((c) => c.verified !== "verified");

  return (
    <Page narrow="md">
      <PageHeading kicker="KoLab · verification" title="Who is" emphasis="waiting" />

      <section className="flex flex-col gap-3">
        <SectionLabel>Creators</SectionLabel>
        {creators.length === 0 ? (
          <Card>
            <p className="text-[15px] text-text-muted">Every creator is verified.</p>
          </Card>
        ) : (
          creators.map((c) => (
            <Card key={c.id} className="flex-row flex-wrap items-center">
              <Avatar initials={c.initials} color={c.color} />
              <div className="flex min-w-0 flex-1 flex-col">
                <strong>{c.name}</strong>
                <span className="text-[13px] text-text-muted">
                  {c.handle} · {c.platform} · {compact(c.followers)}
                </span>
              </div>
              <Badge tone={c.verified === "pending" ? "warning" : "danger"}>
                {c.verified === "pending" ? "Submitted" : "Not submitted"}
              </Badge>
              <Button onClick={() => approve(c.id)}>Verify</Button>
            </Card>
          ))
        )}
      </section>

      <section className="flex flex-col gap-3">
        <SectionLabel>Companies</SectionLabel>
        {companies.length === 0 ? (
          <Card>
            <p className="text-[15px] text-text-muted">Every brand is verified.</p>
          </Card>
        ) : (
          companies.map((c) => (
            <Card key={c.id} className="flex-row flex-wrap items-center">
              <Avatar initials={c.initials} color={c.color} square />
              <div className="flex min-w-0 flex-1 flex-col">
                <strong>{c.name}</strong>
                <span className="text-[13px] text-text-muted">{c.contact}</span>
              </div>
              <Badge tone={c.verified === "pending" ? "warning" : "danger"}>
                {c.verified === "pending" ? "Submitted" : "Not submitted"}
              </Badge>
              <Button onClick={() => approve(c.id)}>Verify</Button>
            </Card>
          ))
        )}
      </section>

      <Card>
        <p className="text-[13px] text-text-muted">
          Prototype: nothing is checked. Verification is a status KoLab flips.
        </p>
      </Card>
    </Page>
  );
}
