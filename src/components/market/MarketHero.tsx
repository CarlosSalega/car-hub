import { MarketSearch } from "@/components/market/MarketSearch";

interface MarketHeroProps {
  totalCars: number;
  zeroKmCars: number;
  brands: Array<{ id: string; name: string }>;
  addressDisplay: string;
}

export function MarketHero({
  totalCars,
  zeroKmCars,
  brands,
  addressDisplay,
}: MarketHeroProps) {
  return (
    <section aria-labelledby="mk-hero-title" className="mk-hero">
      <div className="mk-container">
        <div className="mk-hero-grid">
          <div>
            <p className="mk-eyebrow">Usados y 0 km</p>
            <h1 id="mk-hero-title" className="mk-hero-title">
              Todo el stock en un solo lugar
            </h1>
            <p className="mk-lead mk-hero-lead">
              Cada unidad publicada muestra su precio final, su año y sus
              kilómetros. Buscá por marca o por palabra y el catálogo se filtra
              en el momento.
            </p>
            <dl className="mk-hero-counts">
              <div>
                <dt>Unidades publicadas</dt>
                <dd>
                  <strong>{totalCars}</strong>
                </dd>
              </div>
              <div>
                <dt>Sin kilómetros</dt>
                <dd>
                  <strong>{zeroKmCars}</strong>
                </dd>
              </div>
              <div>
                <dt>Marcas en stock</dt>
                <dd>
                  <strong>{brands.length}</strong>
                </dd>
              </div>
            </dl>
          </div>
          <figure className="mk-hero-media">
            <img
              src="/hero.jpg"
              alt="El salón con los autos del stock"
              width={1920}
              height={1080}
              fetchPriority="high"
            />
            <figcaption>{addressDisplay}</figcaption>
          </figure>
          <MarketSearch brands={brands} totalCars={totalCars} />
        </div>
      </div>
    </section>
  );
}
