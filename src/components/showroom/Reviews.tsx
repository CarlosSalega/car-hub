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
    <p role="img" aria-label={`${rating} de 5 estrellas`} className="sr-stars">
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

function aggregateLabel(average: number): string {
  return average.toLocaleString("es-AR", { maximumFractionDigits: 1 });
}

function Quote({
  review,
  lead = false,
}: {
  review: PublicReview;
  lead?: boolean;
}) {
  const pivot = review.text.indexOf(". ");
  const head = lead && pivot !== -1 ? review.text.slice(0, pivot + 1) : null;
  const tail =
    lead && pivot !== -1 ? review.text.slice(pivot + 1).trim() : null;

  return (
    <figure className={lead ? "sr-quote sr-quote--lead" : "sr-quote"}>
      <blockquote>
        {head ? (
          <>
            <p className="sr-quote__statement">{head}</p>
            {tail ? <p>{tail}</p> : null}
          </>
        ) : (
          <p>{review.text}</p>
        )}
      </blockquote>
      <figcaption>
        <Stars rating={review.rating} />
        <span className="sr-quote__author">{review.authorName}</span>{" "}
        <time dateTime={review.reviewedAt}>
          {formatRelativeReviewDate(review.reviewedAt)}
        </time>
      </figcaption>
    </figure>
  );
}

interface ReviewsProps {
  summary: PublishedReviewSummary | null;
  reviewUrl?: string;
  salonSrc: string;
}

export function Reviews({ summary, reviewUrl, salonSrc }: ReviewsProps) {
  const aggregate = visibleReviewSummary(summary);
  const [lead, ...rest] = CURATED_REVIEWS;

  return (
    <section aria-labelledby="resenas-title" className="sr-reviews">
      <h2 id="resenas-title" className="sr-reviews__heading" data-reveal>
        Lo que cuentan
      </h2>
      <div className="sr-reviews__grid">
        <div className="sr-reviews__figure" data-reveal>
          <p className="sr-reviews__average">
            {aggregateLabel(aggregate.average)}
          </p>
          <p className="sr-reviews__count">
            de 5 · {aggregate.count}{" "}
            {aggregate.count === 1 ? "reseña" : "reseñas"}
          </p>
          {reviewUrl ? (
            <a
              href={reviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="sr-link"
            >
              Dejar una reseña
            </a>
          ) : null}
        </div>
        <div className="sr-reviews__lead" data-reveal>
          <Quote review={lead} lead />
        </div>
        {rest.map((review, index) => (
          <div
            key={review.id}
            className={
              index % 2 === 0
                ? "sr-reviews__item"
                : "sr-reviews__item sr-reviews__item--offset"
            }
            data-reveal
          >
            <Quote review={review} />
          </div>
        ))}
        <figure className="sr-reviews__place" data-reveal>
          <img
            src={salonSrc}
            alt="El salón por dentro"
            width={400}
            height={400}
            loading="lazy"
            decoding="async"
          />
        </figure>
      </div>
    </section>
  );
}
