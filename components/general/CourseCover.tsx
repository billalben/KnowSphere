import { cn } from "@/lib/utils";

interface CourseCoverProps {
  title: string;
  /** Small thumbnails show only the artwork, since the title would not fit. */
  compact?: boolean;
  className?: string;
}

// Picked so white text stays readable on every one.
const HUES = [265, 290, 240, 200, 165, 335, 20, 55];

function hash(value: string): number {
  let result = 0;
  for (const char of value) {
    result = (result * 31 + char.charCodeAt(0)) >>> 0;
  }
  return result;
}

/**
 * Generated artwork for courses without an uploaded cover. It is derived from
 * the title, so a course looks the same everywhere it appears.
 */
export function CourseCover({
  title,
  compact = false,
  className,
}: CourseCoverProps) {
  const seed = hash(title);
  const hue = HUES[seed % HUES.length];
  // Kept in the upper right, clear of the title at the bottom.
  const cx = 56 + (seed % 5) * 5;
  const cy = 10 + ((seed >>> 4) % 5) * 3;

  return (
    <div
      role="img"
      aria-label={`${title} cover`}
      className={cn("@container absolute inset-0 overflow-hidden", className)}
      style={{
        backgroundImage: `linear-gradient(135deg, oklch(0.48 0.15 ${hue}), oklch(0.27 0.09 ${hue + 25}))`,
      }}
    >
      <svg
        aria-hidden
        viewBox="0 0 100 56"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 size-full"
        fill="none"
        stroke="white"
      >
        {[8, 16, 25, 35, 46, 58].map((radius, index) => (
          <circle
            key={radius}
            cx={cx}
            cy={cy}
            r={radius}
            strokeWidth={0.35}
            strokeOpacity={0.34 - index * 0.05}
          />
        ))}
        <circle cx={cx} cy={cy} r={3} fill="white" fillOpacity={0.9} stroke="none" />
      </svg>

      {/* Padding sits outside the clamped text, or a third line shows in it. */}
      {compact ? null : (
        <div aria-hidden className="absolute inset-x-0 bottom-0 px-[6cqw] pb-[5cqw]">
          <span className="line-clamp-2 text-[clamp(1rem,7cqw,2.75rem)] leading-tight font-bold tracking-tight text-balance text-white">
            {title}
          </span>
        </div>
      )}
    </div>
  );
}
