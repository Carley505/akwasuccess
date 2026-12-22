"use client";

import { useState, type CSSProperties } from "react";
import { Pause, Play } from "lucide-react";
import { site } from "@/content/site";

type BillConfig = {
  left: number;
  width: number;
  opacity: number;
  fallDur: number;
  fallDelay: number;
  swayDur: number;
  swayDelay: number;
  swayPx: number;
  rotDeg: number;
};

/**
 * Deterministic positions, parallax depths, and timings (no Math.random so SSR
 * and client hydration always match). Negative delays ensure bills are already
 * gently drifting across the hero immediately on first paint.
 */
const BILLS: readonly BillConfig[] = [
  { left: 3, width: 50, opacity: 0.44, fallDur: 16.5, fallDelay: -2.1, swayDur: 4.8, swayDelay: -1.0, swayPx: 16, rotDeg: -18 },
  { left: 11, width: 62, opacity: 0.56, fallDur: 13.0, fallDelay: -8.4, swayDur: 5.4, swayDelay: -2.6, swayPx: 20, rotDeg: 14 },
  { left: 19, width: 44, opacity: 0.38, fallDur: 18.2, fallDelay: -12.7, swayDur: 6.0, swayDelay: -0.5, swayPx: 14, rotDeg: -12 },
  { left: 27, width: 58, opacity: 0.5, fallDur: 14.5, fallDelay: -4.2, swayDur: 5.0, swayDelay: -3.1, swayPx: 18, rotDeg: 16 },
  { left: 35, width: 48, opacity: 0.4, fallDur: 17.4, fallDelay: -10.5, swayDur: 5.7, swayDelay: -1.9, swayPx: 15, rotDeg: -15 },
  { left: 43, width: 66, opacity: 0.58, fallDur: 12.2, fallDelay: -1.3, swayDur: 4.6, swayDelay: -0.8, swayPx: 22, rotDeg: 12 },
  { left: 51, width: 46, opacity: 0.42, fallDur: 16.8, fallDelay: -6.9, swayDur: 5.8, swayDelay: -2.2, swayPx: 14, rotDeg: -20 },
  { left: 58, width: 60, opacity: 0.54, fallDur: 13.8, fallDelay: -11.2, swayDur: 5.2, swayDelay: -1.4, swayPx: 18, rotDeg: 15 },
  { left: 65, width: 72, opacity: 0.66, fallDur: 11.5, fallDelay: -3.6, swayDur: 4.4, swayDelay: -0.3, swayPx: 22, rotDeg: -14 },
  { left: 72, width: 50, opacity: 0.44, fallDur: 17.0, fallDelay: -14.1, swayDur: 5.6, swayDelay: -2.8, swayPx: 16, rotDeg: 18 },
  { left: 79, width: 68, opacity: 0.62, fallDur: 12.6, fallDelay: -7.5, swayDur: 4.9, swayDelay: -1.7, swayPx: 20, rotDeg: -16 },
  { left: 85, width: 46, opacity: 0.4, fallDur: 18.5, fallDelay: -5.0, swayDur: 6.2, swayDelay: -3.4, swayPx: 13, rotDeg: 13 },
  { left: 91, width: 64, opacity: 0.6, fallDur: 13.2, fallDelay: -9.8, swayDur: 4.7, swayDelay: -0.9, swayPx: 18, rotDeg: -17 },
  { left: 96, width: 52, opacity: 0.46, fallDur: 15.8, fallDelay: -0.4, swayDur: 5.3, swayDelay: -2.4, swayPx: 15, rotDeg: 15 },
];

type BillStyle = CSSProperties & {
  "--sway-x": string;
  "--rot": string;
};

/**
 * Gentle continuous drift of 14 miniature realistic US $100 banknotes behind the
 * home page hero content. Pure GPU-composited CSS animations (no JS loop),
 * pointer-events: none so links/buttons underneath stay clickable, includes an
 * accessible Pause/Resume toggle (WCAG 2.2.2), and hides under reduced motion.
 */
export function DollarRain() {
  const [paused, setPaused] = useState(false);

  if (!site.dollarRain.enabled) return null;

  return (
    <>
      <div
        aria-hidden="true"
        data-paused={paused ? "true" : "false"}
        className="dollar-rain-layer pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
      >
        {BILLS.map((bill, idx) => {
          const swayStyle: BillStyle = {
            animationDuration: `${bill.swayDur}s`,
            animationDelay: `${bill.swayDelay}s`,
            "--sway-x": `${bill.swayPx}px`,
            "--rot": `${bill.rotDeg}deg`,
          };
          return (
            <span
              key={idx}
              style={{
                left: `${bill.left}%`,
                width: `${bill.width}px`,
              }}
              className="dollar-rain-lane absolute -top-16 -bottom-16 -translate-x-1/2"
            >
              <span
                style={{
                  animationDuration: `${bill.fallDur}s`,
                  animationDelay: `${bill.fallDelay}s`,
                }}
                className="dollar-rain-drop block h-full w-full"
              >
                <span style={swayStyle} className="dollar-rain-sway block w-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/brand/dollar-100.webp"
                    alt=""
                    width={240}
                    height={101}
                    decoding="async"
                    draggable={false}
                    style={{ opacity: bill.opacity }}
                    className="block h-auto w-full rounded-[2px] shadow-[0_3px_8px_rgba(8,71,42,0.22)] ring-1 ring-black/10 dark:shadow-[0_3px_10px_rgba(0,0,0,0.5)] dark:ring-white/25"
                  />
                </span>
              </span>
            </span>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-pressed={paused}
        aria-label={paused ? "Resume drifting dollar bills" : "Pause drifting dollar bills"}
        className="dollar-rain-toggle border-line bg-surface/90 text-muted hover:border-primary hover:text-fg absolute right-3 bottom-3 z-20 inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold shadow-sm backdrop-blur-sm transition-colors sm:right-5 sm:bottom-4"
      >
        {paused ? (
          <>
            <Play className="size-3.5 fill-current" aria-hidden />
            <span>Play drift</span>
          </>
        ) : (
          <>
            <Pause className="size-3.5 fill-current" aria-hidden />
            <span>Pause drift</span>
          </>
        )}
      </button>
    </>
  );
}
