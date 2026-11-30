/**
 * The decorative motif: original petal shapes in the accent blue. Used on the
 * landing page and in empty states. The petals turn slowly and the whole
 * flower drifts, which is switched off for reduced-motion viewers.
 */
export function Flower({
  size = 220,
  petals = 6,
  className,
  animated = true,
}: {
  size?: number;
  petals?: number;
  className?: string;
  animated?: boolean;
}) {
  const step = 360 / petals;
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 220 220"
      className={[animated ? "animate-bob" : "", className].filter(Boolean).join(" ")}
    >
      <g
        fill="var(--accent)"
        opacity="0.85"
        className={animated ? "origin-[110px_110px] animate-petals" : undefined}
      >
        {Array.from({ length: petals }, (_, i) => (
          <ellipse
            key={i}
            cx="110"
            cy="52"
            rx="24"
            ry="44"
            transform={i === 0 ? undefined : `rotate(${i * step} 110 110)`}
          />
        ))}
      </g>
      <circle cx="110" cy="110" r="18" fill="var(--bg)" />
      <circle cx="110" cy="110" r="9" fill="var(--warning)" />
    </svg>
  );
}

export function EmptyState({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-card border border-border bg-surface px-5 py-10 text-center shadow-soft">
      <Flower size={72} petals={5} />
      <h2 className="text-2xl">{title}</h2>
      <p className="max-w-sm text-[15px] text-text-muted">{text}</p>
      {children}
    </div>
  );
}
