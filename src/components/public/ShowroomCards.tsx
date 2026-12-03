import Link from "next/link";

import { CarImage } from "@/components/cars/car-image";
import {
  PAYMENT_METHOD_OPTIONS,
  fuelLabels,
  transmissionLabels,
} from "@/lib/constants";
import { formatKm, formatPrice } from "@/lib/utils";
import { sitePath } from "@/site/paths";

/** The row of three offer cards, each the same seven parts so the figures compare. */

export interface ShowroomOfferCar {
  id: string;
  slug: string;
  title: string;
  kilometers: number;
  fuelType: string;
  transmission: string;
  price: number;
  currency: string;
  images: string[];
  paymentMethods: string[];
}

interface ShowroomCardsProps {
  cars: ShowroomOfferCar[];
}

/** `["a"]` → "a"; `["a","b"]` → "a y b"; `["a","b","c"]` → "a, b y c". */
function inSpanish(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} y ${items[items.length - 1]}`;
}

/** Downcases the first letter, but never an acronym (`bNA+` is not Spanish). */
function midSentence(label: string): string {
  return /^[A-Z]{2,}/.test(label)
    ? label
    : label.charAt(0).toLowerCase() + label.slice(1);
}

export function ShowroomCards({ cars }: ShowroomCardsProps) {
  if (cars.length === 0) return null;

  return (
    <section
      id="ofertas"
      aria-label="Ofertas de 0 km"
      // The label names the region for a screen reader: the page prints no title here.
      className="pt-5"
    >
      <ul className="grid gap-5 sm:grid-cols-3">
        {cars.map((car) => {
          const distance =
            car.kilometers === 0 ? "0 km" : `${formatKm(car.kilometers)} km`;
          const label = [
            distance,
            fuelLabels[car.fuelType] ?? car.fuelType,
            transmissionLabels[car.transmission] ?? car.transmission,
          ].join(" · ");

          // A method with no label contributes nothing, rather than its raw enum value.
          const methods = (car.paymentMethods ?? []).flatMap((method) => {
            const label = PAYMENT_METHOD_OPTIONS.find(
              (option) => option.value === method,
            )?.label;

            return label ? [midSentence(label)] : [];
          });

          return (
            <li key={car.id} className="bg-card flex flex-col">
              {/* `skipSkeleton` keeps the photo painted without JavaScript. */}
              <CarImage
                imageKey={car.images[0] ?? null}
                alt={car.title}
                sizes="(max-width: 640px) 100vw, 33vw"
                skipSkeleton
                className="aspect-3/2"
              />

              <div className="flex flex-1 flex-col gap-1.5 p-3.5 sm:p-4">
                <h3 className="text-base leading-tight font-bold">
                  {car.title}
                </h3>
                <p className="text-muted-foreground text-xs leading-snug">
                  {label}
                </p>
                <p className="font-mono text-2xl leading-tight font-bold tracking-[-0.02em] tabular-nums">
                  {formatPrice(Number(car.price), car.currency)}
                </p>
                {methods.length > 0 ? (
                  <p className="text-muted-foreground text-xs leading-snug">
                    {`Aceptamos ${inSpanish(methods)}.`}
                  </p>
                ) : null}

                <Link
                  href={sitePath(`/autos/${car.slug}`)}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 mt-auto block px-3.5 py-3 text-center text-xs font-bold transition-colors"
                >
                  Ver la unidad
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
