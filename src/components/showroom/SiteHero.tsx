import Link from "next/link";

import { sitePath } from "@/site/paths";

export interface HeroPrint {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption: string | null;
}

interface SiteHeroProps {
  totalCars: number;
  small: HeroPrint;
  tall: HeroPrint;
  wide: HeroPrint;
  actionHref: string;
  actionLabel: string;
}

export function SiteHero({
  totalCars,
  small,
  tall,
  wide,
  actionHref,
  actionLabel,
}: SiteHeroProps) {
  const sentence =
    totalCars === 0
      ? "Estamos cargando el stock. Escribinos y te avisamos."
      : `Somos una concesionaria: ${totalCars} ${totalCars === 1 ? "unidad publicada" : "unidades publicadas"}, con precio final y forma de pago a la vista.`;

  return (
    <section aria-labelledby="hero-title" className="sr-hero">
      <h1 id="hero-title" className="sr-hero__title">
        Usados y 0 km
      </h1>
      <div className="sr-rail">
        <div className="sr-sub">
          <p className="sr-sub__text">{sentence}</p>
          <Link href={actionHref} className="sr-action">
            {actionLabel}
          </Link>
        </div>
        <figure className="sr-print sr-print--small">
          <img
            src={small.src}
            alt={small.alt}
            width={small.width}
            height={small.height}
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </figure>
        <figure className="sr-print sr-print--tall">
          <img
            src={tall.src}
            alt={tall.alt}
            width={tall.width}
            height={tall.height}
            loading="eager"
            decoding="async"
          />
          {tall.caption ? (
            <figcaption className="sr-print__caption">
              {tall.caption}
            </figcaption>
          ) : null}
        </figure>
        <figure className="sr-print sr-print--wide">
          <img
            src={wide.src}
            alt={wide.alt}
            width={wide.width}
            height={wide.height}
            loading="eager"
            decoding="async"
          />
          {wide.caption ? (
            <figcaption className="sr-print__caption">
              {wide.caption}
            </figcaption>
          ) : null}
        </figure>
      </div>
    </section>
  );
}
