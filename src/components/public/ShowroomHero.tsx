"use client";

import Link from "next/link";
import { useState } from "react";

import { CarImage } from "@/components/cars/car-image";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { sitePath } from "@/site/paths";

import { Container } from "./ui/Container";
import { SectionIntro } from "./ui/SectionIntro";

/** The hero: the invitation, and the featured unit that answers it. */

export interface ShowroomHeroCar {
  id: string;
  title: string;
  imageKey: string | null;
}

interface ShowroomHeroProps {
  cars: ShowroomHeroCar[];
  totalCars: number;
}

export function ShowroomHero({ cars, totalCars }: ShowroomHeroProps) {
  const [active, setActive] = useState(0);
  const current = cars[active] ?? cars[0];

  const description =
    totalCars === 0
      ? "Estamos cargando el stock. Escribinos y te avisamos cuando entre el próximo auto."
      : `${totalCars} ${
          totalCars === 1 ? "unidad publicada" : "unidades publicadas"
        }: precio final y forma de pago a la vista.`;

  return (
    <section
      aria-labelledby="hero-title"
      className="bg-card border-border border-b"
    >
      <Container>
        <div className="grid gap-[32px] pt-8 pb-10 sm:gap-[40px] sm:pt-12 sm:pb-14 lg:grid-cols-12 lg:items-center lg:gap-[64px] lg:pt-16 lg:pb-20">
          {/* `min-w-0` keeps both tracks inside the viewport when the reader's
              text is scaled: a grid item's minimum is its min-content size. */}
          <div className="min-w-0 lg:col-span-5">
            <SectionIntro
              id="hero-title"
              titleAs="h1"
              title="Encontrá tu próximo auto"
              description={description}
              // A link wearing `buttonVariants`, never `Button render={<Link/>}`: Base
              // UI's non-native button stamps `role="button"` on a navigating anchor.
              action={
                <Link
                  href={sitePath("/catalogo")}
                  className={buttonVariants({ size: "lg" })}
                >
                  Ver los autos
                </Link>
              }
            />
          </div>

          <figure className="min-w-0 lg:col-span-7">
            <div className="bg-muted relative aspect-4/3 overflow-hidden rounded-xl sm:aspect-16/10">
              <CarImage
                imageKey={current?.imageKey ?? null}
                alt={current?.title ?? ""}
                variant="detail"
                priority
                skipSkeleton
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="absolute inset-0 size-full"
              />
            </div>

            {current ? (
              // `aria-hidden` because the photograph's `alt` already names the unit.
              <figcaption className="mt-2 flex items-center justify-between gap-4">
                <p aria-hidden="true" className="min-w-0 truncate text-sm">
                  {current.title}
                </p>

                {cars.length > 1 ? (
                  <div
                    role="group"
                    aria-label="Los 0 km destacados"
                    className="-my-2 -mr-2.5 flex shrink-0 items-center"
                  >
                    {cars.map((car, index) => (
                      <button
                        key={car.id}
                        type="button"
                        aria-pressed={index === active}
                        aria-label={car.title}
                        onClick={() => setActive(index)}
                        className="focus-visible:ring-ring grid size-10 cursor-pointer place-items-center rounded-md outline-none focus-visible:ring-2"
                      >
                        <span
                          className={cn(
                            "block h-0.5 w-5 rounded-full transition-colors",
                            index === active ? "bg-foreground" : "bg-border",
                          )}
                        />
                      </button>
                    ))}
                  </div>
                ) : null}
              </figcaption>
            ) : null}
          </figure>
        </div>
      </Container>
    </section>
  );
}
