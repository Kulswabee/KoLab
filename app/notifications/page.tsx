"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/flower";
import { Page, PageHeading } from "@/components/layout/app-shell";
import { useMe } from "@/lib/hooks";
import { useStore } from "@/lib/store";
import { fmtDateTime } from "@/lib/time";

export default function NotificationsPage() {
  const me = useMe();
  const db = useStore((s) => s.db);
  const markRead = useStore((s) => s.markNotificationsRead);
  const mine = db.notifications.filter((n) => n.to === me.id);

  return (
    <Page narrow="md">
      <PageHeading kicker="Notifications" title="What is" emphasis="new">
        {mine.some((n) => !n.read) ? (
          <Button variant="ghost" onClick={markRead}>
            Mark all read
          </Button>
        ) : null}
      </PageHeading>

      {mine.length === 0 ? (
        <EmptyState
          title="You are all caught up"
          text="Offers, selections and reviews show up here as a campaign moves along."
        />
      ) : (
        mine.map((n) => (
          <Card key={n.id} className={`flex-row flex-wrap items-center ${n.read ? "" : "bg-surface-2"}`}>
            <p className="min-w-0 flex-1 text-[15px]">
              {n.href ? (
                <Link href={n.href} className="hover:text-accent">
                  {n.text}
                </Link>
              ) : (
                n.text
              )}
            </p>
            <span className="text-[13px] text-text-muted">{fmtDateTime(n.t)}</span>
            {n.read ? null : <Badge>New</Badge>}
          </Card>
        ))
      )}
    </Page>
  );
}
