import type { Metadata } from "next";

import { Brands } from "@/components/console/Brands";
import { ConsoleHeader } from "@/components/console/ConsoleHeader";
import { ConsoleHero } from "@/components/console/ConsoleHero";
import { ConsultSection } from "@/components/console/ConsultSection";
import type { ConsultUnit } from "@/components/console/ConsultForm";
import { Faqs } from "@/components/console/Faqs";
import { HowWeWork } from "@/components/console/HowWeWork";
import { Reviews } from "@/components/console/Reviews";
import { SiteFooter } from "@/components/console/SiteFooter";
import { StockPanel, type ConsoleRow } from "@/components/console/StockPanel";
import { TradeSection } from "@/components/console/TradeSection";
import type { TradeUnit } from "@/components/console/TradeCalculator";
import { VisitSection } from "@/components/console/VisitSection";
import { FALLBACK_IMAGE, fuelLabels } from "@/lib/constants/constants";
import { faqPageJsonLd } from "@/lib/faqs/structured-data";
import { resolveImageUrl } from "@/lib/images/resolve-image-url";
import { getStockBrands } from "@/lib/queries/brands";
import { getPublicCarsCount, getPublicLatestCars } from "@/lib/queries/cars";
import { getPublishedReviewSummary } from "@/lib/queries/reviews";
import { CURATED_REVIEWS, visibleReviewSummary } from "@/lib/reviews/curated";
import { withReviewStructuredData } from "@/lib/reviews";
import { getSiteDefinition } from "@/lib/site/current";
import { safeJsonParse } from "@/lib/utils";
import type { SiteDefinition } from "@/site/contract";
import { buildPageMetadata } from "@/site/contract";
import { sitePath } from "@/site/paths";

const PANEL_COUNT = 8;
const CONSULT_LABEL = "Consultar";
const HERO_ACTION_LABEL = "Consultar por un auto";

type PublicCar = Awaited<ReturnType<typeof getPublicLatestCars>>[number];

function firstImageKey(images: unknown): string | null {
  const list = Array.isArray(images)
    ? images
    : safeJsonParse<string[]>((images as string | null) ?? "", []);
  return (list[0] as string | undefined) ?? null;
}

function toRow(car: PublicCar): ConsoleRow {
  const key = firstImageKey(car.images);
  return {
    id: car.id,
    slug: car.slug,
    title: car.title,
    version: car.version ?? "",
    year: car.year,
    kilometers: car.kilometers,
    fuel: fuelLabels[car.fuelType] ?? car.fuelType,
    price: car.price,
    currency: car.currency,
    image: key ? resolveImageUrl(key, "card") : FALLBACK_IMAGE,
  };
}

function dealerJsonLd(
  site: SiteDefinition,
  reviewSummary: Parameters<typeof visibleReviewSummary>[0],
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

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteDefinition();
  return buildPageMetadata(site, "home", sitePath());
}

export default async function ConsoleHomePage() {
  const site = await getSiteDefinition();
  const [latestCars, totalCars, zeroKmCars, reviewSummary, brands] =
    await Promise.all([
      getPublicLatestCars(PANEL_COUNT),
      getPublicCarsCount({}),
      getPublicCarsCount({ maxKm: 0 }),
      getPublishedReviewSummary(),
      getStockBrands(),
    ]);

  const rows = (latestCars as PublicCar[])
    .filter((car) => car.status === "AVAILABLE")
    .map(toRow);

  const tradeUnits: TradeUnit[] = rows.map((row) => ({
    slug: row.slug,
    title: row.title,
    year: row.year,
    price: row.price,
    currency: row.currency,
  }));

  const consultUnits: ConsultUnit[] = rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    year: row.year,
    price: row.price,
    currency: row.currency,
  }));

  return (
    <>
      <ConsoleHeader
        siteName={site.identity.name}
        totalCars={totalCars}
        actionHref="#consulta"
        actionLabel={CONSULT_LABEL}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(dealerJsonLd(site, reviewSummary)),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqPageJsonLd()),
        }}
      />
      <main id="main-content">
        <ConsoleHero
          totalCars={totalCars}
          actionHref="#consulta"
          actionLabel={HERO_ACTION_LABEL}
          photoSrc="/hero.jpg"
        />
        <StockPanel
          rows={rows}
          totalCars={totalCars}
          zeroKmCars={zeroKmCars}
          address={site.identity.address.display}
          phoneDisplay={site.identity.contact.phoneDisplay}
          telHref={site.whatsapp.telHref}
          mapsUrl={site.identity.mapsUrl}
        />
        <TradeSection units={tradeUnits} consultHref="#consulta" />
        <HowWeWork consultHref="#consulta" />
        <ConsultSection
          units={consultUnits}
          dealerName={site.identity.name}
          phoneDisplay={site.identity.contact.phoneDisplay}
          telHref={site.whatsapp.telHref}
          whatsappHref={site.whatsapp.href}
        />
        <Reviews summary={reviewSummary} reviewUrl={site.identity.reviewUrl} />
        <Brands brands={brands} />
        <VisitSection site={site} />
        <Faqs />
        <SiteFooter site={site} />
      </main>
    </>
  );
}
