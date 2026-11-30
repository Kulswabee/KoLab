"use client";

import { useRouter } from "next/navigation";
import { Clock, FastForward, RotateCcw, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/field";
import { statusOf, useStore } from "@/lib/store";
import { fmtDateTime } from "@/lib/time";

/** Presenter controls: switch account, move the clock, restore the seed data. */
export function DemoBar() {
  const router = useRouter();
  const db = useStore((s) => s.db);
  const userId = useStore((s) => s.session.userId);
  const login = useStore((s) => s.login);
  const skipHours = useStore((s) => s.skipHours);
  const resetDemo = useStore((s) => s.resetDemo);

  const accounts = [
    ...db.admins.map((a) => ({ id: a.id, label: `KoLab team: ${a.name}` })),
    ...db.companies.map((c) => ({ id: c.id, label: `Company: ${c.name}` })),
    ...db.creators.map((c) => ({
      id: c.id,
      label: `Creator: ${c.name}${c.experienced ? " ★" : ""} (${
        c.verified !== "verified" ? "not verified" : statusOf(db, c.id).label.toLowerCase()
      })`,
    })),
  ];

  return (
    // One scrollable strip on a phone, a wrapped row on wider screens.
    <div className="flex flex-nowrap items-center gap-x-3 gap-y-2 overflow-x-auto border-b border-border bg-[#1b0e06] px-4 py-2 text-[13px] [&>*]:shrink-0 sm:flex-wrap sm:px-5">
      <span className="label-xs text-warning">Demo controls</span>

      <label className="flex items-center gap-2">
        <UserRound className="size-4 text-text-muted" aria-hidden="true" />
        <span className="sr-only">Switch account</span>
        <Select
          className="min-h-9 w-auto min-w-[160px] py-1.5 text-[13px] sm:min-w-[220px]"
          value={userId ?? ""}
          onChange={(e) => {
            const next = e.target.value;
            login(next || null);
            router.push(next ? "/home" : "/");
          }}
        >
          <option value="">Landing page (logged out)</option>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>
              {a.label}
            </option>
          ))}
        </Select>
      </label>

      <span className="flex items-center gap-1.5 text-text-muted">
        <Clock className="size-4" aria-hidden="true" />
        Now: <strong className="font-semibold text-text">{fmtDateTime(db.now)}</strong>
      </span>

      <Button variant="ghost" size="sm" onClick={() => skipHours(24)}>
        <FastForward aria-hidden="true" />
        Skip ahead 24 hours
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          resetDemo();
          router.push("/");
        }}
      >
        <RotateCcw aria-hidden="true" />
        Reset demo data
      </Button>
    </div>
  );
}
