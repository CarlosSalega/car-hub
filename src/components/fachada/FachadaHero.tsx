import type { PublicReview } from "@/lib/queries/reviews";

interface FachadaHeroProps {
  totalCars: number;
  zeroKmCars: number;
  average: number;
  count: number;
  quote: PublicReview;
}

function formatAverage(average: number): string {
  return average.toFixed(1).replace(".", ",");
}

export function FachadaHero({
  totalCars,
  zeroKmCars,
  average,
  count,
  quote,
}: FachadaHeroProps) {
  const usedCars = totalCars - zeroKmCars;
  return (
    <section aria-labelledby="dt-hero-title" className="dt-hero">
      <div className="dt-container">
        <p className="dt-eyebrow">Usados y 0 km</p>
        <h1 id="dt-hero-title" className="dt-hero-title">
          Usados y 0 km <em>con el precio a la vista</em>
        </h1>
        <p className="dt-lead dt-hero-lead">
          Tenemos {totalCars}{" "}
          {totalCars === 1 ? "unidad publicada" : "unidades publicadas"}:{" "}
          {zeroKmCars} de 0 km y {usedCars} usadas. Cada ficha trae año,
          kilómetros y precio final, y el buscador filtra el catálogo en el
          acto.
        </p>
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
    </section>
  );
}
