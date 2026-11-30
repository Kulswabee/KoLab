import { cn } from "@/lib/utils";

/**
 * The KoLab mark, traced from the brand artwork: two dots meeting an open
 * connector — two sides, shared ideas. The artwork is 117x133, so the form is
 * slightly taller than it is wide and `size` sets the height.
 * On the espresso background we use the dark lockup: warm-white connector,
 * clear-sky dots.
 */
const MARK =
  "M90.3 0.4C91.8 -0.1 91.3 0 92.8 0C94.2 0 97.1 -0.1 99 0.2C101 0.6 102.6 1.4 104.3 2.2C106 3.1 108.2 4.5 109.4 5.4C110.7 6.2 111 6.5 111.8 7.5C112.6 8.5 113.6 9.7 114.3 11.3C115.1 13 116.1 16.2 116.5 17.5C116.9 18.8 116.7 18 116.7 19.3C116.8 20.5 116.9 23.5 116.7 25.2C116.5 26.8 116 27.9 115.5 29.3C114.9 30.6 114.4 31.7 113.6 33.1C112.8 34.5 111.8 36.3 110.5 37.5C109.3 38.8 107.4 39.8 106.1 40.6C104.8 41.4 103.9 41.9 102.5 42.4C101 42.9 99.1 43.4 97.2 43.7C95.3 43.9 92.9 43.5 90.9 43.9C88.9 44.3 86.8 45.3 85.2 46.1C83.6 46.9 82.4 47.9 81.3 48.8C80.1 49.8 79.2 50.8 78.3 51.9C77.5 53 76.9 53.7 76.2 55.3C75.4 56.8 74.2 58.6 73.9 61.3C73.5 64.1 73.7 69.4 73.9 71.9C74.2 74.3 74.9 74.9 75.4 76.1C75.8 77.3 76.4 78.4 76.9 79.2C77.4 80 77.1 79.8 78.1 80.8C79.1 81.8 81.3 84.2 82.7 85.3C84.2 86.4 85.6 87 87 87.6C88.5 88.2 89.5 88.6 91.3 88.9C93.2 89.2 96.2 89 98 89.2C99.9 89.5 101.1 89.8 102.5 90.4C103.9 90.9 105.1 91.6 106.4 92.4C107.7 93.1 109.4 94.3 110.2 95C111.1 95.6 110.7 95.3 111.4 96.3C112.1 97.4 113.6 99.6 114.4 101.3C115.3 102.9 116 105 116.4 106.3C116.8 107.5 116.7 107.3 116.7 108.8C116.8 110.2 116.9 113.1 116.5 115C116.1 117 115.4 118.6 114.5 120.3C113.7 122 112.3 124.2 111.4 125.4C110.5 126.7 110.2 127 109.2 127.8C108.2 128.6 107.1 129.6 105.4 130.3C103.7 131.1 100.6 132.1 99.3 132.5C97.9 132.9 98.8 132.7 97.5 132.7C96.2 132.8 93.4 133 91.3 132.6C89.3 132.3 87.1 131.7 85.1 130.7C83.1 129.6 80.7 127.9 79.2 126.5C77.7 125.1 76.9 123.3 76.3 122.3C75.6 121.3 75.7 121.3 75.4 120.5C75 119.6 74.6 118.5 74.2 117C73.9 115.6 73.4 113.4 73.1 111.6C72.9 109.9 73 107.9 72.7 106.5C72.4 105 72.1 104.2 71.5 102.9C70.9 101.5 70.4 100.2 69.2 98.6C67.9 97 64.9 94.2 63.8 93.1C62.6 92 63.7 92.7 62.2 91.9C60.7 91.1 56.5 88.9 54.7 88.2C52.9 87.4 53 87.9 51.5 87.5C50 87 47.2 86.2 45.5 85.4C43.8 84.6 42.5 83.5 41.4 82.7C40.3 81.8 39.8 81.3 39 80.2C38.1 79.2 37 77.6 36.4 76.4C35.8 75.2 35.7 74.7 35.3 73.3C34.9 71.8 34 69.6 34 67.7C34 65.8 34.8 63.3 35.2 61.7C35.6 60.1 35.8 59.5 36.4 58.3C37 57.1 38 55.7 39 54.5C40 53.3 40.7 52.3 42.4 51.1C44.1 49.9 47.4 48.2 49.1 47.4C50.8 46.7 50.7 47.2 52.5 46.6C54.3 46.1 58 44.9 60 43.9C62 43 63.2 42 64.5 40.9C65.8 39.8 66.8 38.8 67.9 37.5C69 36.2 70.2 34.5 70.9 33C71.7 31.5 72.3 29.6 72.6 28.5C73 27.4 72.9 28.1 73 26.5C73.1 24.9 73 21 73.2 18.9C73.4 16.8 73.8 15.8 74.4 14.1C75.1 12.4 76.2 10.2 77.1 8.6C78.1 7.1 79.2 6.1 80.4 5.1C81.5 4.1 82.3 3.4 84 2.6C85.7 1.8 88.8 0.8 90.3 0.4Z";

/** Artwork units: the traced mark measures 117 x 133. */
const VB_W = 117;
const VB_H = 133;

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
      width={(size * VB_W) / VB_H}
      height={size}
      viewBox={`0 0 ${VB_W} ${VB_H}`}
      className={className}
      role="img"
      aria-label="KoLab"
    >
      <circle cx="20.5" cy="25.5" r="20.5" fill={dots} />
      <circle cx="20.5" cy="107.5" r="20.5" fill={dots} />
      <path d={MARK} fill={connector} />
    </svg>
  );
}

/**
 * Lockup proportions, measured off the brand artwork: against a mark of
 * height 1, the wordmark stands 0.604 tall from baseline to ascender and sits
 * 0.433 away from the mark. "KoLab" set in Poppins Medium measures 0.749 of
 * its font size from baseline to ascender, which turns that height back into
 * a font size — and at a matching height it comes within 2% of the artwork's
 * own wordmark, so Poppins is the face to set it in.
 */
const WORDMARK_HEIGHT = 0.604;
const POPPINS_ASCENT = 0.749;

/**
 * Three corrections, each measured by rendering the lockup against the
 * artwork rather than guessed:
 * - the artwork's wordmark is set a touch open, where the UI face is tracked
 *   tight, so the letters need spacing back out to reach the artwork's width;
 * - a flex gap runs from the mark to the text box, but the artwork's 0.433 is
 *   ink to ink, and the K carries a left side bearing inside that box;
 * - the artwork sits its wordmark slightly below the mark's centre line.
 */
const WORDMARK_TRACKING = 0.017;
const WORDMARK_GAP = 0.364;
const WORDMARK_DROP = 0.024;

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
    <span
      className={cn("inline-flex items-center", className)}
      style={{ gap: size * WORDMARK_GAP }}
    >
      <LogoSymbol size={size} />
      {withWordmark ? (
        <span
          className="font-medium leading-none text-text"
          style={{
            fontSize: (size * WORDMARK_HEIGHT) / POPPINS_ASCENT,
            fontFamily: "var(--font-logo), var(--font-sans), sans-serif",
            letterSpacing: `${WORDMARK_TRACKING}em`,
            transform: `translateY(${size * WORDMARK_DROP}px)`,
          }}
        >
          KoLab
        </span>
      ) : null}
    </span>
  );
}
