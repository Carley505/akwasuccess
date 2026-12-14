"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Pause, Play, Sparkles } from "lucide-react";
import { site } from "@/content/site";

const HIDDEN_PREFIXES = ["/checkout", "/admin", "/account/courses"];

function MarqueeContent({ ariaHidden = false }: { ariaHidden?: boolean }) {
  const { text, ctaLabel, href } = site.promoBanner;
  return (
    <Link
      href={href}
      tabIndex={ariaHidden ? -1 : undefined}
      aria-hidden={ariaHidden || undefined}
      className="promo-marquee-item group inline-flex shrink-0 items-center gap-3 py-2.5 pr-12 text-xs font-extrabold tracking-wide whitespace-nowrap text-white uppercase no-underline focus-visible:outline-offset-[-3px] sm:gap-4 sm:pr-16 sm:text-sm md:text-[15px]"
    >
      <Sparkles className="size-4 shrink-0 text-[#f2cf6b]" aria-hidden />
      <span>{text}</span>
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#f2cf6b] px-3 py-0.5 font-extrabold tracking-wide text-[#08472a] transition-transform duration-200 group-hover:scale-[1.03]">
        <span>{ctaLabel}</span>
        <ArrowRight className="size-3.5 shrink-0" strokeWidth={2.5} aria-hidden />
      </span>
    </Link>
  );
}

/**
 * Full-width bold advertisement marquee positioned directly below the sticky header.
 * Moves continuously and smoothly from left to right (GPU-composited transform),
 * pauses on hover/focus or via the accessible pause toggle, and falls back to a
 * static centered banner when `prefers-reduced-motion: reduce` is enabled.
 */
export function PromoMarquee() {
  const pathname = usePathname();
  const [paused, setPaused] = useState(false);

  if (!site.promoBanner.enabled) return null;
  if (HIDDEN_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
    return null;
  }

  return (
    <section
      aria-label="Featured advertisement"
      data-paused={paused ? "true" : "false"}
      className="promo-marquee on-dark border-gold-500 relative w-full max-w-full overflow-hidden border-b-2 bg-green-900 text-white"
    >
      <div className="relative flex min-h-11 w-full items-center pr-10 sm:pr-12">
        {/* Subtle edge fades so entering/leaving text looks silky smooth */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-6 bg-gradient-to-r from-green-900 to-transparent sm:w-10"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-10 z-10 w-6 bg-gradient-to-l from-green-900 to-transparent sm:right-12 sm:w-10"
        />

        <div className="min-w-0 flex-1 overflow-hidden">
          <div className="promo-marquee-track flex w-max items-center">
            {/* Group A (first copy is accessible to keyboard and screen readers) */}
            <div className="promo-marquee-group flex shrink-0 items-center">
              <MarqueeContent />
              <MarqueeContent ariaHidden />
              <MarqueeContent ariaHidden />
            </div>
            {/* Group B (visual clone for seamless infinite left-to-right loop) */}
            <div className="promo-marquee-group promo-marquee-clone flex shrink-0 items-center" aria-hidden="true">
              <MarqueeContent ariaHidden />
              <MarqueeContent ariaHidden />
              <MarqueeContent ariaHidden />
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          aria-label={paused ? "Resume scrolling advertisement" : "Pause scrolling advertisement"}
          className="promo-marquee-toggle absolute inset-y-0 right-0 z-20 inline-flex w-10 items-center justify-center border-l border-white/15 bg-green-900 text-[#f2cf6b] transition-colors hover:bg-green-700 hover:text-white focus-visible:outline-offset-[-3px] sm:w-12"
        >
          {paused ? (
            <Play className="size-4 fill-current" aria-hidden />
          ) : (
            <Pause className="size-4 fill-current" aria-hidden />
          )}
        </button>
      </div>
    </section>
  );
}
