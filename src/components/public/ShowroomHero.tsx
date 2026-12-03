"use client";

import Link from "next/link";
import { useState } from "react";

import { CarImage } from "@/components/cars/car-image";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { sitePath } from "@/site/paths";

import { SectionIntro } from "./ui/SectionIntro";

/**
 * The hero: the photograph of a featured unit, and the invitation.
 *
 * It is the arrival page's first block (T2), so its job is to send the visitor
 * into the catalogue, not to describe the lot. Four decisions worth keeping:
 *
 * 1. **The invitation is the `h1`, and it is the page's only one (S9).** The
 *    intro block is the shared `SectionIntro`, which is also what keeps the
 *    eyebrow/title/description/action shape from being written twice.
 * 2. **The photograph is a real unit, and the dots are the featured ones.** The
 *    dots swap the photograph and its caption between the three `0 km` units the
 *    page selected, so the hero and the arrivals below it name the same inventory
 *    (S7) instead of two that could disagree.
 * 3. **The count is read, not written.** The sentence names the stock the page
 *    queried, and with no stock it says so instead of printing a claim about cars
 *    the row does not hold. The hero itself stays on the page — an arrival page
 *    without its heading and its way into the catalogue would be a blank one.
 * 4. **The copy sits beside the photo, never on top of it.** A scrim over a
 *    photograph needs a gradient (the public house style has none) and the plate
 *    used to eat three quarters of a phone's width. Beside it, both the type and
 *    the photo keep their full width at 320 px (S10).
 *
 * The dots are 40 px targets (S10 asks for at least 36) and are real buttons:
 * reachable with the keyboard, `aria-pressed` announced, and the first one is
 * already pressed in the server-rendered HTML.
 *
 *   The way into the catalogue is a `link` that wears `buttonVariants`, not a
 *   `Button render={<Link/>}`: Base UI's non-native button stamps `role="button"`
 *   on the anchor, which tells a screen reader "this acts on the page" when it
 *   navigates to one.
 */

/** Everything the hero needs from a car, and nothing that needs the database. */
export interface ShowroomHeroCar {
  id: string;
  title: string;
  /** The `images[0]` key `CarImage` resolves; absent on a unit without photos. */
  imageKey: string | null;
}

interface ShowroomHeroProps {
  cars: ShowroomHeroCar[];
  /** The public stock count, for the invitation's sentence. */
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
      className="border-border bg-card border-b"
    >
      <div className="mx-auto grid w-full max-w-[1320px] lg:grid-cols-2">
        <div className="bg-muted relative aspect-4/3 overflow-hidden lg:aspect-auto lg:min-h-[420px]">
          <CarImage
            imageKey={current?.imageKey ?? null}
            alt={current?.title ?? ""}
            variant="detail"
            priority
            skipSkeleton
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="absolute inset-0 size-full"
          />

          {current ? (
            // The photograph's `alt` already names the unit: the plate is the
            // visual caption, so it is hidden from assistive technology instead
            // of saying the same name twice.
            <p
              aria-hidden="true"
              className="bg-background/90 absolute bottom-3 left-3 max-w-[calc(100%-5rem)] truncate px-2.5 py-1.5 text-xs leading-tight"
            >
              {current.title}
            </p>
          ) : null}

          {cars.length > 1 ? (
            <div
              role="group"
              aria-label="Los 0 km destacados"
              className="absolute right-1 bottom-1 flex"
            >
              {cars.map((car, index) => (
                <button
                  key={car.id}
                  type="button"
                  aria-pressed={index === active}
                  aria-label={car.title}
                  onClick={() => setActive(index)}
                  className="grid size-10 cursor-pointer place-items-center"
                >
                  <span
                    className={cn(
                      "block size-2.5 rounded-full transition-colors",
                      index === active ? "bg-foreground" : "bg-foreground/50",
                    )}
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex flex-col justify-center px-4 py-8 sm:px-7 lg:py-12">
          <SectionIntro
            id="hero-title"
            titleAs="h1"
            eyebrow="0 km y usados"
            title="Encontrá tu próximo auto"
            description={description}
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
      </div>
    </section>
  );
}
