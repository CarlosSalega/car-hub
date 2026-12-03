import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { CarImage } from "@/components/cars/car-image";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { carTypeLabels } from "@/lib/constants/constants";
import { formatKm, formatPrice } from "@/lib/utils";
import { sitePath } from "@/site/paths";

import { SectionIntro } from "./ui/SectionIntro";

/**
 * The latest arrivals: the second block of the landing (T2, S7).
 *
 * A card grid asks the eye to compare four things at once; a row puts the model
 * on the left and the price on the right, which is how a person reads a stock
 * list. It also survives a photo that fails: the row is still a row.
 *
 * Four decisions worth keeping:
 *
 * 1. **One catalogue source.** The rows are the `AVAILABLE` units the page
 *    already read for `/catalogo`, newest first — not a second listing this
 *    section queries on its own. The one action leaves for the filtered
 *    catalogue, so the two cannot drift (S7).
 * 2. **The whole row is the link.** The price is text, not a button: there is one
 *    action on this screen — open the unit — and duplicating it per row adds tab
 *    stops without adding choice.
 * 3. **The intro is the shared `SectionIntro`,** the same eyebrow/title/
 *    description/action block the hero uses, so the remaining sections of the
 *    spec have one shape to reach for instead of a third copy.
 * 4. **The count is read.** The sentence names how many units the catalogue holds
 *    beyond these six, and when there are none it says these are all of them.
 *
 * The way into the catalogue is a `link` that wears `buttonVariants`, not a
 * `Button render={<Link/>}`: Base UI's non-native button stamps `role="button"` on
 * the anchor, and this one navigates.
 */

type Arrival = {
  id: string;
  title: string;
  version: string | null;
  slug: string;
  year: number;
  kilometers: number;
  price: number | string;
  currency: string;
  type: string;
  images: string[];
};

interface LatestArrivalsProps {
  cars: Arrival[];
  /** The public stock count, for the sentence under the title. */
  totalCars: number;
}

export function LatestArrivals({ cars, totalCars }: LatestArrivalsProps) {
  if (cars.length === 0) return null;

  const remaining = Math.max(totalCars - cars.length, 0);
  const description =
    remaining === 0
      ? "Estas son todas las unidades publicadas."
      : `Estas son las ${cars.length} más recientes. Quedan ${remaining} unidades más en el catálogo.`;

  return (
    <section
      id="ingresos"
      aria-labelledby="ingresos-title"
      // No `scroll-mt`: the landing's header is static, so an anchor jump has no
      // fixed bar to clear — the 88px the old value reserved was for one that
      // is no longer on this page.
      className="bg-background py-12 sm:py-16"
    >
      <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-7">
        <SectionIntro
          id="ingresos-title"
          eyebrow="Últimos ingresos"
          title="Recién llegados al salón"
          description={description}
          action={
            <Link
              href={sitePath("/catalogo")}
              className={buttonVariants({ variant: "outline" })}
            >
              Ver el catálogo
              <ArrowRight aria-hidden="true" data-icon="inline-end" />
            </Link>
          }
          className="mb-8"
        />

        <ul className="border-border border-t">
          {cars.map((car) => (
            <li key={car.id} className="border-border border-b">
              <Link
                href={sitePath(`/autos/${car.slug}`)}
                className="hover:bg-accent/40 grid grid-cols-[92px_minmax(0,1fr)] items-center gap-x-4 gap-y-2 py-4 transition-colors sm:grid-cols-[112px_minmax(0,1fr)_auto] sm:gap-6"
              >
                <span className="border-border bg-muted block border p-1.5">
                  <CarImage
                    imageKey={car.images[0] ?? null}
                    alt=""
                    variant="thumbnail"
                    sizes="112px"
                    skipSkeleton
                    className="aspect-4/3 h-auto w-full"
                  />
                </span>

                <span className="min-w-0">
                  <span className="block truncate text-lg font-bold tracking-[-0.01em] sm:text-xl">
                    {car.title}
                    {car.version ? ` ${car.version}` : ""}
                  </span>
                  <span className="text-muted-foreground mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] tracking-[0.08em]">
                    <span className="whitespace-nowrap">
                      {car.year} ·{" "}
                      {car.kilometers === 0
                        ? "0 km"
                        : `${formatKm(car.kilometers)} km`}
                    </span>
                    <Badge variant="secondary">
                      {carTypeLabels[car.type] ?? car.type}
                    </Badge>
                  </span>
                </span>

                <span className="col-start-2 text-left sm:col-start-3 sm:text-right">
                  <span className="block font-mono text-base font-medium whitespace-nowrap">
                    {formatPrice(Number(car.price), car.currency)}
                  </span>
                  <span className="text-muted-foreground font-mono text-[10px] tracking-[0.14em] uppercase">
                    Ver la unidad
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
