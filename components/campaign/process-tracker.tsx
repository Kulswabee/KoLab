"use client";

import { Badge } from "@/components/ui/badge";
import { SectionLabel } from "@/components/ui/card";
import { STEP_TONE } from "@/lib/labels";
import { buildSteps, type StepStatus } from "@/lib/process";
import { useStore } from "@/lib/store";
import { dueLabel, fmtDate } from "@/lib/time";
import { cn } from "@/lib/utils";
import type { Campaign } from "@/lib/types";

const DOT: Record<StepStatus, string> = {
  "Not started": "bg-border text-text",
  "In progress": "bg-accent text-bg animate-pulse-accent",
  "Waiting for review": "bg-warning text-bg animate-pulse-warning",
  "Changes requested": "bg-danger text-bg",
  Approved: "bg-success text-bg",
};

/** Vertical on a phone, horizontal from large widths. */
export function ProcessTracker({ campaign }: { campaign: Campaign }) {
  const now = useStore((s) => s.db.now);
  const steps = buildSteps(campaign);

  return (
    <section className="flex flex-col gap-3">
      <SectionLabel>Process tracker</SectionLabel>
      <ol className="grid gap-2 lg:grid-cols-9">
        {steps.map((step) => {
          const countdown =
            step.due !== undefined && step.status !== "Approved"
              ? dueLabel(step.due, now)
              : null;
          return (
            <li
              key={step.n}
              className={cn(
                "flex items-center gap-3 rounded-soft bg-surface-2 p-3 lg:flex-col lg:items-start lg:gap-2",
                step.status === "In progress" && "bg-accent-soft",
              )}
            >
              <span
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-full text-[13px] font-bold",
                  DOT[step.status],
                )}
              >
                {step.n}
              </span>
              <span className="flex-1 text-[13px] font-semibold leading-tight">{step.label}</span>
              <span className="flex flex-col items-end gap-1 lg:items-start">
                <Badge tone={STEP_TONE[step.status]} className="whitespace-normal text-[11px]">
                  {step.status}
                </Badge>
                {step.reviewer ? (
                  <span className="text-[11px] text-text-muted">Reviewer: {step.reviewer}</span>
                ) : null}
                {step.due !== undefined ? (
                  <span
                    className={cn(
                      "text-[11px]",
                      countdown?.late ? "font-semibold text-danger" : "text-text-muted",
                    )}
                  >
                    {fmtDate(step.due)}
                    {countdown ? ` · ${countdown.text}` : ""}
                  </span>
                ) : null}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
