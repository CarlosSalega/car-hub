import Image from "next/image";

type ConsoleHeroProps = {
  totalCars: number;
  actionHref: string;
  actionLabel: string;
  photoSrc: string;
};

function sentence(totalCars: number): string {
  if (totalCars === 0)
    return "Estamos cargando el stock, consultanos por tu próximo auto.";
  if (totalCars === 1)
    return "1 unidad publicada, con año, kilómetros y precio final.";
  return `${totalCars} unidades publicadas, con año, kilómetros y precio final.`;
}

export function ConsoleHero({
  totalCars,
  actionHref,
  actionLabel,
  photoSrc,
}: ConsoleHeroProps) {
  return (
    <section className="cs-hero" aria-labelledby="cs-hero-title">
      <div className="cs-container cs-hero__grid">
        <div className="cs-hero__text">
          <h1 id="cs-hero-title" className="cs-hero__title">
            La concesionaria de usados y 0 km
          </h1>
          <p className="cs-hero__sentence">{sentence(totalCars)}</p>
          <a className="cs-action" href={actionHref}>
            {actionLabel}
          </a>
        </div>
        <figure className="cs-figure">
          <Image
            src={photoSrc}
            alt="El salón con los autos del stock"
            width={1920}
            height={1080}
            priority
            decoding="async"
          />
        </figure>
      </div>
    </section>
  );
}
