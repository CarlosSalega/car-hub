import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { SiteDefinition } from "@/site/contract";
import { sitePath } from "@/site/paths";

import { Container } from "./ui/Container";

interface ShowroomHeroProps {
  site: SiteDefinition;
  totalCars: number;
}

export function ShowroomHero({ site, totalCars }: ShowroomHeroProps) {
  const { address, hoursDisplay } = site.identity;

  return (
    <section aria-labelledby="hero-title" className="bg-paper">
      <Container className="min-h-[calc(100svh-7.5rem)] pt-12 pb-8 sm:pt-16 sm:pb-10">
        <div className="grid grid-cols-12 gap-y-0">
          <h1
            id="hero-title"
            className="text-display col-span-12 text-balance lg:col-span-8"
          >
            El precio final, a la vista.
          </h1>

          <p className="text-lead col-span-12 mt-8 text-pretty lg:col-span-6 lg:col-start-1 lg:mt-12">
            Un salón en {address.locality}: cada unidad publicada con su precio
            y su forma de pago. La permuta, la financiación y los papeles los
            resolvemos nosotros.
          </p>

          <Link
            href={sitePath("/catalogo")}
            className={cn(
              buttonVariants({ size: "lg" }),
              "col-span-12 mt-10 w-fit lg:col-start-1 lg:mt-12",
            )}
          >
            Ver el stock
          </Link>

          <div
            data-slot="hero-imprint"
            className="text-fine col-span-12 mt-12 flex flex-wrap items-start gap-x-12 gap-y-2 lg:col-span-3 lg:col-start-10 lg:row-start-1 lg:mt-2 lg:flex-col lg:gap-x-0 lg:gap-y-3"
          >
            {address.display ? <p>{address.display}</p> : null}

            {hoursDisplay.length > 0 ? (
              <div>
                {hoursDisplay.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            ) : null}

            <p>
              {totalCars === 1
                ? "1 unidad publicada"
                : `${totalCars} unidades publicadas`}
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
