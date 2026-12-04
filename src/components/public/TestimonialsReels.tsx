"use client";

import { ArrowUpRight, ChevronLeft, ChevronRight, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { Container } from "./ui/Container";
import { SectionIntro } from "./ui/SectionIntro";

const PAGE_FRACTION = 0.9;

const REELS = [
  {
    id: "reel-hilux",
    mark: "R",
    title: "Ramírez y su Hilux",
    topic: "Entrega en el salón",
  },
  {
    id: "reel-tasacion",
    mark: "T",
    title: "Cómo tasamos tu usado",
    topic: "El paso a paso",
  },
  {
    id: "reel-cero-km",
    mark: "0",
    title: "El 0 km en 48 horas",
    topic: "BNA y prendario",
  },
  {
    id: "reel-parte-de-pago",
    mark: "C",
    title: "Carla cambió el Gol por un Cronos",
    topic: "Parte de pago",
  },
  {
    id: "reel-service",
    mark: "S",
    title: "El primer service, explicado",
    topic: "Post-venta",
  },
] as const;

const CARD =
  "border-border bg-card text-card-foreground flex h-full flex-col overflow-hidden rounded-xl border";

const LINKED_CARD =
  "hover:border-primary focus-visible:ring-ring transition-colors focus-visible:ring-2 focus-visible:outline-none";

type Reel = (typeof REELS)[number];

function SlotPoster({ mark }: { mark: string }) {
  return (
    <div className="bg-secondary text-secondary-foreground relative aspect-[4/5] overflow-hidden">
      <span
        aria-hidden="true"
        className="absolute -right-3 -bottom-9 text-[6.5rem] leading-none font-black tracking-[-0.06em] opacity-15 select-none"
      >
        {mark}
      </span>
      <span className="absolute inset-0 flex items-center justify-center">
        <span
          aria-hidden="true"
          className="border-border bg-background/90 text-foreground flex size-11 items-center justify-center rounded-full border"
        >
          <Play className="size-4 translate-x-px fill-current" />
        </span>
      </span>
    </div>
  );
}

function SlotBody({ reel, linked }: { reel: Reel; linked: boolean }) {
  return (
    <>
      <SlotPoster mark={reel.mark} />

      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="text-[0.9375rem] leading-snug font-bold text-pretty wrap-anywhere">
          {reel.title}
        </p>
        <p className="text-muted-foreground text-[0.75rem] leading-snug">
          {reel.topic}
        </p>
        <p
          className={cn(
            "mt-auto flex items-center gap-1 pt-3 text-[0.8125rem] font-medium",
            linked ? "text-primary" : "text-muted-foreground",
          )}
        >
          {linked ? "Ver en Instagram" : "Próximamente"}
          {linked ? (
            <ArrowUpRight aria-hidden="true" className="size-3.5" />
          ) : null}
        </p>
      </div>
    </>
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

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    element.scrollBy({
      left: direction * element.clientWidth * PAGE_FRACTION,
      behavior: reduced ? "auto" : "smooth",
    });
  }

  return (
    <section
      id="reels"
      aria-labelledby="reels-title"
      className="bg-background pt-12 pb-14 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-20"
    >
      <Container>
        <SectionIntro
          layout="split"
          id="reels-title"
          title="Testimonios de clientes en Reels"
          description="Los videos completos viven en nuestro perfil de Instagram: acá reservamos los espacios."
          action={
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="rounded-lg"
                aria-label="Testimonios anteriores"
                disabled={atStart}
                onClick={() => page(-1)}
              >
                <ChevronLeft aria-hidden />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="rounded-lg"
                aria-label="Ver más testimonios"
                disabled={atEnd}
                onClick={() => page(1)}
              >
                <ChevronRight aria-hidden />
              </Button>
            </div>
          }
        />

        <ul
          ref={track}
          onScroll={measure}
          aria-label="Testimonios en video"
          className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] sm:mt-10 [&::-webkit-scrollbar]:hidden"
        >
          {REELS.map((reel) => (
            <li
              key={reel.id}
              className="w-[70%] shrink-0 snap-start sm:w-[42%] lg:w-[30%]"
            >
              {instagramUrl ? (
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(CARD, LINKED_CARD)}
                >
                  <SlotBody reel={reel} linked />
                </a>
              ) : (
                <div className={CARD}>
                  <SlotBody reel={reel} linked={false} />
                </div>
              )}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
