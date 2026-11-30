import * as React from "react";
import { cn } from "@/lib/utils";

export const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "flex flex-col gap-3.5 rounded-card border border-border bg-surface p-5 shadow-soft",
        className,
      )}
      {...props}
    />
  ),
);
Card.displayName = "Card";

/** A nested panel: inputs, draft summaries, split rows. */
export const Panel = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex flex-col gap-2 rounded-soft bg-surface-2 p-3.5", className)}
      {...props}
    />
  ),
);
Panel.displayName = "Panel";

export function SectionLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("label-xs", className)}>{children}</span>;
}

export function Stat({
  label,
  value,
  hint,
  className,
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
  className?: string;
}) {
  return (
    <Card className={cn("gap-1", className)}>
      <SectionLabel>{label}</SectionLabel>
      <span className="serif-display text-[34px] leading-none text-accent">{value}</span>
      {hint ? <span className="text-[13px] text-text-muted">{hint}</span> : null}
    </Card>
  );
}
