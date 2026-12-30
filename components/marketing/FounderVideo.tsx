"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { site } from "@/content/site";

export function FounderVideo({
  videoId = site.founderVideoId,
  title = "Founder, Akwasuccess",
  subtitle = "Technical & Financial Educator • Global Online Platform",
}: {
  videoId?: string;
  title?: string;
  subtitle?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const embedUrl = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(
    videoId,
  )}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
  const posterUrl = `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/hqdefault.jpg`;

  return (
    <div className="card bg-surface-2 flex h-full flex-col items-center p-4 text-center sm:p-5">
      <div className="border-line relative mx-auto aspect-[9/16] w-full max-w-[240px] overflow-hidden rounded-lg border bg-black shadow-[var(--shadow-soft)]">
        {playing ? (
          <iframe
            src={embedUrl}
            title={`${title} — Video player`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="h-full w-full border-0"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Play video: ${title}`}
            className="group relative flex h-full w-full cursor-pointer flex-col items-center justify-center overflow-hidden border-0 bg-black p-0 text-white"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={posterUrl}
              alt={`${title} video thumbnail`}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover opacity-90 transition-transform duration-300 group-hover:scale-105"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/20"
            />
            <span className="bg-primary text-primary-fg ring-gold-500/80 relative z-10 grid size-14 place-items-center rounded-full shadow-lg ring-2 transition-transform duration-200 group-hover:scale-110">
              <Play className="ml-0.5 size-6 fill-current" aria-hidden />
            </span>
            <span className="relative z-10 mt-2.5 rounded-full bg-black/80 px-3 py-1 text-xs font-semibold tracking-wide text-white">
              Play video on site
            </span>
          </button>
        )}
      </div>

      <div className="mt-3.5">
        <p className="font-serif text-lg font-bold">{title}</p>
        <p className="text-muted mt-0.5 text-xs">{subtitle}</p>
      </div>
    </div>
  );
}
