/**
 * Logo: ReLeaf AI brand mark.
 * design.md §2: seedling motif, line style, solid primary green. Inline SVG
 * so it inherits currentColor and scales crisply. Decorative by default (the
 * wordmark carries the accessible name).
 *
 * `animated` (used once, by the header) draws the stem and ground line and
 * then grows the two leaves in on first load. design.md §7: CSS only
 * (.logo-animated in globals.css), so it works as a Server Component and
 * without JS; flat solid colour, no glow; prefers-reduced-motion shows the
 * final mark. The header lives in the root layout, so it does not replay
 * on client navigation.
 */

interface LogoMarkProps {
  className?: string;
  /** Set when the mark is used without a visible wordmark */
  title?: string;
  /** Play the one-time draw on first load */
  animated?: boolean;
}

export function LogoMark({ className = "h-8 w-8", title, animated = false }: LogoMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={`${animated ? "logo-animated " : ""}${className}`}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {/* Stem */}
      <path
        className="logo-stroke"
        pathLength={1}
        d="M16 26V14.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Ground line */}
      <path
        className="logo-stroke"
        pathLength={1}
        d="M10 26h12"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Left leaf */}
      <path
        className="logo-leaf logo-leaf-left"
        d="M16 19c-4.4 0-7-2.6-7-7 4.4 0 7 2.6 7 7Z"
        fill="currentColor"
        fillOpacity="0.15"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Right leaf */}
      <path
        className="logo-leaf logo-leaf-right"
        d="M16 15.5c0-5.2 3.1-8.5 8-8.5 0 5.2-3.1 8.5-8 8.5Z"
        fill="currentColor"
        fillOpacity="0.15"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface LogoProps {
  className?: string;
  showWordmark?: boolean;
  /** One-time draw on first load (header only) */
  animated?: boolean;
}

export function Logo({ className = "", showWordmark = true, animated = false }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2 text-primary ${className}`}>
      <LogoMark
        className="h-7 w-7 shrink-0"
        title={showWordmark ? undefined : "ReLeaf AI"}
        animated={animated}
      />
      {showWordmark && <span className="font-heading text-lg font-semibold">ReLeaf AI</span>}
    </span>
  );
}
