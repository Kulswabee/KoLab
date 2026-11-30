import { cn } from "@/lib/utils";

/**
 * The KoLab mark: two dots meeting an open connector — two sides, shared ideas.
 * The form is wider than it is tall, so `size` sets the height.
 * On the espresso background we use the dark lockup: warm-white connector,
 * clear-sky dots.
 */
export function LogoSymbol({
  size = 28,
  className,
  connector = "var(--logo-connector)",
  dots = "var(--logo-dots)",
}: {
  size?: number;
  className?: string;
  connector?: string;
  dots?: string;
}) {
  return (
    <svg
      width={size * 1.2}
      height={size}
      viewBox="0 0 120 100"
      className={className}
      role="img"
      aria-label="KoLab"
    >
      <circle cx="21" cy="29" r="15" fill={dots} />
      <circle cx="21" cy="71" r="15" fill={dots} />
      {/* One bridge from bead to bead, pinched toward the dots. */}
      <path
        d="M86 23 Q14 50 86 77"
        fill="none"
        stroke={connector}
        strokeWidth="22"
        strokeLinecap="round"
      />
      <circle cx="86" cy="23" r="20" fill={connector} />
      <circle cx="86" cy="77" r="20" fill={connector} />
    </svg>
  );
}

/** Symbol plus wordmark: the primary identity. */
export function Logo({
  size = 28,
  className,
  withWordmark = true,
}: {
  size?: number;
  className?: string;
  withWordmark?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoSymbol size={size} />
      {withWordmark ? (
        <span
          className="font-medium tracking-[-0.01em] text-text"
          style={{
            fontSize: size * 0.95,
            fontFamily: "var(--font-logo), var(--font-sans), sans-serif",
          }}
        >
          KoLab
        </span>
      ) : null}
    </span>
  );
}
