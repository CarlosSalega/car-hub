import type { Metadata } from "next";

import { LatestArrivals } from "@/components/public/LatestArrivals";
import { ShowroomHeader } from "@/components/public/ShowroomHeader";
import { ShowroomHero } from "@/components/public/ShowroomHero";
import {
  getPublicCarsCount,
  getPublicCarsList,
  getPublicLatestCars,
} from "@/lib/queries/cars";
import {
  getPublishedReviewSummary,
  getPublishedReviews,
} from "@/lib/queries/reviews";
import { getSiteDefinition } from "@/lib/site/current";
import { withReviewStructuredData } from "@/lib/reviews";
import type { SiteDefinition } from "@/site/contract";
import { buildPageMetadata } from "@/site/contract";
import { sitePath } from "@/site/paths";

/**
 * What the landing shows, and in which order (T1/T2, S1/S2).
 *
 * Three blocks and nothing else, in this order: the site's header, the hero that
 * invites the visitor into the catalogue, and the latest arrivals. Everything the
 * old showroom page composed under them — the offer cards, the six-car column,
 * why-us, the payment routes, the appraisal form, the reviews, the salon, the
 * footer and the floating WhatsApp button — is off this page for now. The
 * components were not deleted: they live in `src/components/public/` for the
 * tasks that bring them back, in the order the spec lists them.
 *
 * The data rules did not change with the composition:
 *
 * - the featured units are the `0 km` (`kilometers === 0`) `AVAILABLE` cars by
 *   price ascending, and fewer than three of them top up with the newest by year;
 * - the arrivals are the six most recent `AVAILABLE` cars by `createdAt`
 *   descending;
 * - nothing is invented: an empty read renders nothing rather than a car the row
 *   does not hold.
 *
 * The windows exist because the public list reads cannot filter on `kilometers`
 * or on a single status: each fetch takes a bounded slice and the filters below
 * are the rule. A larger window only ever adds candidates, never changes the
 * order.
 *
 * **`createdAt` is not a `Date` here.** Both reads go through `unstable_cache`,
 * and a cache hit is `JSON.parse` of what was stored, so every date column comes
 * back as an ISO string. The arrivals take the order the query already returns
 * (newest first) instead of re-sorting it, and the one comparison that genuinely
 * needs a date normalises it through `Date` — a `getTime()` call on the asserted
 * `Date` type is what threw `createdAt.getTime is not a function` on every cached
 * request.
 */
const FEATURED_COUNT = 3;
const STOCK_COUNT = 6;
const ZERO_KM_WINDOW = 12;
const LATEST_WINDOW = 12;

/**
 * A published car as this page reads it: `Date` from Prisma, ISO string once the
 * value has been through the data cache. The rest of what the selection touches
 * (price, year, kilometres, status) is a primitive in both worlds.
 */
type PublicCar = Omit<
  Awaited<ReturnType<typeof getPublicCarsList>>[number],
  "createdAt"
> & { createdAt: Date | string };

/** A cached row's date is a string; `new Date` reads both shapes. */
function timeOf(value: Date | string): number {
  return new Date(value).getTime();
}

function byPriceThenId(a: PublicCar, b: PublicCar) {
  return a.price - b.price || a.id.localeCompare(b.id);
}

function byNewestYearThenCreated(a: PublicCar, b: PublicCar) {
  return (
    b.year - a.year ||
    timeOf(b.createdAt) - timeOf(a.createdAt) ||
    a.id.localeCompare(b.id)
  );
}

function selectFeatured(
  zeroKmCandidates: PublicCar[],
  latestCandidates: PublicCar[],
): PublicCar[] {
  // `km-asc` puts the `0 km` units first but says nothing about their price, so
  // this one sort is genuinely ours — and it compares numbers, not dates.
  const zeroKm = zeroKmCandidates
    .filter((car) => car.status === "AVAILABLE" && car.kilometers === 0)
    .sort(byPriceThenId)
    .slice(0, FEATURED_COUNT);

  if (zeroKm.length === FEATURED_COUNT) return zeroKm;

  const chosen = new Set(zeroKm.map((car) => car.id));
  const newest = latestCandidates
    .filter((car) => car.status === "AVAILABLE" && !chosen.has(car.id))
    .sort(byNewestYearThenCreated);

  return [...zeroKm, ...newest].slice(0, FEATURED_COUNT);
}

function selectLatest(latestCandidates: PublicCar[]): PublicCar[] {
  // `getPublicLatestCars` is already ordered `createdAt` descending, so the list
  // is the first six `AVAILABLE` rows in the order the query produced. Re-sorting
  // would add nothing but a date comparison on a value the cache hands back as a
  // string.
  return latestCandidates
    .filter((car) => car.status === "AVAILABLE")
    .slice(0, STOCK_COUNT);
}

/**
 * The site's home, at `/` (S1).
 *
 * It used to be a dealership resolved from the first URL segment, and an unknown
 * slug was a 404. There is no segment and no slug: the site is the row, the row
 * is configuration, and the only failure left is an empty table, which
 * `getSite` reports by name instead of rendering a page with nobody's identity.
 */
export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteDefinition();

  return buildPageMetadata(site, "home", sitePath());
}

/**
 * Everything but the reviews. The `aggregateRating` and the `review` list are
 * attached at request time from the published rows, so the markup can never drift
 * from what the row holds — and every dealer field comes from the composed site,
 * never from a literal in this file.
 */
function dealerJsonLd(site: SiteDefinition) {
  return {
    "@context": "https://schema.org",
    "@type": "AutoDealer",
    name: site.identity.name,
    url: `${site.url}${sitePath()}`,
    telephone: site.identity.contact.phoneRaw,
    description: site.identity.dealerDescription,
    address: {
      "@type": "PostalAddress",
      streetAddress: site.identity.address.street,
      addressLocality: site.identity.address.locality,
      addressRegion: site.identity.address.region,
      addressCountry: site.identity.address.country,
    },
    hasMap: site.identity.mapsUrl,
    geo: {
      "@type": "GeoCoordinates",
      latitude: site.identity.geo.latitude,
      longitude: site.identity.geo.longitude,
    },
    openingHoursSpecification: site.identity.hours.map((window) => ({
      "@type": "OpeningHoursSpecification",
      // One day stays a string, several are an array: both shapes were published
      // before this refactor and the markup is not the place to change them.
      dayOfWeek: window.days.length === 1 ? window.days[0] : window.days,
      opens: window.opens,
      closes: window.closes,
    })),
    // No `aggregateRating` and no `review` here: both are added by
    // `withReviewStructuredData` below, from the published rows only. Self-published
    // ratings for a LocalBusiness are not allowed by Google's structured data
    // policy, and the 4.9/249 that used to live here had no verifiable source.
  };
}

export default async function SiteHomePage() {
  const site = await getSiteDefinition();

  const [zeroKmCandidates, latestCars, totalCars, reviews, reviewSummary] =
    await Promise.all([
      // The public list reads cannot filter on `kilometers = 0` or on a single
      // status, so each fetch is a bounded window and `selectFeatured` below is
      // what makes the answer deterministic: `km` ascending puts the `0 km` units
      // first, and the latest window is ordered `createdAt` descending already.
      getPublicCarsList({ sort: "km-asc" }, 0, ZERO_KM_WINDOW),
      getPublicLatestCars(LATEST_WINDOW),
      getPublicCarsCount({}),
      getPublishedReviews(),
      getPublishedReviewSummary(),
    ]);

  const featured = selectFeatured(zeroKmCandidates, latestCars);
  const latest = selectLatest(latestCars);

  const landingJsonLd = withReviewStructuredData(dealerJsonLd(site), {
    summary: reviewSummary,
    reviews,
  });

  return (
    <div className="bg-background text-foreground selection:bg-primary selection:text-primary-foreground antialiased">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(landingJsonLd),
        }}
      />
      <ShowroomHeader site={site} />
      <main id="main-content">
        <ShowroomHero
          cars={featured.map((car) => ({
            id: car.id,
            title: car.title,
            imageKey: car.images[0] ?? null,
          }))}
          totalCars={totalCars}
        />
        <LatestArrivals cars={latest} totalCars={totalCars} />
      </main>
    </div>
  );
}
