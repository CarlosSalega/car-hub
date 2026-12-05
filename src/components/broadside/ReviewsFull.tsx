import { formatRelativeReviewDate } from "@/lib/reviews/review-date";

import type { ProofQuote } from "./ProofBand";

function stars(rating: number): string {
  return "★".repeat(rating) + "☆".repeat(5 - rating);
}

interface ReviewsFullProps {
  average: number;
  count: number;
  quotes: ProofQuote[];
}

export function ReviewsFull({ average, count, quotes }: ReviewsFullProps) {
  return (
    <section aria-labelledby="resenas-title" className="bs-reviews-all">
      <div className="bs-container">
        <div className="bs-proof-head">
          <h2 id="resenas-title">Las seis reseñas</h2>
          <p className="bs-aggregate">
            <span className="bs-figure">
              {average.toFixed(1).replace(".", ",")}
            </span>
            <span className="bs-aggregate-note">
              de 5 en {count} reseñas de clientes
            </span>
          </p>
        </div>
        <ul className="bs-review-rows">
          {quotes.map((quote) => (
            <li key={quote.authorName}>
              <figure className="bs-quote">
                <blockquote>{quote.text}</blockquote>
                <figcaption>
                  <span className="bs-quote-name">{quote.authorName}</span>
                  <span
                    className="bs-stars"
                    role="img"
                    aria-label={`Calificación ${quote.rating} de 5`}
                  >
                    {stars(quote.rating)}
                  </span>
                  <span>{formatRelativeReviewDate(quote.reviewedAt)}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
