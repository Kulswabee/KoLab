"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import { Card, SectionLabel } from "@/components/ui/card";
import { Flower } from "@/components/ui/flower";
import { Logo } from "@/components/ui/logo";
import { Page } from "@/components/layout/app-shell";
import { statusOf, useStore } from "@/lib/store";
import { compact } from "@/lib/time";

const STEPS = [
  {
    kicker: "01 · Brand",
    title: "Post a private campaign",
    text: "Only a summary is public. The full brief unlocks for the matched leader alone.",
  },
  {
    kicker: "02 · KoLab",
    title: "We match the leader",
    text: "Experienced creators apply to lead. Our team picks the best fit and sends the offer.",
  },
  {
    kicker: "03 · Clan",
    title: "Direction, then the clan",
    text: "The leader writes the creative direction, the brand approves it, and creators join by request or invite.",
  },
];

export default function LandingPage() {
  const router = useRouter();
  const db = useStore((s) => s.db);
  const login = useStore((s) => s.login);

  const enter = (id: string) => {
    login(id);
    router.push("/home");
  };

  const accountCard =
    "flex min-h-[60px] items-center gap-3 rounded-[14px] border border-border bg-surface px-3.5 py-2.5 text-left transition-[transform,background-color,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-accent hover:bg-surface-2 hover:shadow-lift";

  return (
    <Page className="gap-9">
      <section className="flex flex-wrap items-center gap-8 pt-6">
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-4">
          <Logo size={40} />
          <SectionLabel>Demo prototype</SectionLabel>
          <h1 className="text-[36px] leading-[1.05] sm:text-[52px]">
            Campaigns run by a <em className="text-accent">clan</em>, not a crowd.
          </h1>
          <p className="max-w-[520px] text-[17px] text-text-muted">
            A brand briefs one Clan Leader, matched by the KoLab team. The leader sets the creative
            direction, builds a small clan, and every storyboard is reviewed twice before anything
            goes live.
          </p>
        </div>
        <Flower className="shrink-0" />
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {STEPS.map((s) => (
          <Card key={s.kicker}>
            <SectionLabel>{s.kicker}</SectionLabel>
            <h2 className="text-2xl">{s.title}</h2>
            <p className="text-[15px] text-text-muted">{s.text}</p>
          </Card>
        ))}
      </section>

      <section className="flex flex-col gap-3">
        <SectionLabel>Log in as the KoLab team</SectionLabel>
        <div className="grid gap-4 sm:grid-cols-3">
          {db.admins.map((a) => (
            <button key={a.id} onClick={() => enter(a.id)} className={accountCard}>
              <Avatar initials={a.initials} color={a.color} square />
              <span className="min-w-0">
                <strong className="block truncate">{a.name}</strong>
                <span className="block truncate text-[13px] text-text-muted">
                  Matching and selection
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <SectionLabel>Log in as a company</SectionLabel>
        <div className="grid gap-4 sm:grid-cols-3">
          {db.companies.map((c) => (
            <button key={c.id} onClick={() => enter(c.id)} className={accountCard}>
              <Avatar initials={c.initials} color={c.color} square />
              <span className="min-w-0">
                <strong className="block truncate">{c.name}</strong>
                <span className="block truncate text-[13px] text-text-muted">{c.contact}</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <SectionLabel>Log in as a creator · ★ can apply to lead</SectionLabel>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {db.creators.map((c) => (
            <button key={c.id} onClick={() => enter(c.id)} className={accountCard}>
              <Avatar initials={c.initials} color={c.color} />
              <span className="min-w-0">
                <strong className="block truncate">
                  {c.name}
                  {c.experienced ? " ★" : ""}
                </strong>
                <span className="block truncate text-[13px] text-text-muted">
                  {c.platform} · {compact(c.followers)} ·{" "}
                  {c.verified !== "verified" ? "not verified" : statusOf(db, c.id).label.toLowerCase()}
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <Card>
        <SectionLabel>New here</SectionLabel>
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="min-w-0 flex-1 text-2xl">Sign up and get verified</h2>
          <Link href="/signup?as=creator" className={buttonVariants()}>
            Sign up as creator
          </Link>
          <Link href="/signup?as=company" className={buttonVariants({ variant: "ghost" })}>
            Sign up as company
          </Link>
        </div>
      </Card>

      <p className="text-[13px] text-text-muted">
        Prototype with mock data. No real accounts, payments or social-media connections.{" "}
        <Link href="/settings" className="text-accent underline">
          Demo settings
        </Link>
        .
      </p>
    </Page>
  );
}
