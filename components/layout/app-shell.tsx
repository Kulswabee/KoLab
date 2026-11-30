"use client";

import { DemoBar } from "./demo-bar";
import { TopBar } from "./top-bar";
import { useHydrated } from "@/lib/hooks";

export function AppShell({ children }: { children: React.ReactNode }) {
  const hydrated = useHydrated();

  // Demo state lives in localStorage, so nothing that depends on it renders
  // until the store has hydrated.
  if (!hydrated) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <span className="label-xs">Loading demo…</span>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <DemoBar />
      <TopBar />
      <main className="flex-1">{children}</main>
    </div>
  );
}

/** The standard page frame: centred column, generous spacing, staggered entrance. */
export function Page({
  children,
  narrow,
  className,
}: {
  children: React.ReactNode;
  narrow?: "sm" | "md";
  className?: string;
}) {
  const width = narrow === "sm" ? "max-w-[640px]" : narrow === "md" ? "max-w-[760px]" : "max-w-[1120px]";
  return (
    <div
      className={[
        "stagger mx-auto flex w-full flex-col gap-6 px-4 pb-20 pt-6 sm:px-5",
        width,
        className ?? "",
      ].join(" ")}
    >
      {children}
    </div>
  );
}

export function PageHeading({
  kicker,
  title,
  emphasis,
  children,
}: {
  kicker: string;
  title: string;
  emphasis?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="label-xs">{kicker}</span>
        <h1 className="text-[30px] leading-[1.1] sm:text-[40px]">
          {title}
          {emphasis ? (
            <>
              {" "}
              <em className="text-accent">{emphasis}</em>
            </>
          ) : null}
        </h1>
      </div>
      {children}
    </div>
  );
}
