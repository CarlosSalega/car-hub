import type { Metadata } from "next";

import { BrandMarquee } from "@/components/public/BrandMarquee";
import { FaqSection } from "@/components/public/FaqSection";
import Footer from "@/components/public/Footer";
import { GoogleReviews } from "@/components/public/GoogleReviews";
import { HowItWorks } from "@/components/public/HowItWorks";
import { LatestArrivals } from "@/components/public/LatestArrivals";
import { LocationSection } from "@/components/public/LocationSection";
import { ReserveSection } from "@/components/public/ReserveSection";
import { ShowroomHeader } from "@/components/public/ShowroomHeader";
import { ShowroomHero } from "@/components/public/ShowroomHero";
import { SocialBand } from "@/components/public/SocialBand";
import { TestimonialsReels } from "@/components/public/TestimonialsReels";
import { ZeroKmBand } from "@/components/public/ZeroKmBand";
import type { LeadContact } from "@/components/leads";
import { faqPageJsonLd } from "@/lib/faqs/structured-data";
import { getStockBrands } from "@/lib/queries/brands";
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

// Neither read can filter on `kilometers` or on a single status, so each one
// takes a bounded window and the selection below is the rule (odd/tasks/landing.md).
const FEATURED_COUNT = 3;
const STOCK_COUNT = 6;
const ZERO_KM_WINDOW = 12;
const LATEST_WINDOW = 12;

// `unstable_cache` stores `JSON.parse`d values, so a cached `createdAt` is an ISO
// string and not a `Date`: calling `getTime()` on it threw on every cached request.
type PublicCar = Omit<
  Awaited<ReturnType<typeof getPublicCarsList>>[number],
  "createdAt"
> & { createdAt: Date | string };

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
  // `km-asc` brings the `0 km` units first but orders them by kilometres, not by
  // price, so this sort is ours.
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
  return latestCandidates
    .filter((car) => car.status === "AVAILABLE")
    .slice(0, STOCK_COUNT);
}

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteDefinition();

  return buildPageMetadata(site, "home", sitePath());
}

/** The dealer fields; the review markup is attached by `withReviewStructuredData`. */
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
      // Google takes one day as a string and several as an array.
      dayOfWeek: window.days.length === 1 ? window.days[0] : window.days,
      opens: window.opens,
      closes: window.closes,
    })),
    // No `aggregateRating` or `review` here: `withReviewStructuredData` adds them
    // from the published rows, and Google forbids self-published ratings.
  };
}

export default async function SiteHomePage() {
  const site = await getSiteDefinition();

  const [
    zeroKmCandidates,
    latestCars,
    totalCars,
    reviews,
    reviewSummary,
    brands,
  ] = await Promise.all([
    getPublicCarsList({ sort: "km-asc" }, 0, ZERO_KM_WINDOW),
    getPublicLatestCars(LATEST_WINDOW),
    getPublicCarsCount({}),
    getPublishedReviews(),
    getPublishedReviewSummary(),
    getStockBrands(),
  ]);

  const featured = selectFeatured(zeroKmCandidates, latestCars);
  const latest = selectLatest(latestCars);

  const contact: LeadContact = {
    dealerName: site.identity.name,
    phoneDisplay: site.identity.contact.phoneDisplay,
    telHref: site.whatsapp.telHref,
    whatsappHref: site.whatsapp.href,
  };

  const leadUnits = latest.map((car) => ({
    id: car.id,
    slug: car.slug,
    title: car.title,
    year: car.year,
    price: car.price,
    currency: car.currency,
  }));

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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqPageJsonLd()),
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
        <BrandMarquee brands={brands} />
        <LatestArrivals cars={latest} totalCars={totalCars} />
        <ReserveSection units={leadUnits} contact={contact} />
        <HowItWorks />
        <ZeroKmBand />
        <GoogleReviews
          summary={reviewSummary}
          reviewUrl={site.identity.reviewUrl}
        />
        <TestimonialsReels instagramUrl={site.identity.social.instagram} />
        <LocationSection site={site} />
        <SocialBand site={site} />
        <FaqSection />
      </main>
      <Footer site={site} />
    </div>
  );
}
