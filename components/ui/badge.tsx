import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
  {
    variants: {
      tone: {
        accent: "bg-accent-soft text-accent",
        success: "bg-[rgba(143,201,163,0.15)] text-success",
        warning: "bg-[rgba(230,194,122,0.15)] text-warning",
        danger: "bg-[rgba(229,143,126,0.15)] text-danger",
        muted: "bg-surface-2 text-text-muted",
      },
    },
    defaultVariants: { tone: "accent" },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}

export { badgeVariants };
