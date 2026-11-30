"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, SectionLabel } from "@/components/ui/card";
import { Page, PageHeading } from "@/components/layout/app-shell";
import { useMe } from "@/lib/hooks";
import { useStore } from "@/lib/store";
import { fmtDateTime } from "@/lib/time";

export default function SettingsPage() {
  const router = useRouter();
  const me = useMe();
  const db = useStore((s) => s.db);
  const resetDemo = useStore((s) => s.resetDemo);
  const logout = useStore((s) => s.logout);
  const skipHours = useStore((s) => s.skipHours);

  return (
    <Page narrow="md">
      <PageHeading kicker="Settings" title="Demo" emphasis="controls" />

      <Card>
        <SectionLabel>Account</SectionLabel>
        {me.id ? (
          <>
            <p className="text-[15px]">
              Signed in as <strong>{me.name}</strong> ({me.role}),{" "}
              {me.verified ? "verified" : "not verified"}.
            </p>
            <div className="flex flex-wrap gap-3">
              {me.role === "creator" ? (
                <Link href="/preferences" className={buttonVariants({ variant: "ghost" })}>
                  Preferences
                </Link>
              ) : null}
              {me.role !== "kolab" ? (
                <Link href="/verify" className={buttonVariants({ variant: "ghost" })}>
                  Verification
                </Link>
              ) : null}
              <Button
                variant="ghost"
                onClick={() => {
                  logout();
                  router.push("/");
                }}
              >
                Log out
              </Button>
            </div>
          </>
        ) : (
          <p className="text-[15px] text-text-muted">Not signed in.</p>
        )}
      </Card>

      <Card>
        <SectionLabel>Simulated time</SectionLabel>
        <p className="text-[15px]">
          The demo clock reads <strong>{fmtDateTime(db.now)}</strong>. Moving it forward runs the
          48-hour offer timers, the 12-hour reminder, confirmation windows and campaign end dates.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button variant="ghost" onClick={() => skipHours(24)}>
            Skip ahead 24 hours
          </Button>
          <Button variant="ghost" onClick={() => skipHours(12)}>
            Skip ahead 12 hours
          </Button>
        </div>
      </Card>

      <Card className="border-danger">
        <SectionLabel>Reset</SectionLabel>
        <p className="text-[15px]">
          Restores the seed data: 3 brands, 20 creators, the KoLab team and 5 campaigns at their
          starting stages.
        </p>
        <div>
          <Button
            variant="danger"
            onClick={() => {
              resetDemo();
              router.push("/");
            }}
          >
            Reset demo data
          </Button>
        </div>
      </Card>

      <Card>
        <SectionLabel>About this prototype</SectionLabel>
        <p className="text-[15px] text-text-muted">
          No backend, no real authentication, verification, payments or social-media connections.
          All state lives in this browser. Brands, creators and figures are invented. The fit score
          is a simple formula on mock data, not a real matching algorithm.
        </p>
      </Card>
    </Page>
  );
}
