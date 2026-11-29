/**
 * Logo: ReLeaf AI brand mark.
 * design.md §2: seedling-to-tree motif, line-style. Inline SVG so it inherits
 * currentColor and scales crisply. Decorative by default (wordmark carries
 * the accessible name).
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
      {/* Rounded badge */}
      <rect x="1" y="1" width="30" height="30" rx="9" fill="currentColor" opacity="0.12" />
      {/* Stem */}
      <path
        d="M16 26V14.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Ground line */}
      <path
        d="M10 26h12"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Left leaf */}
      <path
        d="M16 19c-4.4 0-7-2.6-7-7 4.4 0 7 2.6 7 7Z"
        fill="var(--color-secondary)"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Right leaf (larger, the "re-leaf") */}
      <path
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
}

export function Logo({ className = "", tone = "dark", showWordmark = true }: LogoProps) {
  const color = tone === "light" ? "text-white" : "text-primary";
  return (
    <span className={`inline-flex items-center gap-2 ${color} ${className}`}>
      <LogoMark className="h-8 w-8 shrink-0" title={showWordmark ? undefined : "ReLeaf AI"} />
      {showWordmark && (
        <span className="font-heading text-lg font-semibold tracking-tight">
          ReLeaf <span className={tone === "light" ? "text-secondary" : "text-primary-light"}>AI</span>
        </span>
      )}
    </span>
  );
}
