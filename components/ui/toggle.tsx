"use client";

import { cn } from "@/lib/utils";

/** A pill that is either on or off: used for the multi-select audience fields. */
export function Toggle({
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
        "min-h-11 rounded-full border px-3.5 text-sm font-semibold transition-colors duration-200",
        pressed
          ? "border-accent bg-accent-soft text-accent"
          : "border-border bg-surface text-text-muted hover:bg-surface-2 hover:text-text",
      )}
    >
      {children}
    </button>
  );
}

export function ToggleGroup({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap gap-2">{children}</div>;
}
