"use client";

import Link from "next/link";
import { useState } from "react";

import { CarImage } from "@/components/cars/car-image";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { sitePath } from "@/site/paths";

import { Container } from "./ui/Container";
import { SectionIntro } from "./ui/SectionIntro";

/**
 * The hero: the proposition, and the unit that answers it.
 *
 * It is the arrival page's first block (T2), so its job is to say what this
 * place is and hand the visitor to the catalogue — not to describe the lot and
 * not to browse it.
 *
 * **Which idea leads, and what went secondary.** The invitation leads: it is the
 * `h1`, the page's only display size, and the page's only filled action. The
 * photograph is the answer to that invitation — one real `0 km` unit, big, never
 * a gallery — and everything else on the block is subordinate to those two: the
 * count is a sentence in body size under the title, and the stepper is a caption
 * under the photograph. The block used to carry four devices as peers (an
 * eyebrow with a rule, a photo with a plate over it, a count, and a carousel), so
 * the eye had no entry point. Both are gone: the eyebrow because a kicker above
 * a heading is the signature of a generated page (and because the shared
 * `SectionIntro` no longer has one), the plate because a caption belongs under a
 * photograph rather than floating on top of it. What is left is type, one
 * picture, one action, and a quiet stepper.
 *
 * Four decisions worth keeping:
 *
 * 1. **The title is the page's only `h1` (S9).** The intro is the shared
 *    `SectionIntro`, which is what keeps the hero and the arrivals from writing
 *    the same five lines of type twice — and what makes the hero's level decide
 *    its scale.
 * 2. **The photograph is a real unit, and the stepper is the featured ones.** The
 *    stepper swaps the photograph and its caption between the three `0 km` units
 *    the page selected, so the hero and the arrivals below it name the same
 *    inventory (S7) instead of two that could disagree.
 * 3. **The count is read, not written.** The sentence names the stock the page
 *    queried, and with no stock it says so instead of printing a claim about cars
 *    the row does not hold. The hero itself stays on the page — an arrival page
 *    without its heading and its way into the catalogue would be a blank one.
 * 4. **The type comes first, the photograph second, in that order.** At 320 px
 *    the visitor reads what the page is before an image fills the screen, and
 *    from `lg` up the two sit side by side in a 5/7 split: a proposition column
 *    narrower than its evidence, which is what stops the block from reading as a
 *    symmetrical 50/50 template.
 *
 * The stepper's buttons are 40 px targets (S10 asks for at least 36) and are real
 * buttons: reachable with the keyboard, `aria-pressed` announced, `:focus-visible`
 * ringed, and the first one is already pressed in the server-rendered HTML.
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
      className="bg-card border-border border-b"
    >
      <Container>
        {/* The rhythm the hero owns: the block breathes more than any section
            below it, and it breathes more at the top than under the action, so
            the eye leaves through the content instead of the padding. */}
        <div className="grid gap-8 pt-8 pb-10 sm:gap-10 sm:pt-12 sm:pb-14 lg:grid-cols-12 lg:items-center lg:gap-16 lg:pt-16 lg:pb-20">
          <div className="lg:col-span-5">
            <SectionIntro
              id="hero-title"
              titleAs="h1"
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

          <figure className="lg:col-span-7">
            <div className="bg-muted relative aspect-4/3 overflow-hidden sm:aspect-16/10">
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
              // The caption is the photograph's legend, not an overlay: the name
              // on the left, the stepper on the right, one baseline. `aria-hidden`
              // because the photograph's `alt` already names the unit — the
              // legend is the visual caption, and saying it twice helps nobody.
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
                        {/* A rule, not a dot: the active unit is the one bar in
                            the foreground. Width never animates (Floor 10a) —
                            only the colour moves. */}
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
