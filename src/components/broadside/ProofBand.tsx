import { formatRelativeReviewDate } from "@/lib/reviews/review-date";

export interface ProofQuote {
  authorName: string;
  rating: number;
  text: string;
  reviewedAt: string;
}

interface ProofBandProps {
  average: number;
  count: number;
  quotes: ProofQuote[];
}

function stars(rating: number): string {
  return "★".repeat(rating) + "☆".repeat(5 - rating);
}

export function ProofBand({ average, count, quotes }: ProofBandProps) {
  return (
    <section aria-labelledby="prueba-title" className="bs-proof">
      <div className="bs-container">
        <div className="bs-proof-head">
          <h2 id="prueba-title">Lo que cuentan quienes compraron</h2>
          <p className="bs-aggregate">
            <span className="bs-figure">
              {average.toFixed(1).replace(".", ",")}
            </span>
            <span className="bs-aggregate-note">
              de 5 en {count} reseñas de clientes
            </span>
          </p>
        </div>
        <ul className="bs-quotes">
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
