import type { PublicReview } from "@/lib/queries/reviews";

interface TrustBandProps {
  average: number;
  count: number;
  quote: PublicReview;
  reviewsHref: string;
}

function formatAverage(average: number) {
  return average.toFixed(1).replace(".", ",");
}

export function TrustBand({
  average,
  count,
  quote,
  reviewsHref,
}: TrustBandProps) {
  return (
    <section aria-labelledby="mk-trust-title" className="mk-trust">
      <div className="mk-container mk-trust-row">
        <div>
          <h2 id="mk-trust-title" className="mk-eyebrow">
            Lo que dicen quienes compraron
          </h2>
          <p className="mk-trust-score">
            <strong>{formatAverage(average)}</strong>
            <span>
              sobre 5 · {count} {count === 1 ? "reseña" : "reseñas"}
            </span>
          </p>
        </div>
        <blockquote className="mk-trust-quote">
          «{quote.text}»<cite>{quote.authorName}</cite>
        </blockquote>
        <a className="mk-link" href={reviewsHref}>
          Leer las reseñas
        </a>
      </div>
    </section>
  );
}
