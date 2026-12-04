import type { Metadata } from "next";

import { BrandMarquee } from "@/components/public/BrandMarquee";
import { ChapterFolio } from "@/components/public/ChapterFolio";
import { FaqSection } from "@/components/public/FaqSection";
import Footer from "@/components/public/Footer";
import { GoogleReviews } from "@/components/public/GoogleReviews";
import { HowItWorks } from "@/components/public/HowItWorks";
import { LatestArrivals } from "@/components/public/LatestArrivals";
import { LocationSection } from "@/components/public/LocationSection";
import { ReserveSection } from "@/components/public/ReserveSection";
import { SectionFlow } from "@/components/public/SectionFlow";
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
  getPublicLatestCars,
  getPublicStockFloor,
  getPublicStockUnits,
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

const STOCK_COUNT = 6;
const LATEST_WINDOW = 12;

type PublicCarList = Awaited<ReturnType<typeof getPublicLatestCars>>;

function selectLatest(latestCandidates: PublicCarList): PublicCarList {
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
    latestCars,
    stock,
    units,
    zeroKmCount,
    reviews,
    reviewSummary,
    brands,
  ] = await Promise.all([
    getPublicLatestCars(LATEST_WINDOW),
    getPublicStockFloor(),
    getPublicStockUnits(),
    getPublicCarsCount({ maxKm: 0 }),
    getPublishedReviews(),
    getPublishedReviewSummary(),
    getStockBrands(),
  ]);

  const latest = selectLatest(latestCars);

  const contact: LeadContact = {
    dealerName: site.identity.name,
    phoneDisplay: site.identity.contact.phoneDisplay,
    telHref: site.whatsapp.telHref,
    whatsappHref: site.whatsapp.href,
  };

  const landingJsonLd = withReviewStructuredData(dealerJsonLd(site), {
    summary: reviewSummary,
    reviews,
  });

  return (
    <div className="bg-paper text-foreground selection:bg-primary selection:text-primary-foreground antialiased lg:grid lg:grid-cols-[minmax(0,1fr)_9rem] lg:items-start lg:gap-x-8">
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
      <div className="lg:col-start-1 lg:row-start-1">
        <ShowroomHeader site={site} />
      </div>
      <SectionFlow />
      <ChapterFolio className="lg:sticky lg:top-6 lg:col-start-2 lg:row-start-2 lg:self-start" />
      <main id="main-content" className="lg:col-start-1 lg:row-start-2">
        <ShowroomHero site={site} totalCars={stock.count} />
        <BrandMarquee brands={brands} />
        <LatestArrivals
          cars={latest}
          units={units}
          count={stock.count}
          lowestPrice={stock.lowestPrice}
          currency={stock.currency}
        />
        <ReserveSection units={units} contact={contact} />
        <HowItWorks />
        <ZeroKmBand count={zeroKmCount} />
        <GoogleReviews
          summary={reviewSummary}
          reviewUrl={site.identity.reviewUrl}
        />
        <TestimonialsReels instagramUrl={site.identity.social.instagram} />
        <LocationSection site={site} />
        <SocialBand site={site} />
        <FaqSection />
      </main>
      <div className="lg:col-start-1 lg:row-start-3">
        <Footer site={site} />
      </div>
    </div>
  );
}
