import Link from "next/link";

import { CarImage } from "@/components/cars/car-image";
import { fuelLabels } from "@/lib/constants";
import { formatKm, formatPrice, safeJsonParse } from "@/lib/utils";
import { sitePath } from "@/site/paths";
import type { Car } from "@generated/prisma/client";

export type ArrivalCar = Pick<
  Car,
  | "id"
  | "title"
  | "slug"
  | "year"
  | "kilometers"
  | "fuelType"
  | "price"
  | "currency"
  | "images"
>;

export function ArrivalCard({ car }: { car: ArrivalCar }) {
  const images: string[] = Array.isArray(car.images)
    ? car.images
    : safeJsonParse<string[]>((car.images as unknown as string) ?? "", []);

  const imageKey = images[0] ?? undefined;
  const meta = `${car.year}, ${fuelLabels[car.fuelType] ?? car.fuelType}, ${formatKm(car.kilometers)} km`;

  return (
    <Link href={sitePath(`/autos/${car.slug}`)} className="group block h-full">
      <article className="bg-plate border-ink shadow-card group-hover:shadow-card-hover flex h-full flex-col border-2 transition-shadow duration-150 ease-out motion-reduce:transition-none">
        <div
          data-slot="arrival-photo"
          className="border-ink bg-paper-2 relative aspect-4/3 overflow-hidden border-b-2"
        >
          <CarImage
            imageKey={imageKey}
            alt={car.title}
            className="absolute inset-0 h-full w-full"
          />
        </div>

        <div className="flex flex-1 flex-col gap-1.5 p-4 sm:p-5">
          <h3 className="font-body text-[1.0625rem] leading-snug font-medium">
            {car.title}
          </h3>
          <p className="text-stone text-sm leading-relaxed">{meta}</p>
          <p className="font-display mt-auto pt-3 text-[1.375rem] leading-none font-bold tracking-[-0.04em]">
            {formatPrice(car.price, car.currency)}
            <span className="font-body text-stone ml-2 align-middle text-xs font-medium tracking-normal">
              {car.currency}
            </span>
          </p>
        </div>
      </article>
    </Link>
  );
}
