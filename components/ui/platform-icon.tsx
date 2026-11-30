import { Instagram, Music2, Youtube } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Platform } from "@/lib/types";

const ICONS = {
  TikTok: Music2,
  Instagram: Instagram,
  YouTube: Youtube,
} as const;

/** The platforms a card is for, as a quiet row of glyphs with names for readers. */
export function PlatformRow({
  platforms,
  className,
}: {
  platforms: Platform[];
  className?: string;
}) {
  if (platforms.length === 0) return null;
  return (
    <span className={cn("flex items-center gap-2 text-text-muted", className)}>
      {platforms.map((platform) => {
        const Icon = ICONS[platform];
        return (
          <span key={platform} className="inline-flex items-center">
            <Icon className="size-[15px]" aria-hidden="true" />
            <span className="sr-only">{platform}</span>
          </span>
        );
      })}
    </span>
  );
}
