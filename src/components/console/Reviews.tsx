import type {
  PublicReview,
  PublishedReviewSummary,
} from "@/lib/queries/reviews";
import { formatRelativeReviewDate } from "@/lib/reviews";
import { CURATED_REVIEWS, visibleReviewSummary } from "@/lib/reviews/curated";

const STAR_PATH =
  "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.14a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z";

function Stars({ rating }: { rating: number }) {
  const filled = Math.min(Math.max(Math.round(rating), 0), 5);

  return (
    <p role="img" aria-label={`${rating} de 5 estrellas`} className="cs-stars">
      {Array.from({ length: 5 }, (_, index) => (
        <svg
          key={index}
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill={index < filled ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d={STAR_PATH} strokeLinejoin="round" />
        </svg>
      ))}
    </p>
  );
}

function Quote({ review }: { review: PublicReview }) {
  return (
    <figure className="cs-quote">
      <blockquote>
        <p>{review.text}</p>
      </blockquote>
      <figcaption>
        <Stars rating={review.rating} />
        <span className="cs-quote__author">{review.authorName}</span>{" "}
        <time dateTime={review.reviewedAt}>
          {formatRelativeReviewDate(review.reviewedAt)}
        </time>
      </figcaption>
    </figure>
  );
}

function aggregateLabel(average: number): string {
  return average.toLocaleString("es-AR", { maximumFractionDigits: 1 });
}

type ReviewsProps = {
  summary: PublishedReviewSummary | null;
  reviewUrl?: string;
};

export function Reviews({ summary, reviewUrl }: ReviewsProps) {
  const aggregate = visibleReviewSummary(summary);

  return (
    <section aria-labelledby="resenas-title" className="cs-section">
      <div className="cs-container">
        <div className="cs-head">
          <h2 id="resenas-title" className="cs-head__title">
            Lo que dicen
          </h2>
          <p className="cs-head__line">
            Seis reseñas de clientes, con su fecha y su puntaje.
          </p>
        </div>
        <div className="cs-aggregate">
          <span className="cs-readout__figure cs-reading">
            {aggregateLabel(aggregate.average)}
          </span>
          <span className="cs-readout__meta">
            de 5, {aggregate.count}{" "}
            {aggregate.count === 1 ? "reseña" : "reseñas"}
          </span>
          {reviewUrl ? (
            <a
              href={reviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="cs-more"
            >
              Dejar una reseña
            </a>
          ) : null}
        </div>
        <div className="cs-quotes">
          {CURATED_REVIEWS.map((review) => (
            <Quote key={review.id} review={review} />
          ))}
        </div>
      </div>
    </section>
  );
}
