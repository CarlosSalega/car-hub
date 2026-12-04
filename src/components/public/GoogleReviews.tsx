import type { PublishedReviewSummary } from "@/lib/queries/reviews";
import { formatRelativeReviewDate } from "@/lib/reviews";
import { CURATED_REVIEWS, visibleReviewSummary } from "@/lib/reviews/curated";

import { FLOW_PART } from "./flow";
import { Container } from "./ui/Container";

const STARS = 5;

interface GoogleReviewsProps {
  summary: PublishedReviewSummary | null;
  reviewUrl?: string;
}

export function GoogleReviews({ summary, reviewUrl }: GoogleReviewsProps) {
  const aggregate = visibleReviewSummary(summary);

  return (
    <section
      id="resenas"
      aria-labelledby="resenas-title"
      data-flow=""
      className="bg-field text-field-ink pt-16 pb-14 sm:pt-20 sm:pb-16 lg:pt-24 lg:pb-20"
    >
      <Container>
        <h2
          id="resenas-title"
          data-flow-part=""
          className={`text-heading max-w-[22ch] text-balance wrap-anywhere ${FLOW_PART}`}
        >
          Reseñas de Google
        </h2>

        <p
          data-flow-part=""
          className={`text-lead text-field-muted mt-5 max-w-[52ch] text-pretty ${FLOW_PART}`}
        >
          Lo que cuentan los que ya se fueron con su auto, sin resumir ni
          recortar.
        </p>

        <div className="mt-12 grid min-w-0 gap-12 sm:mt-16 lg:grid-cols-12 lg:gap-10">
          <div
            data-flow-part=""
            className={`min-w-0 lg:col-span-3 ${FLOW_PART}`}
          >
            <p
              data-slot="reviews-aggregate"
              className="flex flex-wrap items-baseline gap-x-6 gap-y-2"
            >
              <span className="flex items-baseline gap-2">
                <span className="text-heading tabular-nums">
                  {aggregate.average}
                </span>
                <span className="text-fine">de {STARS}</span>
              </span>

              <span className="text-fine text-field-muted">
                {aggregate.count} {aggregate.count === 1 ? "reseña" : "reseñas"}
              </span>
            </p>

            {reviewUrl ? (
              <a
                href={reviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-fine mt-6 inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:no-underline"
              >
                Dejar una reseña
              </a>
            ) : null}
          </div>

          <ul
            data-flow-part=""
            className={`flex min-w-0 list-none flex-col gap-10 sm:gap-12 lg:col-span-8 lg:col-start-5 ${FLOW_PART}`}
          >
            {CURATED_REVIEWS.map((review) => (
              <li
                key={review.id}
                data-slot="review"
                className="max-w-[64ch] min-w-0"
              >
                <blockquote className="m-0">
                  <p className="text-lead text-field-ink text-pretty wrap-anywhere">
                    {review.text}
                  </p>
                </blockquote>

                <p
                  data-slot="review-meta"
                  className="text-fine text-field-muted mt-3 flex flex-wrap items-baseline gap-x-2"
                >
                  <span className="wrap-anywhere">{review.authorName}</span>
                  <span aria-hidden="true">·</span>
                  <time dateTime={review.reviewedAt}>
                    {formatRelativeReviewDate(review.reviewedAt)}
                  </time>
                  <span aria-hidden="true">·</span>
                  <span data-slot="review-rating" className="text-field-ink">
                    {review.rating} de {STARS}
                  </span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
