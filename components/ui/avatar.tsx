import { cn } from "@/lib/utils";

/**
 * Placeholder avatars and brand logos: initials on a generated colour. No real
 * photos or brand marks anywhere in the prototype.
 */
export function Avatar({
  initials,
  color,
  size = "md",
  square = false,
  className,
}: {
  initials: string;
  color: string;
  size?: "sm" | "md" | "lg";
  square?: boolean;
  className?: string;
}) {
  const sizes = {
    sm: "size-8 text-[11px]",
    md: "size-10 text-[13px]",
    lg: "size-[72px] text-[22px]",
  };
  return (
    <span
      aria-hidden="true"
      style={{ background: color }}
      className={cn(
        "inline-flex shrink-0 items-center justify-center font-bold text-bg",
        square ? "rounded-soft" : "rounded-full",
        sizes[size],
        className,
      )}
    >
      {initials}
    </span>
  );
}
