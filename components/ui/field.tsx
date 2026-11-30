"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

const base =
  "w-full min-h-11 rounded-soft border border-border bg-surface-2 px-3 py-2.5 text-[15px] text-text placeholder:text-text-muted/70";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => <input ref={ref} className={cn(base, className)} {...props} />,
);
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea ref={ref} className={cn(base, "min-h-24 resize-y", className)} {...props} />
));
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, ...props }, ref) => (
  <select ref={ref} className={cn(base, "appearance-none pr-8", className)} {...props} />
));
Select.displayName = "Select";

/** Label and control in one column, the shape every form in the app uses. */
export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("flex flex-col gap-1.5 text-[13px] text-text-muted", className)}>
      <span>{label}</span>
      {children}
      {hint ? <span className="text-[12px] text-text-muted/80">{hint}</span> : null}
    </label>
  );
}
