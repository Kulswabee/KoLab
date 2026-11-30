"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { BadgeCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/field";
import { Page, PageHeading } from "@/components/layout/app-shell";
import { useMe } from "@/lib/hooks";
import { findCompany, findCreator, useStore } from "@/lib/store";

export default function VerifyPage() {
  const router = useRouter();
  const me = useMe();
  const db = useStore((s) => s.db);
  const submitVerification = useStore((s) => s.submitVerification);

  const account = findCreator(db, me.id) ?? findCompany(db, me.id);
  const status = account?.verified ?? "none";
  const isCompany = me.role === "company";

  const [name, setName] = useState(account?.name ?? "");
  const [idNumber, setIdNumber] = useState("");
  const [handle, setHandle] = useState("");
  const [error, setError] = useState("");

  if (!me.id) {
    return (
      <Page narrow="sm">
        <PageHeading kicker="Verification" title="Log in" emphasis="first" />
        <Card>
          <p className="text-[15px]">Pick a demo account in the bar at the top of the screen.</p>
        </Card>
      </Page>
    );
  }

  return (
    <Page narrow="sm">
      <PageHeading kicker="Verification" title="Get" emphasis="verified" />

      <Card>
        <div className="flex flex-wrap items-center gap-3">
          <span className="min-w-0 flex-1 text-[15px]">Status</span>
          <Badge
            tone={status === "verified" ? "success" : status === "pending" ? "warning" : "danger"}
          >
            {status === "verified" ? "Verified" : status === "pending" ? "Pending" : "Not verified"}
          </Badge>
        </div>

        {status === "none" ? (
          <div className="flex flex-col gap-3">
            <Field label="Display name">
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
            <Field
              label={isCompany ? "Company registration number" : "National ID or passport number"}
            >
              <Input value={idNumber} onChange={(e) => setIdNumber(e.target.value)} />
            </Field>
            <Field label={isCompany ? "Company website" : "Main social handle"}>
              <Input
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                placeholder={isCompany ? "example.com" : "@yourhandle"}
              />
            </Field>
            {error ? (
              <p role="alert" className="text-[15px] text-danger">
                {error}
              </p>
            ) : null}
            <div>
              <Button
                onClick={() => {
                  if (!name.trim() || !idNumber.trim()) {
                    setError("Add a display name and an ID or registration number.");
                    return;
                  }
                  setError("");
                  submitVerification(name.trim(), handle.trim());
                }}
              >
                Submit to KoLab
              </Button>
            </div>
            <p className="text-[13px] text-text-muted">
              Prototype: the KoLab team approves you from their verification queue. Nothing is
              checked.
            </p>
          </div>
        ) : null}

        {status === "pending" ? (
          <p className="text-[15px]">
            The KoLab team is checking your details. Switch to the KoLab account to approve it.
          </p>
        ) : null}

        {status === "verified" ? (
          <div className="flex flex-wrap items-center gap-3">
            <BadgeCheck className="size-5 text-success" aria-hidden="true" />
            <p className="min-w-0 flex-1 text-[15px]">You are verified.</p>
            <Button onClick={() => router.push("/home")}>Continue</Button>
          </div>
        ) : null}
      </Card>
    </Page>
  );
}
