/**
 * TreeIllustration: animated hero graphic for the Home page.
 * design.md §2.4: seedling-to-tree growth motif, natural illustration, no
 * maps/GIS. Light rays fade in, roots and trunk draw in (pathLength), the
 * gradient-filled layered canopy grows cluster by cluster, leaves drift and
 * the crown sways gently, leaning toward the pointer on fine-pointer
 * devices. Purely decorative (aria-hidden); all meaningful text is HTML.
 *
 * Reduced motion: every entrance uses a zero-duration transition and the
 * loops (sway, rays, drifting leaves, pointer lean) are not started, so the
 * tree shows its static final state. The server renders the start state with
 * the same `initial` values, so hydration matches.
 */

"use client";

import { useEffect } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, type Transition } from "motion/react";
import { useFinePointer } from "@/components/motion";
import { EASE_OUT, tx } from "./home-motion";

/** Canopy clusters, back to front: [cx, cy, r, gradient id] */
const CANOPY: [number, number, number, string][] = [
  [132, 186, 58, "canopy-deep"],
  [270, 184, 60, "canopy-deep"],
  [200, 150, 80, "canopy-mid"],
  [160, 116, 54, "canopy-mid"],
  [244, 118, 52, "canopy-mid"],
  [200, 88, 46, "canopy-light"],
  [146, 156, 38, "canopy-light"],
  [258, 152, 36, "canopy-light"],
  [204, 200, 46, "canopy-mid"],
];

/** Sun-dappled highlights on the crown: [cx, cy, r] */
const HIGHLIGHTS: [number, number, number][] = [
  [180, 86, 11],
  [226, 98, 8],
  [148, 136, 7],
  [262, 142, 6],
  [206, 140, 5],
];

/** Drifting leaves: [x, y, rotate, delay] */
const LEAVES: [number, number, number, number][] = [
  [86, 120, -20, 0],
  [318, 96, 30, 1.6],
  [334, 214, 10, 3.1],
  [64, 230, -40, 2.2],
  [292, 44, 50, 4],
  [120, 60, 15, 5.2],
];

/** Root paths fanning out under the ground line */
const ROOTS = [
  "M200 330c-10 8-28 14-52 16",
  "M200 330c10 8 30 13 56 14",
  "M200 332c-4 10-14 20-28 26",
  "M200 332c5 10 16 18 30 23",
  "M200 334c0 10 0 18 2 26",
];

function Leaf({ x, y, rotate }: { x: number; y: number; rotate: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <path d="M0 0c6-7 15-8 20-6-2 7-10 12-20 6Z" fill="#B7E4C7" opacity="0.9" />
      <path d="M1 0c6-2 11-4 17-5" stroke="#2D6A4F" strokeWidth="0.8" strokeLinecap="round" />
    </g>
  );
}

export function TreeIllustration({ className = "" }: { className?: string }) {
  const reduced = useReducedMotion();
  const finePointer = useFinePointer();

  // Pointer lean: -1..1 across the viewport, smoothed by a spring.
  const lean = useMotionValue(0);
  const rotate = useSpring(lean, { stiffness: 40, damping: 14 });

  useEffect(() => {
    if (reduced || !finePointer) return;
    const onMove = (event: PointerEvent) => {
      lean.set(((event.clientX / window.innerWidth) - 0.5) * 4);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduced, finePointer, lean]);

  const draw = (delay: number, duration = 1.2): Transition =>
    tx(reduced, {
      pathLength: { delay, duration, ease: EASE_OUT },
      opacity: { delay, duration: 0.01 },
    });

  return (
    <svg viewBox="0 0 400 380" fill="none" className={className} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="hero-glow" cx="50%" cy="42%" r="55%">
          <stop offset="0%" stopColor="#74C69D" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#74C69D" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hero-ground" x1="0" x2="1">
          <stop offset="0%" stopColor="#74C69D" stopOpacity="0" />
          <stop offset="50%" stopColor="#74C69D" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#74C69D" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="hero-ray" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E9F5DB" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#E9F5DB" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="hero-trunk" x1="0" x2="1">
          <stop offset="0%" stopColor="#7F5539" />
          <stop offset="55%" stopColor="#B08968" />
          <stop offset="100%" stopColor="#9C6644" />
        </linearGradient>
        <radialGradient id="canopy-deep" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#2D6A4F" />
          <stop offset="100%" stopColor="#0F2A1F" />
        </radialGradient>
        <radialGradient id="canopy-mid" cx="35%" cy="28%" r="75%">
          <stop offset="0%" stopColor="#52B788" />
          <stop offset="100%" stopColor="#1B4332" />
        </radialGradient>
        <radialGradient id="canopy-light" cx="35%" cy="25%" r="75%">
          <stop offset="0%" stopColor="#B7E4C7" />
          <stop offset="100%" stopColor="#40916C" />
        </radialGradient>
      </defs>

      {/* Ambient glow */}
      <circle cx="200" cy="160" r="190" fill="url(#hero-glow)" />

      {/* Light rays from the upper left */}
      <motion.g
        initial={{ opacity: 0 }}
        animate={reduced ? { opacity: 0.6 } : { opacity: [0.35, 0.8, 0.35] }}
        transition={
          reduced
            ? { duration: 0 }
            : { duration: 8, delay: 1.2, repeat: Infinity, ease: "easeInOut" }
        }
      >
        <path d="M120 -10 L160 -10 L240 330 L190 330 Z" fill="url(#hero-ray)" />
        <path d="M190 -10 L210 -10 L300 330 L272 330 Z" fill="url(#hero-ray)" opacity="0.7" />
        <path d="M60 -10 L80 -10 L150 330 L128 330 Z" fill="url(#hero-ray)" opacity="0.5" />
      </motion.g>

      {/* Growth rings behind the crown (data motif) */}
      {[124, 154, 184].map((r, i) => (
        <motion.circle
          key={r}
          cx="200"
          cy="160"
          r={r}
          stroke="#B7E4C7"
          strokeOpacity={0.14 - i * 0.035}
          strokeDasharray="2 6"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={tx(reduced, { delay: 0.2 + i * 0.15, duration: 1.2, ease: EASE_OUT })}
          style={{ transformOrigin: "200px 160px" }}
        />
      ))}

      {/* Ground line */}
      <motion.path
        d="M20 330H380"
        stroke="url(#hero-ground)"
        strokeWidth="2"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={draw(0, 1)}
      />

      {/* Roots grow below the ground */}
      {ROOTS.map((d, i) => (
        <motion.path
          key={d}
          d={d}
          stroke="#B08968"
          strokeOpacity={0.55 - i * 0.06}
          strokeWidth={3 - i * 0.3}
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={draw(0.4 + i * 0.12, 1.1)}
        />
      ))}

      {/* Seedling (left): the restoration starting point */}
      <motion.g
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={tx(reduced, { delay: 1.8, duration: 0.8, ease: EASE_OUT })}
      >
        <path d="M70 330v-18" stroke="#B7E4C7" strokeWidth="2" strokeLinecap="round" />
        <path d="M70 318c-7 0-11-4-11-11 7 0 11 4 11 11Z" fill="#74C69D" />
        <path d="M70 314c0-8 5-13 12-13 0 8-5 13-12 13Z" fill="#B7E4C7" />
      </motion.g>

      {/* Sapling (right): the multi-year horizon */}
      <motion.g
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={tx(reduced, { delay: 2.1, duration: 0.8, ease: EASE_OUT })}
      >
        <path d="M330 330v-40" stroke="#B7E4C7" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M330 306l-10-8M330 298l9-9" stroke="#B7E4C7" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="330" cy="280" r="18" fill="url(#canopy-mid)" />
        <circle cx="319" cy="292" r="11" fill="url(#canopy-deep)" />
        <circle cx="342" cy="290" r="12" fill="url(#canopy-light)" />
      </motion.g>

      {/* Main tree: leans with the pointer, sways on its own */}
      <motion.g style={{ rotate, transformOrigin: "200px 330px" }}>
        <motion.path
          d="M200 330V206"
          stroke="url(#hero-trunk)"
          strokeWidth="13"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={draw(0.2, 1)}
        />
        {[
          "M200 262c-18-8-34-24-46-46",
          "M200 244c20-10 38-28 48-50",
          "M200 220c-6-22-6-44 0-64",
          "M200 284c-10-4-20-12-28-22",
        ].map((d, i) => (
          <motion.path
            key={d}
            d={d}
            stroke="#B08968"
            strokeWidth={i === 3 ? 4 : 6}
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={draw(0.8 + i * 0.15, 0.9)}
          />
        ))}

        <motion.g
          style={{ transformOrigin: "200px 300px" }}
          initial={{ rotate: 0 }}
          animate={reduced ? { rotate: 0 } : { rotate: [-1.4, 1.4, -1.4] }}
          transition={reduced ? { duration: 0 } : { duration: 7, repeat: Infinity, ease: "easeInOut" }}
        >
          {CANOPY.map(([cx, cy, r, gradient], i) => (
            <motion.circle
              key={`${cx}-${cy}`}
              cx={cx}
              cy={cy}
              r={r}
              fill={`url(#${gradient})`}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 0.97 }}
              transition={tx(reduced, { delay: 1.1 + i * 0.08, duration: 0.7, ease: EASE_OUT })}
              style={{ transformOrigin: `${cx}px ${cy}px` }}
            />
          ))}
          {HIGHLIGHTS.map(([cx, cy, r], i) => (
            <motion.circle
              key={`h-${cx}`}
              cx={cx}
              cy={cy}
              r={r}
              fill="#D8F3DC"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.45 }}
              transition={tx(reduced, { delay: 1.9 + i * 0.1, duration: 0.6 })}
            />
          ))}
        </motion.g>
      </motion.g>

      {/* Drifting leaves (stay hidden under reduced motion; same markup either way) */}
      {LEAVES.map(([x, y, rot, delay]) => (
        <motion.g
          key={`${x}-${y}`}
          initial={{ opacity: 0 }}
          animate={reduced ? { opacity: 0 } : { opacity: [0, 1, 1, 0], y: [0, 26, 52, 78], x: [0, 8, -6, 4] }}
          transition={
            reduced
              ? { duration: 0 }
              : { duration: 7, delay: 2 + delay, repeat: Infinity, repeatDelay: 1.5, ease: "easeInOut" }
          }
        >
          <Leaf x={x} y={y} rotate={rot} />
        </motion.g>
      ))}
    </svg>
  );
}
