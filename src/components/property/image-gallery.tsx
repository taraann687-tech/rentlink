"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { cn } from "@/lib/utils";

const FALLBACK = "/placeholder-property.svg";

export function ImageGallery({
  images,
  title,
}: {
  images: Array<{ id: string; url: string; alt: string | null }>;
  title: string;
}) {
  const slides = images.length > 0 ? images : [{ id: "fallback", url: FALLBACK, alt: title }];
  const [index, setIndex] = React.useState(0);
  const [lightbox, setLightbox] = React.useState(false);

  const go = React.useCallback(
    (delta: number) => {
      setIndex((current) => (current + delta + slides.length) % slides.length);
    },
    [slides.length],
  );

  React.useEffect(() => {
    if (!lightbox) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightbox(false);
      if (event.key === "ArrowRight") go(1);
      if (event.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [lightbox, go]);

  return (
    <div>
      <div className="grid gap-2 sm:grid-cols-[1fr_140px] lg:grid-cols-[1fr_170px]">
        <button
          type="button"
          onClick={() => setLightbox(true)}
          className="group relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-slate-100 sm:aspect-[16/11]"
          aria-label="Open photo gallery"
        >
          <Image
            src={slides[index].url}
            alt={slides[index].alt ?? title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 780px"
            className="object-cover transition duration-500 group-hover:scale-[1.02]"
          />
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-black/55 px-2.5 py-1.5 text-[11px] font-medium text-white backdrop-blur">
            <Expand className="size-3.5" />
            {slides.length} {slides.length === 1 ? "photo" : "photos"}
          </span>
          {index > 0 && (
            <span
              onClick={(event) => {
                event.stopPropagation();
                go(-1);
              }}
              role="button"
              tabIndex={0}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-sm transition hover:bg-white"
            >
              <ChevronLeft className="size-4" />
            </span>
          )}
          {index < slides.length - 1 && (
            <span
              onClick={(event) => {
                event.stopPropagation();
                go(1);
              }}
              role="button"
              tabIndex={0}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-sm transition hover:bg-white"
            >
              <ChevronRight className="size-4" />
            </span>
          )}
        </button>

        <div className="no-scrollbar flex gap-2 overflow-x-auto sm:grid sm:auto-rows-fr sm:grid-cols-1 sm:overflow-visible">
          {slides.slice(0, 4).map((slide, slideIndex) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setIndex(slideIndex)}
              className={cn(
                "relative h-20 w-28 shrink-0 overflow-hidden rounded-xl border-2 transition sm:h-auto sm:w-full",
                index === slideIndex
                  ? "border-brand"
                  : "border-transparent opacity-80 hover:opacity-100",
              )}
              aria-label={`View photo ${slideIndex + 1}`}
            >
              <Image
                src={slide.url}
                alt={slide.alt ?? `${title} photo ${slideIndex + 1}`}
                fill
                sizes="170px"
                className="object-cover"
              />
              {slideIndex === 3 && slides.length > 4 && (
                <span className="absolute inset-0 grid place-items-center bg-black/50 text-[12px] font-semibold text-white">
                  +{slides.length - 4}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {lightbox && (
        <div
          className="fixed inset-0 z-[100] flex flex-col bg-black/92 p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Property photo gallery"
        >
          <div className="flex items-center justify-between text-white">
            <span className="text-sm font-medium">
              {index + 1} / {slides.length}
            </span>
            <button
              onClick={() => setLightbox(false)}
              className="grid size-10 place-items-center rounded-full bg-white/10 transition hover:bg-white/20"
              aria-label="Close gallery"
            >
              <X className="size-5" />
            </button>
          </div>

          <div className="relative flex flex-1 items-center justify-center">
            <button
              onClick={() => go(-1)}
              disabled={slides.length < 2}
              className="absolute left-0 z-10 grid size-11 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-30"
              aria-label="Previous photo"
            >
              <ChevronLeft className="size-5" />
            </button>
            <div className="relative h-full max-h-[75vh] w-full max-w-5xl">
              <Image
                src={slides[index].url}
                alt={slides[index].alt ?? title}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>
            <button
              onClick={() => go(1)}
              disabled={slides.length < 2}
              className="absolute right-0 z-10 grid size-11 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-30"
              aria-label="Next photo"
            >
              <ChevronRight className="size-5" />
            </button>
          </div>

          <div className="no-scrollbar mt-4 flex justify-center gap-2 overflow-x-auto">
            {slides.map((slide, slideIndex) => (
              <button
                key={slide.id}
                onClick={() => setIndex(slideIndex)}
                className={cn(
                  "relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2",
                  index === slideIndex ? "border-gold" : "border-transparent opacity-60",
                )}
                aria-label={`Go to photo ${slideIndex + 1}`}
              >
                <Image src={slide.url} alt="" fill sizes="80px" className="object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
