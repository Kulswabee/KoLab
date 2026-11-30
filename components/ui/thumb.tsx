import { cn } from "@/lib/utils";

/**
 * The 16:10 placeholder a board card leads with: initials on the account's
 * colour. Same rule as Avatar — no real photos or brand marks in the prototype.
 */
export function Thumb({
  initials,
  color,
  className,
}: {
  initials: string;
  color: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      style={{ background: color }}
      className={cn(
        "flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-soft",
        className,
      )}
    >
      <span className="serif-display text-[28px] font-semibold leading-none text-bg">
        {initials}
      </span>
    </span>
  );
}
