import type { Car } from "@generated/prisma/client";
import Link from "next/link";

import { CarImage } from "@/components/cars";
import { fuelLabels } from "@/lib/constants";
import { formatKm, formatPrice, safeJsonParse } from "@/lib/utils";
import { sitePath } from "@/site/paths";

import { FLOW_PART } from "./flow";
import { ParallaxPlate } from "./ParallaxPlate";
import { StockGap, type StockGapUnit } from "./StockGap";
import { StockFigures } from "./StockFigures";
import { Container } from "./ui/Container";

type Arrival = Pick<
  Car,
  | "id"
  | "slug"
  | "title"
  | "year"
  | "kilometers"
  | "fuelType"
  | "price"
  | "currency"
  | "images"
>;

interface LatestArrivalsProps {
  cars: Arrival[];
  units: StockGapUnit[];
  count: number;
  lowestPrice: number | null;
  currency: string | null;
}

function firstImage(car: Arrival): string | undefined {
  const images: string[] = Array.isArray(car.images)
    ? car.images
    : safeJsonParse<string[]>((car.images as unknown as string) ?? "", []);

  return images[0];
}

export function LatestArrivals({
  cars,
  units,
  count,
  lowestPrice,
  currency,
}: LatestArrivalsProps) {
  return (
    <section
      id="ingresos"
      aria-labelledby="ingresos-title"
      data-flow=""
      className="bg-paper pt-16 sm:pt-20 lg:pt-24"
    >
      <Container className="pb-16 sm:pb-20 lg:pb-28">
        <h2
          id="ingresos-title"
          data-flow-part=""
          className={`text-heading max-w-[22ch] text-balance wrap-anywhere ${FLOW_PART}`}
        >
          Recién llegados al salón
        </h2>

        <StockFigures
          count={count}
          lowestPrice={lowestPrice}
          currency={currency}
        />

        {cars.length > 0 ? (
          <ul
            data-slot="arrivals-list"
            aria-label="Los últimos ingresos"
            className="mt-14 flex flex-col gap-16 sm:mt-20 sm:gap-24"
          >
            {cars.map((car) => (
              <li
                key={car.id}
                data-slot="arrival"
                data-flow-part=""
                className={`grid grid-cols-12 items-end gap-x-6 gap-y-5 sm:gap-x-8 ${FLOW_PART}`}
              >
                <ParallaxPlate className="col-span-12 aspect-4/3 sm:col-span-7">
                  <CarImage
                    imageKey={firstImage(car)}
                    alt={car.title}
                    priority
                    skipSkeleton
                    className="h-full w-full"
                  />
                </ParallaxPlate>

                <div
                  data-slot="arrival-text"
                  className="col-span-12 flex min-w-0 flex-col gap-2 sm:col-span-4 sm:col-start-9 sm:pb-2"
                >
                  <h3 className="text-lead min-w-0 font-semibold">
                    <Link
                      href={sitePath(`/autos/${car.slug}`)}
                      className="inline-flex min-h-9 items-center wrap-anywhere"
                    >
                      {car.title}
                    </Link>
                  </h3>

                  <p
                    data-slot="arrival-price"
                    className="text-heading mt-2 wrap-anywhere"
                  >
                    {formatPrice(car.price, car.currency)}
                  </p>

                  <p className="text-body text-muted-foreground">
                    {car.year}, {formatKm(car.kilometers)} km,{" "}
                    {fuelLabels[car.fuelType] ?? car.fuelType}.
                  </p>
                </div>
              </li>
            ))}
          </ul>
        ) : null}

        <div
          data-slot="arrivals-action"
          data-flow-part=""
          className={`mt-12 sm:mt-16 ${FLOW_PART}`}
        >
          <Link
            href={sitePath("/catalogo")}
            className="text-lead inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:no-underline"
          >
            Ver todo el stock
          </Link>
        </div>
      </Container>

      <StockGap units={units} />
    </section>
  );
}
