import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { withParam } from "@/lib/catalog/filter-url";
import { sitePath } from "@/site/paths";

import { Container } from "./ui/Container";

const ZERO_KM_HREF = sitePath(withParam(new URLSearchParams(), "maxKm", "0"));

export function ZeroKmBand() {
  return (
    <section
      id="cero-km"
      aria-labelledby="cero-km-title"
      className="bg-card text-card-foreground border-border border-b"
    >
      <Container>
        <div className="flex flex-col gap-5 py-9 sm:flex-row sm:items-center sm:justify-between sm:gap-10 sm:py-11">
          <div className="min-w-0">
            <h2
              id="cero-km-title"
              className="text-[clamp(1.25rem,1.1rem+0.6vw,1.5rem)] leading-[1.2] font-bold tracking-[-0.02em] text-balance"
            >
              ¿Buscás 0 km?
            </h2>
            <p className="text-muted-foreground mt-2 max-w-[46ch] text-[0.9375rem] leading-[1.65] text-pretty">
              Los 0 km del catálogo, con precio y forma de pago a la vista.
            </p>
          </div>

          <Link
            href={ZERO_KM_HREF}
            className={buttonVariants({
              size: "lg",
              className: "shrink-0",
            })}
          >
            Ver los 0 km
          </Link>
        </div>
      </Container>
    </section>
  );
}
