import Link from "next/link";

import { withParam } from "@/lib/catalog/filter-url";
import { sitePath } from "@/site/paths";

import { FLOW_PART } from "./flow";
import { ZeroKmFigure } from "./ZeroKmFigure";
import { Container } from "./ui/Container";

const ZERO_KM_HREF = sitePath(withParam(new URLSearchParams(), "maxKm", "0"));

interface ZeroKmBandProps {
  count: number;
}

export function ZeroKmBand({ count }: ZeroKmBandProps) {
  return (
    <section
      id="cero-km"
      aria-labelledby="cero-km-title"
      data-flow=""
      className="bg-paper pt-16 pb-16 sm:pt-20 sm:pb-20 lg:pt-24 lg:pb-28"
    >
      <Container>
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-16">
          <div className="min-w-0 lg:col-span-7">
            <h2
              id="cero-km-title"
              data-flow-part=""
              className={`text-heading max-w-[18ch] text-balance wrap-anywhere ${FLOW_PART}`}
            >
              ¿Buscás 0 km?
            </h2>

            <p
              data-flow-part=""
              className={`text-lead text-muted-foreground mt-5 max-w-[46ch] text-pretty ${FLOW_PART}`}
            >
              Los 0 km del catálogo, con precio y forma de pago a la vista.
            </p>

            <ZeroKmFigure count={count} />
          </div>

          <div
            data-flow-part=""
            className={`lg:col-span-4 lg:col-start-9 lg:justify-self-end ${FLOW_PART}`}
          >
            <Link
              href={ZERO_KM_HREF}
              className="text-lead inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:no-underline"
            >
              Ver los 0 km
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
