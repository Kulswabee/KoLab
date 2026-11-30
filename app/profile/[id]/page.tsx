"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, Panel, SectionLabel, Stat } from "@/components/ui/card";
import { Page } from "@/components/layout/app-shell";
import { TIERS } from "@/lib/catalog";
import { useMe } from "@/lib/hooks";
import { findCreator, statusOf, useStore } from "@/lib/store";
import { compact, money } from "@/lib/time";

export default function ProfilePage() {
  const params = useParams<{ id: string }>();
  const me = useMe();
  const db = useStore((s) => s.db);
  const creator = findCreator(db, params.id);

  if (!creator) {
    return (
      <Page narrow="sm">
        <Card>
          <p className="text-[15px]">No such creator profile.</p>
          <div>
            <Link href="/home" className={buttonVariants()}>
              Back to home
            </Link>
          </div>
        </Card>
      </Page>
    );
  }

  const availability = statusOf(db, creator.id);
  const led = creator.history.filter((h) => h.role === "Clan Leader").length;
  const tier = TIERS.find((t) => creator.followers >= t.min && creator.followers <= t.max)?.tier;
  const isMe = me.id === creator.id;

  return (
    <Page>
      <div className="flex flex-wrap items-center gap-4">
        <Avatar initials={creator.initials} color={creator.color} size="lg" />
        <div className="order-last flex w-full min-w-0 flex-col gap-1 sm:order-none sm:w-auto sm:flex-1">
          <span className="label-xs">
            Creator · {creator.handle} · {creator.region}
          </span>
          <h1 className="text-[30px] leading-[1.1] sm:text-[40px]">{creator.name}</h1>
        </div>
        {creator.experienced ? <Badge tone="accent">Can lead</Badge> : null}
        <Badge tone={creator.verified === "verified" ? "success" : "danger"}>
          {creator.verified === "verified"
            ? "Verified"
            : creator.verified === "pending"
              ? "Verification pending"
              : "Not verified"}
        </Badge>
        <Badge tone={availability.tone}>{availability.label}</Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label={creator.platform} value={compact(creator.followers)} hint={`${tier} tier`} />
        <Stat label="Engagement" value={`${creator.engagement}%`} />
        <Stat label="Rating" value={creator.rating ? creator.rating.toFixed(1) : "New"} hint="out of 5" />
        <Stat
          label="Campaigns"
          value={creator.history.length}
          hint={`${led} as Clan Leader`}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <SectionLabel>Audience segments</SectionLabel>
          <div className="flex flex-wrap gap-2">
            {creator.segments.map((s) => (
              <Badge key={s}>{s}</Badge>
            ))}
          </div>
          <SectionLabel>Categories</SectionLabel>
          <div className="flex flex-wrap gap-2">
            {creator.categories.map((c) => (
              <Badge key={c} tone="muted">
                {c}
              </Badge>
            ))}
          </div>
          <SectionLabel>Content styles</SectionLabel>
          <div className="flex flex-wrap gap-2">
            {creator.styles.map((s) => (
              <Badge key={s} tone="muted">
                {s}
              </Badge>
            ))}
          </div>
        </Card>

        <Card>
          <SectionLabel>Portfolio</SectionLabel>
          {creator.portfolio.length === 0 ? (
            <p className="text-[15px] text-text-muted">No samples yet.</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-3">
              {creator.portfolio.map((sample) => (
                <Panel key={sample} className="h-[84px] items-center justify-center text-center">
                  <span className="text-[13px] text-text-muted">{sample}</span>
                </Panel>
              ))}
            </div>
          )}
          {isMe ? (
            <div className="flex flex-wrap gap-3">
              <Link href="/preferences" className={buttonVariants({ variant: "ghost", size: "sm" })}>
                Edit preferences
              </Link>
              <span className="text-[13px] text-text-muted">
                Minimum fee {money(creator.prefs.minFee)}
              </span>
            </div>
          ) : null}
        </Card>
      </div>

      <section className="flex flex-col gap-3">
        <SectionLabel>Campaign history</SectionLabel>
        {creator.history.length === 0 ? (
          <Card>
            <p className="text-[15px] text-text-muted">No finished campaigns yet.</p>
          </Card>
        ) : (
          creator.history.map((h, i) => (
            <Card key={`${h.campaign}-${i}`} className="flex-row flex-wrap items-center">
              <div className="flex min-w-0 flex-1 flex-col">
                <strong>{h.campaign}</strong>
                <span className="text-[13px] text-text-muted">
                  {h.brand} · {h.type}
                </span>
              </div>
              <Badge tone={h.role === "Clan Leader" ? "accent" : "muted"}>{h.role}</Badge>
              <Badge tone="muted">Rated {h.rating}/5</Badge>
            </Card>
          ))
        )}
      </section>
    </Page>
  );
}
