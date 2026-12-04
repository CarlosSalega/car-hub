"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { FALLBACK_IMAGE } from "@/lib/constants/constants";
import { resolveImageUrl } from "@/lib/images/resolve-image-url";

import { Container } from "./ui/Container";
import { SectionIntro } from "./ui/SectionIntro";

const PAGE_FRACTION = 0.9;

export interface ReelCar {
  id: string;
  slug: string;
  title: string;
  imageKey: string | null;
}

function ReelPhoto({
  imageKey,
  alt,
}: {
  imageKey: string | null;
  alt: string;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <img
      src={failed || !imageKey ? FALLBACK_IMAGE : resolveImageUrl(imageKey)}
      alt={alt}
      loading="lazy"
      decoding="async"
      sizes="(max-width: 640px) 60vw, (max-width: 1024px) 34vw, 23vw"
      onError={() => setFailed(true)}
    />
  );
}

interface TestimonialsReelsProps {
  cars: ReelCar[];
}

export function TestimonialsReels({ cars }: TestimonialsReelsProps) {
  const track = useRef<HTMLUListElement>(null);
  const [ready, setReady] = useState(false);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const measure = useCallback(() => {
    const element = track.current;
    if (!element) return;

    const last = element.scrollWidth - element.clientWidth;
    setAtStart(element.scrollLeft <= 1);
    setAtEnd(element.scrollLeft >= last - 1);
  }, []);

  useEffect(() => {
    measure();
    setReady(true);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  function page(direction: -1 | 1) {
    const element = track.current;
    if (!element) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    element.scrollBy({
      left: direction * element.clientWidth * PAGE_FRACTION,
      behavior: reduced ? "auto" : "smooth",
    });
  }

  if (cars.length === 0) return null;

  return (
    <section
      id="reels"
      aria-labelledby="reels-title"
      className="border-ink bg-paper text-ink border-t-2 pt-12 pb-14 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-20"
    >
      <Container>
        <SectionIntro
          layout="split"
          id="reels-title"
          title="El catálogo, en vertical"
          description="Lo que va entrando al salón, en vertical: las fotos de las unidades, una por marco."
          action={
            ready ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Marcos anteriores"
                  disabled={atStart}
                  onClick={() => page(-1)}
                  className="border-ink bg-plate text-ink hover:bg-ink hover:text-paper inline-flex h-11 w-11 items-center justify-center border-2 transition-colors duration-150 ease-out disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none"
                >
                  <ChevronLeft aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label="Ver más marcos"
                  disabled={atEnd}
                  onClick={() => page(1)}
                  className="border-ink bg-plate text-ink hover:bg-ink hover:text-paper inline-flex h-11 w-11 items-center justify-center border-2 transition-colors duration-150 ease-out disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none"
                >
                  <ChevronRight aria-hidden />
                </button>
              </div>
            ) : undefined
          }
        />

        <ul
          ref={track}
          onScroll={measure}
          aria-label="Fotos del catálogo en formato vertical"
          className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] sm:mt-10 [&::-webkit-scrollbar]:hidden"
        >
          {cars.map((car) => (
            <li
              key={car.id}
              className="w-[60%] shrink-0 snap-start sm:w-[34%] lg:w-[23%]"
            >
              <article className="border-ink bg-plate shadow-card flex h-full flex-col border-2">
                <div
                  data-slot="reel-frame"
                  className="border-ink relative aspect-[9/16] overflow-hidden border-b-2"
                >
                  <ReelPhoto imageKey={car.imageKey} alt={car.title} />
                </div>

                <div className="flex flex-1 flex-col gap-1 p-4">
                  <p className="font-body text-[0.9375rem] leading-snug font-medium text-pretty wrap-anywhere">
                    {car.title}
                  </p>
                  <p className="text-stone text-[0.75rem] leading-snug">
                    Del catálogo
                  </p>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
