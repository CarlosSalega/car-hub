import Link from "next/link";

import { CarImage } from "@/components/cars/car-image";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { carTypeLabels } from "@/lib/constants/constants";
import { formatKm, formatPrice } from "@/lib/utils";
import { sitePath } from "@/site/paths";

import { Container } from "./ui/Container";
import { SectionIntro } from "./ui/SectionIntro";

/**
 * The latest arrivals: the second block of the landing (T2, S7).
 *
 * **One idea: the ledger.** This block is the evidence under the hero's
 * proposition, so it is composed as a stock list and not as a second hero: a
 * heading one clear step below the page's, one sentence saying how many units
 * there are, one quiet action, and then the units themselves as ruled rows with
 * the price as the right-aligned numeral. Nothing here competes with the hero —
 * the heading is smaller, the action is outlined rather than filled, and the
 * photography is a 128 px thumbnail rather than a plate.
 *
 * A card grid would ask the eye to compare four things at once; a row puts the
 * model on the left and the price on the right, which is how a person reads a
 * stock list. It also survives a photo that fails: the row is still a row.
 *
 * Five decisions worth keeping:
 *
 * 1. **One catalogue source.** The rows are the `AVAILABLE` units the page
 *    already read for `/catalogo`, newest first — not a second listing this
 *    section queries on its own. The one action leaves for the filtered
 *    catalogue, so the two cannot drift (S7).
 * 2. **The whole row is the link.** The price is text, not a button: there is one
 *    action on this screen — open the unit — and duplicating it per row adds tab
 *    stops without adding choice. The row's affordance is the title's underline
 *    on hover and on focus, not a caption repeated six times under six prices.
 * 3. **No middle dots and no tracked capitals.** The row used to print
 *    `2025 · 0 km` and a `VER LA UNIDAD` caption in letterspaced uppercase. Those
 *    are the two habits both design skills single out (a middle-dot-joined meta
 *    string, and a label in tracked capitals), so year and kilometres are two
 *    facts with space between them, and the caption is gone.
 * 4. **The numerals are tabular and the price is the only mono.** Fira Code earns
 *    its place here as measurement — a column of prices that lines up — and
 *    nowhere else in the row.
 * 5. **The count is read.** The sentence names how many units the catalogue holds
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

/** One row of the ledger: thumbnail, the unit's own facts, the price. */
function ArrivalRow({ car }: { car: Arrival }) {
  const kilometres =
    car.kilometers === 0 ? "0 km" : `${formatKm(car.kilometers)} km`;

  return (
    <li className="border-border border-b">
      <Link
        href={sitePath(`/autos/${car.slug}`)}
        // 92px of thumbnail and one text column at 320 px; the price gets its
        // own right-aligned column from `sm` up, which is what makes six prices
        // read as a column instead of six full stops.
        className="group hover:bg-accent/40 focus-visible:bg-accent/40 grid grid-cols-[92px_minmax(0,1fr)] items-center gap-x-4 gap-y-2 py-4 transition-colors sm:grid-cols-[128px_minmax(0,1fr)_auto] sm:gap-x-6 sm:py-5"
      >
        <span className="bg-muted block aspect-4/3 overflow-hidden">
          <CarImage
            imageKey={car.images[0] ?? null}
            alt=""
            variant="thumbnail"
            sizes="128px"
            skipSkeleton
            className="size-full"
          />
        </span>

        <span className="min-w-0 self-center">
          <span className="block truncate text-base font-semibold underline-offset-4 group-hover:underline group-focus-visible:underline sm:text-lg">
            {car.title}
            {car.version ? ` ${car.version}` : ""}
          </span>

          <span className="text-muted-foreground mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px]">
            <span className="whitespace-nowrap tabular-nums">{car.year}</span>
            <span className="whitespace-nowrap tabular-nums">{kilometres}</span>
            <Badge variant="secondary">
              {carTypeLabels[car.type] ?? car.type}
            </Badge>
          </span>
        </span>

        <span className="col-start-2 self-end sm:col-start-3 sm:self-center sm:text-right">
          <span className="block font-mono text-sm font-medium whitespace-nowrap tabular-nums sm:text-base">
            {formatPrice(Number(car.price), car.currency)}
          </span>
        </span>
      </Link>
    </li>
  );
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
      //
      // The padding is deliberately not the hero's: the section starts closer to
      // the block above it than the hero does, and ends further from it, so the
      // page leaves through the list.
      className="bg-background pt-12 pb-14 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-24"
    >
      <Container>
        <SectionIntro
          layout="split"
          id="ingresos-title"
          title="Recién llegados al salón"
          description={description}
          action={
            <Link
              href={sitePath("/catalogo")}
              className={buttonVariants({ variant: "outline" })}
            >
              Ver el catálogo
            </Link>
          }
        />

        <ul className="border-border mt-8 border-t sm:mt-10">
          {cars.map((car) => (
            <ArrivalRow key={car.id} car={car} />
          ))}
        </ul>
      </Container>
    </section>
  );
}
