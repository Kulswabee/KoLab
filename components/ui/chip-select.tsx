"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * A board's filter toolbar: it sticks to the top of the viewport while the feed
 * scrolls, and becomes one horizontally scrollable row at phone width.
 */
export function FilterBar({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "sticky top-0 z-20 -mx-4 flex items-center gap-2 overflow-x-auto border-b border-border bg-bg px-4 py-2.5",
        "[&>*]:shrink-0 sm:-mx-5 sm:flex-wrap sm:px-5",
        className,
      )}
    >
      {children}
    </div>
  );
}

/**
 * A filter as a pill. The "all" option carries its own wording, so the chip
 * reads as its own label until something is picked.
 */
export function ChipSelect({
  label,
  value,
  active,
  onChange,
  children,
}: {
  label: string;
  value: string;
  active: boolean;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "relative inline-flex min-h-9 items-center rounded-full border pr-7 transition-colors duration-200",
        active
          ? "border-accent bg-accent-soft text-accent"
          : "border-border bg-surface text-text hover:bg-surface-2",
      )}
    >
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none bg-transparent py-1.5 pl-3.5 pr-1 text-[13px] font-semibold text-inherit outline-none"
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2.5 size-3.5 opacity-70"
        aria-hidden="true"
      />
    </div>
  );
}

/** A filter that is simply on or off, sized to match the chip dropdowns. */
export function ChipToggle({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-9 items-center rounded-full border px-3.5 text-[13px] font-semibold transition-colors duration-200",
        pressed
          ? "border-accent bg-accent-soft text-accent"
          : "border-border bg-surface text-text-muted hover:bg-surface-2 hover:text-text",
      )}
    >
      {children}
    </button>
  );
}
