"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { PublicReview } from "@/lib/queries/reviews";
import { CURATED_REVIEWS } from "@/lib/reviews/curated";

import { FLOW_PART } from "./flow";
import { Container } from "./ui/Container";

const PAGE_FRACTION = 0.9;
const MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const FRAMES = CURATED_REVIEWS.slice(0, 5);

function shortLine(text: string): string {
  const cut = text.lastIndexOf(". ");

  return cut === -1 ? text : text.slice(cut + 2);
}

function Frame({ review, linked }: { review: PublicReview; linked: boolean }) {
  return (
    <figure
      data-slot="reel-frame"
      className="flex aspect-9/16 min-w-0 flex-col justify-end"
    >
      <blockquote className="m-0">
        <p className="text-lead text-field-ink text-pretty wrap-anywhere">
          {shortLine(review.text)}
        </p>
      </blockquote>

      <figcaption className="text-fine text-field-muted mt-4">
        <span className="wrap-anywhere">{review.authorName}</span>
        {linked ? (
          <span className="text-field-ink mt-1 block underline underline-offset-4">
            Ver en Instagram
          </span>
        ) : null}
      </figcaption>
    </figure>
  );
}

interface TestimonialsReelsProps {
  instagramUrl?: string;
}

export function TestimonialsReels({ instagramUrl }: TestimonialsReelsProps) {
  const track = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(true);

  const measure = useCallback(() => {
    const element = track.current;
    if (!element) return;

    const last = element.scrollWidth - element.clientWidth;
    setAtStart(element.scrollLeft <= 1);
    setAtEnd(element.scrollLeft >= last - 1);
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  function page(direction: -1 | 1) {
    const element = track.current;
    if (!element) return;

    const reduced = window.matchMedia(MOTION_QUERY).matches;

    element.scrollBy({
      left: direction * element.clientWidth * PAGE_FRACTION,
      behavior: reduced ? "auto" : "smooth",
    });
  }

  return (
    <section
      id="reels"
      aria-labelledby="reels-title"
      data-flow=""
      className="bg-field text-field-ink pt-14 pb-16 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-28"
    >
      <Container>
        <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between sm:gap-12">
          <div className="min-w-0">
            <h2
              id="reels-title"
              data-flow-part=""
              className={`text-heading max-w-[22ch] text-balance wrap-anywhere ${FLOW_PART}`}
            >
              Testimonios de clientes en Reels
            </h2>

            <p
              data-flow-part=""
              className={`text-lead text-field-muted mt-5 max-w-[52ch] text-pretty ${FLOW_PART}`}
            >
              Los videos completos viven en nuestro perfil de Instagram. Acá, lo
              que cada cliente contó con sus palabras.
            </p>
          </div>

          <div
            data-flow-part=""
            className={`flex shrink-0 items-center gap-6 ${FLOW_PART}`}
          >
            <button
              type="button"
              aria-label="Testimonios anteriores"
              disabled={atStart}
              onClick={() => page(-1)}
              className="text-fine inline-flex min-h-11 min-w-11 items-center justify-center font-semibold underline underline-offset-4 hover:no-underline disabled:no-underline disabled:opacity-40"
            >
              Anterior
            </button>
            <button
              type="button"
              aria-label="Ver más testimonios"
              disabled={atEnd}
              onClick={() => page(1)}
              className="text-fine inline-flex min-h-11 min-w-11 items-center justify-center font-semibold underline underline-offset-4 hover:no-underline disabled:no-underline disabled:opacity-40"
            >
              Siguiente
            </button>
          </div>
        </div>

        <ul
          ref={track}
          onScroll={measure}
          data-slot="reels-rail"
          data-flow-part=""
          aria-label="Testimonios de clientes"
          className={`mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] sm:mt-14 sm:gap-8 [&::-webkit-scrollbar]:hidden ${FLOW_PART}`}
        >
          {FRAMES.map((review) => (
            <li
              key={review.id}
              className="w-[78%] shrink-0 snap-start sm:w-[46%] lg:w-[30%]"
            >
              {instagramUrl ? (
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <Frame review={review} linked />
                </a>
              ) : (
                <Frame review={review} linked={false} />
              )}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
