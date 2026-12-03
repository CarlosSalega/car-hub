import {
  getPublishedReviewSummary,
  getPublishedReviews,
} from "@/lib/queries/reviews";

import type { SiteDefinition } from "@/site/contract";

import { ReviewsQuote } from "./reviews/reviews-quote";

/** The testimonials, read from the published rows; nothing at all when there are none. */
export default async function Reviews({ site }: { site: SiteDefinition }) {
  const [reviews, summary] = await Promise.all([
    getPublishedReviews(),
    getPublishedReviewSummary(),
  ]);

  if (reviews.length === 0) return null;

  return (
    <section
      id="resenas"
      className="bg-background border-border scroll-mt-[88px] border-b py-20"
    >
      <div className="mx-auto w-full max-w-[1320px] px-7">
        <div className="mb-8 grid items-end gap-6 md:grid-cols-[1fr_auto]">
          <div>
            <p className="text-muted-foreground mb-2 flex items-center gap-3 font-mono text-[11px] tracking-[0.16em] uppercase">
              <s aria-hidden="true" className="bg-primary block h-px w-7" />
              Reseñas
            </p>
            <h2 className="text-[clamp(26px,3vw,38px)] leading-[1.05] font-bold tracking-[-0.02em]">
              Lo que dicen los que ya se fueron con el auto
            </h2>
          </div>
          {summary && (
            <p className="text-muted-foreground max-w-[30ch] font-mono text-[11px] leading-relaxed tracking-[0.14em] uppercase md:text-right">
              {summary.average} / 5 · {summary.count}{" "}
              {summary.count === 1 ? "reseña" : "reseñas"}
              <br />
              Publicadas por el local
            </p>
          )}
        </div>

        <ReviewsQuote reviews={reviews} reviewUrl={site.identity.reviewUrl} />
      </div>
    </section>
  );
}
