import type { PublicReview } from "@/lib/queries/reviews";
import { formatRelativeReviewDate } from "@/lib/reviews/review-date";

function stars(rating: number): string {
  return "★".repeat(rating) + "☆".repeat(5 - rating);
}

function formatAverage(average: number): string {
  return average.toFixed(1).replace(".", ",");
}

interface ReviewsFullProps {
  average: number;
  count: number;
  quotes: PublicReview[];
}

export function ReviewsFull({ average, count, quotes }: ReviewsFullProps) {
  return (
    <section
      id="resenas"
      aria-labelledby="resenas-title"
      className="mk-reviews"
    >
      <div className="mk-container">
        <h2 id="resenas-title">Las seis reseñas</h2>
        <p className="mk-reviews-score">
          <strong>{formatAverage(average)}</strong>
          <span>
            de 5 en {count} {count === 1 ? "reseña" : "reseñas"} de clientes
          </span>
        </p>
        <ul className="mk-review-rows" aria-label="Las seis reseñas">
          {quotes.map((quote) => (
            <li key={quote.authorName} className="mk-review-row">
              <figure className="mk-review">
                <blockquote>{quote.text}</blockquote>
                <figcaption>
                  <span className="mk-review-name">{quote.authorName}</span>
                  <span
                    className="mk-review-stars"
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
