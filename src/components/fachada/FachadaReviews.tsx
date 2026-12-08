import type { PublicReview } from "@/lib/queries/reviews";
import { formatRelativeReviewDate } from "@/lib/reviews/review-date";

interface FachadaReviewsProps {
  average: number;
  count: number;
  quotes: PublicReview[];
}

function formatAverage(average: number): string {
  return average.toFixed(1).replace(".", ",");
}

function stars(rating: number): string {
  return "★".repeat(rating) + "☆".repeat(5 - rating);
}

export function FachadaReviews({
  average,
  count,
  quotes,
}: FachadaReviewsProps) {
  return (
    <section
      id="resenas"
      aria-labelledby="resenas-title"
      className="dt-section"
    >
      <div className="dt-container">
        <p className="dt-eyebrow">Las reseñas</p>
        <h2 id="resenas-title">
          Las reseñas: {formatAverage(average)} de 5 en {count}{" "}
          {count === 1 ? "reseña" : "reseñas"}
        </h2>
        <p className="dt-lead">
          Seis compras contadas por quienes las hicieron.
        </p>
        <ul className="dt-review-rows">
          {quotes.map((quote) => (
            <li key={quote.id} className="dt-review-row">
              <figure className="dt-review">
                <blockquote>{quote.text}</blockquote>
                <figcaption>
                  <span className="dt-review-name">{quote.authorName}</span>
                  <span
                    className="dt-review-stars"
                    role="img"
                    aria-label={`Calificación ${quote.rating} de 5`}
                  >
                    {stars(quote.rating)}
                  </span>
                  <span className="dt-review-date">
                    {formatRelativeReviewDate(quote.reviewedAt)}
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
