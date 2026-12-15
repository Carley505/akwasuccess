"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Pause, Play } from "lucide-react";
import { site } from "@/content/site";

const HIDDEN_PREFIXES = ["/checkout", "/admin", "/account/courses"];

function DollarBill({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 44 24"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <rect
        x="0.75"
        y="0.75"
        width="42.5"
        height="22.5"
        rx="2.5"
        fill="#e6f6eb"
        stroke="#15803d"
        strokeWidth="1.5"
      />
      <rect
        x="3.25"
        y="3.25"
        width="37.5"
        height="17.5"
        rx="1.25"
        fill="#bce8cb"
        stroke="#0b6b3a"
        strokeWidth="1"
      />
      <circle cx="7.5" cy="7.5" r="2" fill="#e6f6eb" />
      <circle cx="36.5" cy="7.5" r="2" fill="#e6f6eb" />
      <circle cx="7.5" cy="16.5" r="2" fill="#e6f6eb" />
      <circle cx="36.5" cy="16.5" r="2" fill="#e6f6eb" />
      <ellipse cx="22" cy="12" rx="7.2" ry="6.2" fill="#f3fcf6" stroke="#0b6b3a" strokeWidth="1" />
      <text
        x="22"
        y="12"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="12"
        fontWeight="900"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        fill="#08472a"
      >
        $
      </text>
    </svg>
  );
}

function DollarCoin({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="12" cy="12" r="10.5" fill="#d4a017" stroke="#f2cf6b" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="7.8" fill="#f2cf6b" />
      <text
        x="12"
        y="12"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="12.5"
        fontWeight="900"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        fill="#08472a"
      >
        $
      </text>
    </svg>
  );
}

function DollarTrail() {
  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 items-center gap-1.5 sm:gap-2"
    >
      <span className="promo-dollar-float inline-flex shrink-0">
        <DollarCoin className="size-5 drop-shadow-sm sm:size-6" />
      </span>
      <span className="promo-dollar-stack relative inline-flex h-7 w-[62px] shrink-0 items-center justify-center sm:w-[70px]">
        <DollarBill className="absolute left-0 h-5 w-[37px] -rotate-12 opacity-90 drop-shadow-sm sm:h-[22px] sm:w-[40px]" />
        <DollarBill className="absolute right-0 h-5 w-[37px] rotate-12 opacity-90 drop-shadow-sm sm:h-[22px] sm:w-[40px]" />
        <DollarBill className="relative z-10 h-[22px] w-[40px] drop-shadow-md sm:h-6 sm:w-[44px]" />
      </span>
      <span className="promo-dollar-float promo-dollar-float-delay inline-flex shrink-0">
        <DollarCoin className="size-5 drop-shadow-sm sm:size-6" />
      </span>
    </span>
  );
}

function MarqueeContent({ ariaHidden = false }: { ariaHidden?: boolean }) {
  const { text, ctaLabel, href } = site.promoBanner;
  return (
    <Link
      href={href}
      tabIndex={ariaHidden ? -1 : undefined}
      aria-hidden={ariaHidden || undefined}
      className="promo-marquee-item group inline-flex shrink-0 items-center gap-3 py-2 pr-10 text-xs font-extrabold tracking-wide whitespace-nowrap text-white uppercase no-underline focus-visible:outline-offset-[-3px] sm:gap-4 sm:pr-14 sm:text-sm md:text-[15px]"
    >
      <span>{text}</span>
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#f2cf6b] px-3 py-0.5 font-extrabold tracking-wide text-[#08472a] transition-transform duration-200 group-hover:scale-[1.03]">
        <span>{ctaLabel}</span>
        <ArrowRight className="size-3.5 shrink-0" strokeWidth={2.5} aria-hidden />
      </span>
      <DollarTrail />
    </Link>
  );
}

/**
 * Full-width bold advertisement marquee positioned directly below the sticky header.
 * Moves continuously and smoothly from left to right (GPU-composited transform),
 * accompanied by crisp dollar bill and gold coin visuals, pauses on hover/focus or
 * via the accessible pause toggle, and falls back to a static centered banner when
 * `prefers-reduced-motion: reduce` is enabled.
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
        {/* Subtle edge fades so entering/leaving text and dollars look silky smooth */}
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
