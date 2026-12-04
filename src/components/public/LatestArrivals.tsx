"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { sitePath } from "@/site/paths";

import { ArrivalCard, type ArrivalCar } from "./ArrivalCard";
import { Container } from "./ui/Container";
import { SectionIntro } from "./ui/SectionIntro";

interface LatestArrivalsProps {
  cars: ArrivalCar[];
  totalCars: number;
}

const PAGE_FRACTION = 0.9;

export function LatestArrivals({ cars, totalCars }: LatestArrivalsProps) {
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

  const remaining = Math.max(totalCars - cars.length, 0);
  const stock =
    remaining === 0
      ? "Estas son todas las unidades publicadas."
      : `Estas son las ${cars.length} más recientes. En el catálogo está el stock completo, con filtros por marca, año y precio.`;

  return (
    <section
      id="ingresos"
      aria-labelledby="ingresos-title"
      className="bg-paper text-ink pt-12 pb-14 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-24"
    >
      <Container>
        <SectionIntro
          layout="split"
          id="ingresos-title"
          title="Recién llegados al salón"
          action={
            ready ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Ingresos anteriores"
                  disabled={atStart}
                  onClick={() => page(-1)}
                  className="border-ink bg-plate text-ink hover:bg-ink hover:text-paper inline-flex h-11 w-11 items-center justify-center border-2 transition-colors duration-150 ease-out disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none"
                >
                  <ChevronLeft aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label="Ver más ingresos"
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
          id="ingresos-track"
          onScroll={measure}
          aria-label="Últimos ingresos"
          className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] sm:mt-10 [&::-webkit-scrollbar]:hidden"
        >
          {cars.map((car) => (
            <li
              key={car.id}
              className="w-[78%] shrink-0 snap-start sm:w-[46%] lg:w-[30%]"
            >
              <ArrivalCard car={car} />
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-col gap-4 sm:mt-10 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
          <p className="text-stone max-w-[52ch] text-[0.9375rem] leading-[1.65] text-pretty">
            {stock}
          </p>
          <Link
            href={sitePath("/catalogo")}
            className="bg-ink text-paper hover:bg-ink-2 inline-flex h-12 shrink-0 items-center px-6 text-sm font-medium tracking-normal transition-colors duration-150 ease-out motion-reduce:transition-none"
          >
            Ver todo el stock
          </Link>
        </div>
      </Container>
    </section>
  );
}
