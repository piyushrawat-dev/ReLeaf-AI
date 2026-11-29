/**
 * Logo: ReLeaf AI brand mark.
 * design.md §2: seedling-to-tree motif, line-style. Inline SVG so it inherits
 * currentColor and scales crisply. Decorative by default (wordmark carries
 * the accessible name).
 *
 * `animated` draws the stem and ground line, then pops the two leaves in
 * (CSS only via .logo-animated in globals.css, so it works without JS and
 * as a Server Component; prefers-reduced-motion shows the final mark).
 */

interface LogoMarkProps {
  className?: string;
  /** Set when the mark is used without a visible wordmark */
  title?: string;
  /** Play the draw-in animation on first paint */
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
      {/* Rounded badge */}
      <rect x="1" y="1" width="30" height="30" rx="9" fill="currentColor" opacity="0.12" />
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
        fill="var(--color-secondary)"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Right leaf (larger, the "re-leaf") */}
      <path
        className="logo-leaf logo-leaf-right"
        d="M16 15.5c0-5.2 3.1-8.5 8-8.5 0 5.2-3.1 8.5-8 8.5Z"
        fill="var(--color-secondary-light)"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface LogoProps {
  className?: string;
  /** Light variant for dark/forest backgrounds */
  tone?: "dark" | "light";
  showWordmark?: boolean;
  /** Draw-in animation on first paint (used by the header) */
  animated?: boolean;
}

export function Logo({ className = "", tone = "dark", showWordmark = true, animated = false }: LogoProps) {
  const color = tone === "light" ? "text-white" : "text-primary";
  return (
    <span className={`inline-flex items-center gap-2 transition-colors duration-300 ${color} ${className}`}>
      <LogoMark
        className="h-8 w-8 shrink-0"
        title={showWordmark ? undefined : "ReLeaf AI"}
        animated={animated}
      />
      {showWordmark && (
        <span className="font-heading text-lg font-semibold tracking-tight">
          ReLeaf <span className={tone === "light" ? "text-secondary" : "text-primary-light"}>AI</span>
        </span>
      )}
    </span>
  );
}
