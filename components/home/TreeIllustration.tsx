/**
 * TreeIllustration: animated hero graphic for the Home page.
 * design.md §2.4: seedling-to-tree growth motif, line-style, no maps/GIS.
 * The trunk and branches draw in (pathLength), canopy clusters grow in,
 * the crown sways gently and leaves drift. Purely decorative (aria-hidden);
 * all meaningful text lives in HTML. Static under prefers-reduced-motion.
 */

"use client";

import { motion, useReducedMotion, type Transition } from "motion/react";

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

/** Canopy clusters: [cx, cy, r, fill] */
const CANOPY: [number, number, number, string][] = [
  [200, 150, 74, "#2D6A4F"],
  [138, 182, 54, "#1B4332"],
  [262, 182, 56, "#1B4332"],
  [168, 118, 50, "#40916C"],
  [236, 120, 48, "#40916C"],
  [200, 96, 42, "#52B788"],
  [150, 150, 34, "#52B788"],
  [252, 152, 32, "#74C69D"],
  [204, 196, 44, "#2D6A4F"],
];

/** Drifting leaves: [x, y, rotate, delay] */
const LEAVES: [number, number, number, number][] = [
  [86, 120, -20, 0],
  [318, 96, 30, 1.6],
  [334, 214, 10, 3.1],
  [64, 230, -40, 2.2],
  [292, 44, 50, 4],
];

function Leaf({ x, y, rotate }: { x: number; y: number; rotate: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <path
        d="M0 0c6-7 15-8 20-6-2 7-10 12-20 6Z"
        fill="#B7E4C7"
        opacity="0.9"
      />
      <path d="M1 0c6-2 11-4 17-5" stroke="#2D6A4F" strokeWidth="0.8" strokeLinecap="round" />
    </g>
  );
}

export function TreeIllustration({ className = "" }: { className?: string }) {
  const reduced = useReducedMotion();

  const draw = (delay: number, duration = 1.2): Transition => ({
    pathLength: { delay, duration, ease: EASE_OUT },
    opacity: { delay, duration: 0.01 },
  });

  return (
    <svg
      viewBox="0 0 400 380"
      fill="none"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="hero-glow" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#74C69D" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#74C69D" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hero-ground" x1="0" x2="1">
          <stop offset="0%" stopColor="#74C69D" stopOpacity="0" />
          <stop offset="50%" stopColor="#74C69D" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#74C69D" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Ambient glow */}
      <circle cx="200" cy="170" r="190" fill="url(#hero-glow)" />

      {/* Growth rings behind the crown (subtle data motif) */}
      {[120, 150, 180].map((r, i) => (
        <motion.circle
          key={r}
          cx="200"
          cy="160"
          r={r}
          stroke="#B7E4C7"
          strokeOpacity={0.12 - i * 0.03}
          strokeDasharray="2 6"
          initial={reduced ? false : { opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 + i * 0.15, duration: 1.2, ease: EASE_OUT }}
          style={{ transformOrigin: "200px 160px" }}
        />
      ))}

      {/* Ground line */}
      <motion.path
        d="M20 330H380"
        stroke="url(#hero-ground)"
        strokeWidth="2"
        strokeLinecap="round"
        initial={reduced ? false : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={draw(0, 1)}
      />

      {/* Seedling (left): the restoration starting point */}
      <motion.g
        initial={reduced ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.8, duration: 0.8, ease: EASE_OUT }}
      >
        <path d="M70 330v-18" stroke="#B7E4C7" strokeWidth="2" strokeLinecap="round" />
        <path d="M70 318c-7 0-11-4-11-11 7 0 11 4 11 11Z" fill="#74C69D" />
        <path d="M70 314c0-8 5-13 12-13 0 8-5 13-12 13Z" fill="#B7E4C7" />
      </motion.g>

      {/* Sapling (right): the multi-year horizon */}
      <motion.g
        initial={reduced ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 2.1, duration: 0.8, ease: EASE_OUT }}
      >
        <path d="M330 330v-40" stroke="#B7E4C7" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M330 306l-10-8M330 298l9-9" stroke="#B7E4C7" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="330" cy="280" r="18" fill="#52B788" />
        <circle cx="319" cy="292" r="11" fill="#40916C" />
        <circle cx="342" cy="290" r="12" fill="#74C69D" />
      </motion.g>

      {/* Main tree: trunk + branches draw in */}
      <motion.path
        d="M200 330V210"
        stroke="#B08968"
        strokeWidth="12"
        strokeLinecap="round"
        initial={reduced ? false : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={draw(0.2, 1)}
      />
      {[
        "M200 262c-18-8-34-24-46-46",
        "M200 244c20-10 38-28 48-50",
        "M200 220c-6-22-6-44 0-64",
      ].map((d, i) => (
        <motion.path
          key={d}
          d={d}
          stroke="#B08968"
          strokeWidth="6"
          strokeLinecap="round"
          initial={reduced ? false : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={draw(0.8 + i * 0.15, 0.9)}
        />
      ))}
      {/* Roots */}
      <motion.path
        d="M200 330c-12 4-24 6-36 6M200 330c12 4 24 6 36 6"
        stroke="#B08968"
        strokeOpacity="0.6"
        strokeWidth="3"
        strokeLinecap="round"
        initial={reduced ? false : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={draw(0.6, 0.8)}
      />

      {/* Crown: clusters grow in, then the whole crown sways */}
      <motion.g
        style={{ transformOrigin: "200px 300px" }}
        animate={reduced ? undefined : { rotate: [-1.2, 1.2, -1.2] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      >
        {CANOPY.map(([cx, cy, r, fill], i) => (
          <motion.circle
            key={`${cx}-${cy}`}
            cx={cx}
            cy={cy}
            r={r}
            fill={fill}
            initial={reduced ? false : { scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.96 }}
            transition={{ delay: 1.1 + i * 0.08, duration: 0.7, ease: EASE_OUT }}
            style={{ transformOrigin: `${cx}px ${cy}px` }}
          />
        ))}
        {/* Highlights */}
        {[
          [178, 98, 10],
          [224, 104, 8],
          [150, 140, 7],
          [258, 146, 6],
        ].map(([cx, cy, r], i) => (
          <motion.circle
            key={`h-${cx}`}
            cx={cx}
            cy={cy}
            r={r}
            fill="#D8F3DC"
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 0.5 }}
            transition={{ delay: 1.9 + i * 0.1, duration: 0.6 }}
          />
        ))}
      </motion.g>

      {/* Drifting leaves */}
      {LEAVES.map(([x, y, rotate, delay]) => (
        <motion.g
          key={`${x}-${y}`}
          initial={reduced ? false : { opacity: 0 }}
          animate={
            reduced
              ? undefined
              : { opacity: [0, 1, 1, 0], y: [0, 26, 52, 78], x: [0, 8, -6, 4] }
          }
          transition={{
            duration: 7,
            delay: 2 + delay,
            repeat: Infinity,
            repeatDelay: 1.5,
            ease: "easeInOut",
          }}
        >
          <Leaf x={x} y={y} rotate={rotate} />
        </motion.g>
      ))}
    </svg>
  );
}
