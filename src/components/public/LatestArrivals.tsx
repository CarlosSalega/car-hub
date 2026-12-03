import Link from "next/link";

import { CarImage } from "@/components/cars/car-image";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { carTypeLabels } from "@/lib/constants/constants";
import { formatKm, formatPrice } from "@/lib/utils";
import { sitePath } from "@/site/paths";

import { Container } from "./ui/Container";
import { SectionIntro } from "./ui/SectionIntro";

/** The latest arrivals: the units the catalogue already reads, newest first (S7). */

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
  totalCars: number;
}

function ArrivalRow({ car }: { car: Arrival }) {
  const kilometres =
    car.kilometers === 0 ? "0 km" : `${formatKm(car.kilometers)} km`;

  return (
    <li className="border-border border-b">
      <Link
        href={sitePath(`/autos/${car.slug}`)}
        className="group hover:bg-accent/40 focus-visible:bg-accent/40 grid grid-cols-[92px_minmax(0,1fr)] items-center gap-x-4 gap-y-2 py-4 transition-colors sm:grid-cols-[128px_minmax(0,1fr)_auto] sm:gap-x-6 sm:py-5"
      >
        <span className="bg-muted block aspect-4/3 overflow-hidden rounded-lg">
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
