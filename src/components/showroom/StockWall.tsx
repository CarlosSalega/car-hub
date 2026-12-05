import Link from "next/link";

import { CarImage } from "@/components/cars/car-image";
import { formatKm, formatPrice } from "@/lib/utils";
import { sitePath } from "@/site/paths";

export interface WallCar {
  id: string;
  slug: string;
  title: string;
  year: number;
  kilometers: number;
  price: number;
  currency: string;
  imageKey: string | null;
}

interface StockWallProps {
  cars: WallCar[];
  totalCars: number;
  zeroKmCars: number;
  usedCars: number;
  addressLine: string;
  phoneDisplay: string;
  phoneHref: string;
}

export function StockWall({
  cars,
  totalCars,
  zeroKmCars,
  usedCars,
  addressLine,
  phoneDisplay,
  phoneHref,
}: StockWallProps) {
  return (
    <section aria-labelledby="stock-title" className="sr-wall">
      <h2 id="stock-title" className="sr-wall__heading" data-reveal>
        <span>El stock del salón</span>
      </h2>
      <div className="sr-filters" data-reveal>
        <Link href={sitePath("/catalogo")}>
          Todos ({totalCars}) · Usados ({usedCars})
        </Link>
        <Link href={`${sitePath("/catalogo")}?maxKm=0`}>
          0 km ({zeroKmCars})
        </Link>
      </div>
      {cars.length === 0 ? (
        <p className="sr-wall__empty">
          Sin unidades publicadas por ahora. Escribinos y te avisamos.
        </p>
      ) : (
        <ul className="sr-band">
          {cars.map((car) => {
            const price = formatPrice(car.price, car.currency).replace(
              /\u00a0/g,
              " ",
            );
            const kmLabel =
              car.kilometers === 0
                ? "0 km"
                : `${formatKm(car.kilometers)} km · Usado`;

            return (
              <li key={car.id} className="sr-panel" data-reveal>
                <Link
                  href={sitePath(`/autos/${car.slug}`)}
                  aria-label={`${car.title}: ${formatPrice(car.price, car.currency)}`}
                >
                  <CarImage
                    imageKey={car.imageKey}
                    alt={car.title}
                    variant="card"
                    skipSkeleton
                    className="sr-panel__img"
                  />
                  <span className="sr-tag">
                    <span className="sr-tag__price">{price}</span>
                    <span className="sr-tag__meta">
                      {car.year} · {kmLabel}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      <p className="sr-wall__caption" data-reveal>
        {totalCars}{" "}
        {totalCars === 1 ? "unidad publicada" : "unidades publicadas"}: precio
        final y forma de pago a la vista.
      </p>
      <p className="sr-visit" data-reveal>
        {addressLine} · <a href={phoneHref}>{phoneDisplay}</a>
      </p>
    </section>
  );
}
