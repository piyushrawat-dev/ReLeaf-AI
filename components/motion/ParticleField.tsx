/**
 * ParticleField: drifting pollen / firefly specks drawn on a small canvas,
 * for the dark forest-night sections and soft accents on paper screens.
 * design.md §2.4 (natural, non-GIS illustration), §7 (decorative motion,
 * prefers-reduced-motion respected).
 *
 * Performance (projector laptops): low particle count, devicePixelRatio
 * capped at 1.5, the loop pauses when the canvas is off-screen
 * (IntersectionObserver) or the tab is hidden, and nothing is rendered under
 * reduced motion. The canvas is aria-hidden and ignores pointer events.
 *
 * Hydration: usePrefersReducedMotion() is false on the server and the
 * hydration pass, so both render the same empty <canvas>; drawing starts in
 * an effect.
 */

"use client";

import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "./media";

interface ParticleFieldProps {
  className?: string;
  /** Number of particles; keep small (default 26) */
  count?: number;
  /** "firefly" glows warm-green on dark; "pollen" is a soft forest tint for light surfaces */
  variant?: "firefly" | "pollen";
}

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
  speed: number;
  hue: number;
}

const MAX_DPR = 1.5;

export function ParticleField({ className = "absolute inset-0", count = 26, variant = "firefly" }: ParticleFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (reduced || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let running = false;
    let inView = true;
    let last = 0;
    const particles: Particle[] = [];

    const seed = () => {
      particles.length = 0;
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: variant === "firefly" ? 0.8 + Math.random() * 1.8 : 0.8 + Math.random() * 1.4,
          vx: (Math.random() - 0.5) * 0.12,
          vy: -0.05 - Math.random() * 0.18,
          phase: Math.random() * Math.PI * 2,
          speed: 0.4 + Math.random() * 0.9,
          hue: Math.random(),
        });
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      const firstSize = width === 0 && height === 0;
      // Keep particles spread over the new area when the canvas resizes
      if (!firstSize && rect.width > 0 && rect.height > 0) {
        for (const p of particles) {
          p.x *= rect.width / width;
          p.y *= rect.height / height;
        }
      }
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (firstSize) seed();
    };

    const draw = (time: number) => {
      const dt = Math.min(48, time - (last || time));
      last = time;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.phase += 0.0012 * dt * p.speed;
        p.x += (p.vx + Math.sin(p.phase) * 0.08) * dt * 0.06;
        p.y += p.vy * dt * 0.06;
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        const flicker = 0.45 + 0.55 * Math.abs(Math.sin(p.phase * 1.7));
        if (variant === "firefly") {
          // Mostly mint, a few warm amber sparks
          const color = p.hue > 0.82 ? "233, 196, 106" : "183, 228, 199";
          const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 6);
          glow.addColorStop(0, `rgba(${color}, ${0.55 * flicker})`);
          glow.addColorStop(1, `rgba(${color}, 0)`);
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(240, 255, 245, ${0.85 * flicker})`;
        } else {
          ctx.fillStyle = `rgba(45, 106, 79, ${0.14 + 0.18 * flicker})`;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      frame = requestAnimationFrame(draw);
    };

    const start = () => {
      if (running || !inView || document.hidden) return;
      running = true;
      last = 0;
      frame = requestAnimationFrame(draw);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(frame);
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const intersection = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) start();
      else stop();
    });
    intersection.observe(canvas);

    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);

    start();

    return () => {
      stop();
      resizeObserver.disconnect();
      intersection.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reduced, count, variant]);

  if (reduced) return null;

  // Wrapper takes the positioning classes; a replaced <canvas> would keep its
  // 300x150 intrinsic size under `absolute inset-0`, so it fills the wrapper.
  return (
    <div aria-hidden="true" className={`pointer-events-none ${className}`}>
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
