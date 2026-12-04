import { buttonVariants } from "@/components/ui/button";
import type { PublishedReviewSummary } from "@/lib/queries/reviews";
import { formatRelativeReviewDate } from "@/lib/reviews";
import { CURATED_REVIEWS, visibleReviewSummary } from "@/lib/reviews/curated";

import { ReviewAvatar } from "./ReviewAvatar";
import { Container } from "./ui/Container";
import { SectionIntro } from "./ui/SectionIntro";

const STARS = 5;

interface GoogleReviewsProps {
  summary: PublishedReviewSummary | null;
  reviewUrl?: string;
}

function RatingRow({ rating }: { rating: number }) {
  const filled = Math.min(Math.max(rating, 0), STARS);

  return (
    <p
      role="img"
      aria-label={`${rating} de ${STARS} estrellas`}
      className="text-warning m-0 text-[0.9375rem] leading-none tracking-[0.08em]"
    >
      <span aria-hidden="true">
        {`${"★".repeat(filled)}${"☆".repeat(STARS - filled)}`}
      </span>
    </p>
  );
}

export function GoogleReviews({ summary, reviewUrl }: GoogleReviewsProps) {
  const aggregate = visibleReviewSummary(summary);

  return (
    <section
      id="resenas"
      aria-labelledby="resenas-title"
      className="bg-background pt-12 pb-14 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-20"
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
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                Dejar una reseña
              </a>
            ) : null
          }
        />

        <div className="border-border mt-7 border-t pt-5 sm:mt-9">
          <p className="text-muted-foreground flex flex-wrap items-baseline text-sm leading-none">
            <span className="text-foreground mr-1.5 text-[1.375rem] leading-none font-bold tabular-nums">
              {aggregate.average}
            </span>
            <span>de {STARS}</span>
            <span
              aria-hidden="true"
              className="bg-border mx-2.5 h-3 w-px self-center"
            />
            <span>{`${aggregate.count} ${
              aggregate.count === 1 ? "reseña" : "reseñas"
            }`}</span>
          </p>
        </div>

        <ul className="mt-6 grid gap-4 sm:mt-8 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {CURATED_REVIEWS.map((review) => (
            <li key={review.id} className="min-w-0">
              <figure className="border-border bg-card text-card-foreground flex h-full flex-col gap-3 rounded-xl border p-5 sm:p-6">
                <figcaption className="flex items-center gap-3">
                  <ReviewAvatar name={review.authorName} />
                  <span className="min-w-0">
                    <span className="block text-[0.9375rem] leading-snug font-bold wrap-anywhere">
                      {review.authorName}
                    </span>
                    <span className="text-muted-foreground mt-0.5 block text-[0.75rem] leading-snug">
                      <time dateTime={review.reviewedAt}>
                        {formatRelativeReviewDate(review.reviewedAt)}
                      </time>
                    </span>
                  </span>
                </figcaption>

                <RatingRow rating={review.rating} />

                <blockquote className="m-0 flex-1">
                  <p className="text-foreground text-[0.9375rem] leading-[1.65] text-pretty">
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
