"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-[transform,background-color,border-color,box-shadow,color] duration-200 disabled:pointer-events-none disabled:opacity-45 active:scale-[0.97] [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // Primary: accent blue with espresso text, per the palette.
        default:
          "bg-accent text-bg border border-accent hover:bg-[#a9c3e6] hover:-translate-y-px hover:shadow-[0_6px_16px_rgba(145,178,221,0.22)]",
        ghost:
          "bg-transparent text-accent border border-border hover:bg-accent-soft hover:-translate-y-px",
        danger:
          "bg-transparent text-danger border border-danger hover:bg-[rgba(229,143,126,0.12)] hover:-translate-y-px",
        quiet: "bg-transparent text-text-muted border border-transparent hover:text-text",
      },
      size: {
        // 44px keeps every control a comfortable touch target on phones.
        default: "min-h-11 px-[18px]",
        sm: "min-h-9 px-3 text-[13px]",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  ),
);
Button.displayName = "Button";

export { Button, buttonVariants };
