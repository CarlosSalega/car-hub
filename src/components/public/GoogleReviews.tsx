import type { PublishedReviewSummary } from "@/lib/queries/reviews";
import { formatRelativeReviewDate } from "@/lib/reviews";
import { CURATED_REVIEWS, visibleReviewSummary } from "@/lib/reviews/curated";

import { ReviewAvatar } from "./ReviewAvatar";
import { Container } from "./ui/Container";
import { SectionIntro } from "./ui/SectionIntro";

const STARS = 5;

const STAR_PATH =
  "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.14a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z";

function RatingRow({ rating }: { rating: number }) {
  const filled = Math.min(Math.max(Math.round(rating), 0), STARS);

  return (
    <p
      role="img"
      aria-label={`${rating} de ${STARS} estrellas`}
      className="text-warning m-0 flex items-center gap-1 leading-none"
    >
      {Array.from({ length: STARS }, (_, index) => (
        <svg
          key={index}
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-4"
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
      className="border-ink bg-paper text-ink border-t-2 pt-12 pb-14 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-20"
    >
      <Container>
        <SectionIntro
          layout="split"
          id="resenas-title"
          title="Reseñas de Google"
          description="Lo que cuentan los que ya se fueron con su auto, sin resumir ni recortar."
          action={
            reviewUrl ? (
              <a
                href={reviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-ink text-paper hover:bg-ink-2 inline-flex h-12 shrink-0 items-center px-6 text-sm font-medium tracking-normal transition-colors duration-150 ease-out motion-reduce:transition-none"
              >
                Dejar una reseña
              </a>
            ) : null
          }
        />

        <p className="text-stone mt-7 flex flex-wrap items-baseline gap-x-3 text-sm leading-none sm:mt-9">
          <span className="text-ink text-[1.375rem] leading-none font-bold tabular-nums">
            {aggregate.average}
          </span>
          <span>de {STARS}</span>
          <span>{`${aggregate.count} ${
            aggregate.count === 1 ? "reseña" : "reseñas"
          }`}</span>
        </p>

        <ul className="mt-6 grid gap-4 sm:mt-8 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {CURATED_REVIEWS.map((review) => (
            <li key={review.id} className="min-w-0">
              <figure className="border-ink bg-plate shadow-card flex h-full flex-col gap-3 border-2 p-5 sm:p-6">
                <figcaption className="flex items-center gap-3">
                  <ReviewAvatar name={review.authorName} />
                  <span className="min-w-0">
                    <span className="block text-[0.9375rem] leading-snug font-bold wrap-anywhere">
                      {review.authorName}
                    </span>
                    <span className="text-stone mt-0.5 block text-[0.75rem] leading-snug">
                      <time dateTime={review.reviewedAt}>
                        {formatRelativeReviewDate(review.reviewedAt)}
                      </time>
                    </span>
                  </span>
                </figcaption>

                <RatingRow rating={review.rating} />

                <blockquote className="m-0 flex-1">
                  <p className="text-ink text-[0.9375rem] leading-[1.65] text-pretty">
                    {review.text}
                  </p>
                </blockquote>
              </figure>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
