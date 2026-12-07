import type { Metadata } from "next";

import { BrandRow } from "@/components/market/BrandRow";
import { CategoryRow } from "@/components/market/CategoryRow";
import { FaqBlock } from "@/components/market/FaqBlock";
import { HowWeWork } from "@/components/market/HowWeWork";
import { MarketColophon } from "@/components/market/MarketColophon";
import { MarketEnquiry } from "@/components/market/MarketEnquiry";
import { MarketHeader } from "@/components/market/MarketHeader";
import { MarketHero } from "@/components/market/MarketHero";
import {
  MarketTrade,
  type MarketTradeUnit,
} from "@/components/market/MarketTrade";
import { ReviewsFull } from "@/components/market/ReviewsFull";
import { StockList, type StockRow } from "@/components/market/StockList";
import { TrustBand } from "@/components/market/TrustBand";
import { VisitBlock } from "@/components/market/VisitBlock";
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

const LIST_COUNT = 8;

type LatestCar = Awaited<ReturnType<typeof getPublicLatestCars>>[number];

function firstImageKey(images: unknown): string | null {
  const list = Array.isArray(images)
    ? images
    : safeJsonParse<string[]>((images as string | null) ?? "", []);
  return (list[0] as string | undefined) ?? null;
}

function toStockRow(car: LatestCar): StockRow {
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

function toTradeUnit(car: LatestCar): MarketTradeUnit {
  return {
    slug: car.slug,
    title: car.title,
    year: car.year,
    price: car.price,
    currency: car.currency,
  };
}

export default async function MarketHomePage() {
  const [site, totalCars, zeroKmCars, latestCars, brands, reviewSummary] =
    await Promise.all([
      getSiteDefinition(),
      getPublicCarsCount({}),
      getPublicCarsCount({ maxKm: 0 }),
      getPublicLatestCars(LIST_COUNT),
      getStockBrands(),
      getPublishedReviewSummary(),
    ]);
  const summary = visibleReviewSummary(reviewSummary);
  const sellHref = "#permuta";
  const available = (latestCars as LatestCar[]).filter(
    (car) => car.status === "AVAILABLE",
  );
  const rows = available.map(toStockRow);
  const units = available.map(toTradeUnit);
  const tradeWhatsapp = whatsappHref(
    site.whatsapp.digits,
    "Quiero vender mi auto. ¿Coordinamos una tasación?",
  );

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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPageJsonLd()) }}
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
        <section id="stock" aria-labelledby="stock-title" className="mk-stock">
          <div className="mk-container">
            <h2 id="stock-title">El stock publicado</h2>
            <StockList
              rows={rows}
              totalCars={totalCars}
              zeroKmCars={zeroKmCars}
            />
          </div>
        </section>
        <section
          id="permuta"
          aria-labelledby="permuta-title"
          className="mk-trade"
        >
          <div className="mk-container">
            <h2 id="permuta-title">Tu usado como parte de pago</h2>
            <p className="mk-lead">
              Elegí la unidad, escribí cuánto vale el tuyo y leé lo que queda.
            </p>
            <MarketTrade units={units} whatsappHref={tradeWhatsapp} />
          </div>
        </section>
        <section
          id="consulta"
          aria-labelledby="consulta-title"
          className="mk-enquiry"
        >
          <div className="mk-container">
            <h2 id="consulta-title">¿No encontrás el tuyo?</h2>
            <p className="mk-lead">
              Dejanos tu consulta y te escribimos cuando entre algo parecido.
            </p>
            <MarketEnquiry />
          </div>
        </section>
        <HowWeWork />
        <ReviewsFull
          average={summary.average}
          count={summary.count}
          quotes={CURATED_REVIEWS}
        />
        <BrandRow brands={brands} />
        <VisitBlock
          name={site.identity.name}
          street={site.identity.address.street}
          locality={site.identity.address.locality}
          addressDisplay={site.identity.address.display}
          hoursDisplay={site.identity.hoursDisplay}
          phoneDisplay={site.identity.contact.phoneDisplay}
          telHref={site.whatsapp.telHref}
          whatsappHref={site.whatsapp.href}
          mapsUrl={site.identity.mapsUrl}
          latitude={site.identity.geo.latitude}
          longitude={site.identity.geo.longitude}
        />
        <FaqBlock />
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
