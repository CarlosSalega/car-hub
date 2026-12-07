import type { Metadata } from "next";

import { CategoryRow } from "@/components/market/CategoryRow";
import { MarketColophon } from "@/components/market/MarketColophon";
import { MarketHeader } from "@/components/market/MarketHeader";
import { MarketHero } from "@/components/market/MarketHero";
import { TrustBand } from "@/components/market/TrustBand";
import { getStockBrands } from "@/lib/queries/brands";
import { getPublicCarsCount } from "@/lib/queries/cars";
import { getPublishedReviewSummary } from "@/lib/queries/reviews";
import { CURATED_REVIEWS, visibleReviewSummary } from "@/lib/reviews/curated";
import { withReviewStructuredData } from "@/lib/reviews";
import { getSiteDefinition } from "@/lib/site/current";
import { buildPageMetadata } from "@/site/contract";
import { sitePath } from "@/site/paths";
import { whatsappHref } from "@/site/whatsapp";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteDefinition();
  return buildPageMetadata(site, "home", sitePath());
}

function dealerJsonLd(
  site: Awaited<ReturnType<typeof getSiteDefinition>>,
  reviewSummary: Awaited<ReturnType<typeof getPublishedReviewSummary>>,
) {
  return withReviewStructuredData(
    {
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
    },
    {
      summary: visibleReviewSummary(reviewSummary),
      reviews: CURATED_REVIEWS,
    },
  );
}

export default async function MarketHomePage() {
  const [site, totalCars, zeroKmCars, brands, reviewSummary] =
    await Promise.all([
      getSiteDefinition(),
      getPublicCarsCount({}),
      getPublicCarsCount({ maxKm: 0 }),
      getStockBrands(),
      getPublishedReviewSummary(),
    ]);
  const summary = visibleReviewSummary(reviewSummary);
  const sellHref = "#permuta";

  return (
    <>
      <MarketHeader
        siteName={site.identity.name}
        phoneDisplay={site.identity.contact.phoneDisplay}
        telHref={site.whatsapp.telHref}
        whatsappHref={site.whatsapp.href}
        sellHref={sellHref}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(dealerJsonLd(site, reviewSummary)),
        }}
      />
      <main id="main-content">
        <MarketHero
          totalCars={totalCars}
          zeroKmCars={zeroKmCars}
          brands={brands}
          addressDisplay={site.identity.address.display}
        />
        <CategoryRow
          totalCars={totalCars}
          zeroKmCars={zeroKmCars}
          sellHref={sellHref}
        />
        <TrustBand
          average={summary.average}
          count={summary.count}
          quote={CURATED_REVIEWS[0]}
          reviewsHref="#resenas"
        />
      </main>
      <MarketColophon
        siteName={site.identity.name}
        addressDisplay={site.identity.address.display}
        phoneDisplay={site.identity.contact.phoneDisplay}
        telHref={site.whatsapp.telHref}
        whatsappHref={site.whatsapp.href}
        hoursDisplay={site.identity.hoursDisplay}
      />
    </>
  );
}
