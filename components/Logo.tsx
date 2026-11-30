/**
 * Logo: ReLeaf AI brand mark.
 * design.md §2: seedling motif, line style, solid primary green. Inline SVG
 * so it inherits currentColor and scales crisply. Static: no draw-in or
 * other animation. Decorative by default (the wordmark carries the
 * accessible name).
 */

interface LogoMarkProps {
  className?: string;
  /** Set when the mark is used without a visible wordmark */
  title?: string;
}

export function LogoMark({ className = "h-8 w-8", title }: LogoMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {/* Stem */}
      <path d="M16 26V14.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      {/* Ground line */}
      <path d="M10 26h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      {/* Left leaf */}
      <path
        d="M16 19c-4.4 0-7-2.6-7-7 4.4 0 7 2.6 7 7Z"
        fill="currentColor"
        fillOpacity="0.15"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Right leaf */}
      <path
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
}

export function Logo({ className = "", showWordmark = true }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2 text-primary ${className}`}>
      <LogoMark className="h-7 w-7 shrink-0" title={showWordmark ? undefined : "ReLeaf AI"} />
      {showWordmark && <span className="font-heading text-lg font-semibold">ReLeaf AI</span>}
    </span>
  );
}
