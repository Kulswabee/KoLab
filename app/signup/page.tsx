"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Card, SectionLabel } from "@/components/ui/card";
import { Page, PageHeading } from "@/components/layout/app-shell";
import { useStore } from "@/lib/store";

const SIDES = [
  {
    kind: "creator" as const,
    title: "I am a creator",
    text: "Join a clan as a member, or apply to lead once you have campaigns behind you.",
  },
  {
    kind: "company" as const,
    title: "I am a brand",
    text: "Post a private campaign, approve the direction and review the work.",
  },
];

function SignUpChoice() {
  const router = useRouter();
  const params = useSearchParams();
  const signUp = useStore((s) => s.signUp);
  const preset = params.get("as");

  return (
    <Page narrow="md">
      <PageHeading kicker="Sign up" title="Choose your" emphasis="side" />
      <div className="grid gap-4 sm:grid-cols-2">
        {SIDES.map((side) => (
          <Card key={side.kind} className={preset === side.kind ? "border-accent" : undefined}>
            <SectionLabel>{side.kind === "creator" ? "Creator" : "Company"}</SectionLabel>
            <h2 className="text-2xl">{side.title}</h2>
            <p className="min-h-[72px] text-[15px] text-text-muted">{side.text}</p>
            <Button
              onClick={() => {
                signUp(side.kind);
                router.push("/verify");
              }}
            >
              Continue as {side.kind}
            </Button>
          </Card>
        ))}
      </div>
      <p className="text-[13px] text-text-muted">
        Signing up creates a placeholder account and takes you to verification. Nothing is sent
        anywhere.
      </p>
    </Page>
  );
}

export default function SignUpPage() {
  return (
    <Suspense fallback={null}>
      <SignUpChoice />
    </Suspense>
  );
}
