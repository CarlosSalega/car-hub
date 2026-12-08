import { FachadaBay } from "@/components/fachada/FachadaBay";
import { FachadaDoors } from "@/components/fachada/FachadaDoors";
import type { PublicReview } from "@/lib/queries/reviews";

interface FachadaHeroProps {
  totalCars: number;
  zeroKmCars: number;
  average: number;
  count: number;
  quote: PublicReview;
  brands: Array<{ id: string; name: string }>;
  siteName: string;
  addressDisplay: string;
}

const KM_STEPS = [
  { value: "", label: "Cualquiera" },
  { value: "0", label: "0 km" },
  { value: "30000", label: "Hasta 30.000 km" },
  { value: "60000", label: "Hasta 60.000 km" },
  { value: "100000", label: "Hasta 100.000 km" },
];

function formatAverage(average: number): string {
  return average.toFixed(1).replace(".", ",");
}

export function FachadaHero({
  totalCars,
  zeroKmCars,
  average,
  count,
  quote,
  brands,
  siteName,
  addressDisplay,
}: FachadaHeroProps) {
  const usedCars = totalCars - zeroKmCars;
  return (
    <section aria-labelledby="dt-hero-title" className="dt-hero">
      <div className="dt-hero-grid">
        <div className="dt-hero-copy">
          <p className="dt-eyebrow">
            0 km y usados seleccionados <span aria-hidden="true">→</span>
          </p>
          <h1 id="dt-hero-title" className="dt-hero-title">
            Pasá por el salón,
            <br />
            <em>llevate tu auto hoy</em>
          </h1>
          <p className="dt-lead dt-hero-lead">
            Tenemos {totalCars}{" "}
            {totalCars === 1 ? "unidad publicada" : "unidades publicadas"}:{" "}
            {zeroKmCars} de 0 km y {usedCars} usadas. Elegí una puerta o buscá
            en el catálogo: cada ficha trae año, kilómetros y precio final.
          </p>
          <FachadaDoors totalCars={totalCars} zeroKmCars={zeroKmCars} />
          <form
            className="dt-search"
            method="get"
            action="/catalogo"
            role="search"
          >
            <p className="dt-search-head">Buscá en el stock</p>
            <div className="dt-search-row">
              <p className="dt-field">
                <label htmlFor="dt-q">Marca, modelo o palabra</label>
                <input
                  id="dt-q"
                  name="q"
                  type="search"
                  autoComplete="off"
                  placeholder="Hilux, Taos, automático"
                />
              </p>
              <p className="dt-field">
                <label htmlFor="dt-brand">Marca</label>
                <select id="dt-brand" name="brand" defaultValue="">
                  <option value="">Todas las marcas</option>
                  {brands.map((brand) => (
                    <option key={brand.id} value={brand.id}>
                      {brand.name}
                    </option>
                  ))}
                </select>
              </p>
              <p className="dt-field">
                <label htmlFor="dt-maxKm">Kilómetros</label>
                <select id="dt-maxKm" name="maxKm" defaultValue="">
                  {KM_STEPS.map((step) => (
                    <option key={step.label} value={step.value}>
                      {step.label}
                    </option>
                  ))}
                </select>
              </p>
              <button className="dt-action" type="submit">
                Buscar entre {totalCars} unidades
              </button>
            </div>
          </form>
          <div
            className="dt-datum"
            role="region"
            aria-label="Lo que dicen quienes compraron"
          >
            <p className="dt-datum-figures">
              {totalCars} publicadas · {formatAverage(average)} de 5 en {count}{" "}
              {count === 1 ? "reseña" : "reseñas"}
            </p>
            <blockquote className="dt-datum-quote">
              «{quote.text}»<cite> — {quote.authorName}</cite>
            </blockquote>
          </div>
        </div>
        <div className="dt-hero-media">
          <FachadaBay siteName={siteName} addressDisplay={addressDisplay} />
        </div>
      </div>
    </section>
  );
}
