import Link from "next/link";

import { CarImage } from "@/components/cars/car-image";
import { sitePath } from "@/site/paths";

/** The six-vehicle column: an index of the units the page hands down. */

/** What the column reads from a published car. */
export interface ShowroomStockCar {
  id: string;
  slug: string;
  title: string;
  images: string[];
}

interface ShowroomStockProps {
  cars: ShowroomStockCar[];
}

export function ShowroomStock({ cars }: ShowroomStockProps) {
  if (cars.length === 0) return null;

  return (
    <aside id="playon" aria-label="Los seis autos del playón">
      <ul className="grid">
        {cars.map((car) => (
          <li key={car.id} className="border-border border-t first:border-t-0">
            <Link href={sitePath(`/autos/${car.slug}`)}>
              <figure className="py-2">
                <CarImage
                  imageKey={car.images[0] ?? null}
                  alt={car.title}
                  variant="thumbnail"
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  skipSkeleton
                  className="aspect-video"
                />
                <figcaption className="pt-1.5 text-center text-sm leading-tight font-bold">
                  {car.title}
                </figcaption>
              </figure>
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}
