import type { Metadata } from "next";

import { BrandRow } from "@/components/broadside/BrandRow";
import { BroadsideHeader } from "@/components/broadside/BroadsideHeader";
import { BroadsideSearch } from "@/components/broadside/BroadsideSearch";
import { FaqBlock } from "@/components/broadside/FaqBlock";
import { HowWeWork } from "@/components/broadside/HowWeWork";
import { PriceList, type PriceRow } from "@/components/broadside/PriceList";
import { ProofBand } from "@/components/broadside/ProofBand";
import { ReviewsFull } from "@/components/broadside/ReviewsFull";
import { TradeBlock, type TradeUnit } from "@/components/broadside/TradeBlock";
import { VisitBlock } from "@/components/broadside/VisitBlock";
import { FALLBACK_IMAGE, fuelLabels } from "@/lib/constants/constants";
import { resolveImageUrl } from "@/lib/images/resolve-image-url";
import { getStockBrands } from "@/lib/queries/brands";
import { getPublicCarsCount, getPublicLatestCars } from "@/lib/queries/cars";
import { getPublishedReviewSummary } from "@/lib/queries/reviews";
import { CURATED_REVIEWS, visibleReviewSummary } from "@/lib/reviews/curated";
import { withReviewStructuredData } from "@/lib/reviews";
import { faqPageJsonLd } from "@/lib/faqs/structured-data";
import { getSiteDefinition } from "@/lib/site/current";
import { safeJsonParse } from "@/lib/utils";
import { buildPageMetadata } from "@/site/contract";
import { sitePath } from "@/site/paths";
import { whatsappHref } from "@/site/whatsapp";

const LIST_COUNT = 8;
type LatestCar = Awaited<ReturnType<typeof getPublicLatestCars>>[number];
function firstImageKey(images: unknown): string | null {
  const list = Array.isArray(images)
    ? images
    : safeJsonParse<string[]>((images as string | null) ?? "", []);
  return (list[0] as string | undefined) ?? null;
}
function toPriceRow(car: LatestCar): PriceRow {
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
function toTradeUnit(car: LatestCar): TradeUnit {
  return {
    slug: car.slug,
    title: car.title,
    year: car.year,
    price: car.price,
    currency: car.currency,
  };
}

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

export default async function BroadsideHomePage() {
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
  const quotes = CURATED_REVIEWS.slice(0, 4);
  const available = (latestCars as LatestCar[]).filter(
    (car) => car.status === "AVAILABLE",
  );
  const rows = available.map(toPriceRow);
  const units = available.map(toTradeUnit);
  const sellHref = "#permuta";
  const tradeWhatsapp = whatsappHref(
    site.whatsapp.digits,
    "Quiero vender mi auto. ¿Coordinamos una tasación?",
  );

  return (
    <>
      <BroadsideHeader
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
        <section aria-labelledby="aviso-title" className="bs-hero">
          <div className="bs-container">
            <div className="bs-hero-grid">
              <div className="bs-hero-text">
                <h1 id="aviso-title" className="bs-hero-title">
                  <span className="fit fit-1">Usados</span>
                  <span className="fit fit-2">y 0 kilómetro</span>
                </h1>
                <p className="bs-lead">
                  {totalCars} unidades publicadas, con precio, año y kilómetros
                  a la vista.
                </p>
              </div>
              <figure className="bs-plate">
                <img
                  src="/hero.jpg"
                  alt="El salón con los autos del stock"
                  width={1920}
                  height={1080}
                  fetchPriority="high"
                />
                <figcaption>
                  El salón, {site.identity.address.display}
                </figcaption>
              </figure>
            </div>
            <BroadsideSearch brands={brands} totalCars={totalCars} />
          </div>
        </section>
        <ProofBand
          average={summary.average}
          count={summary.count}
          quotes={quotes.slice(0, 2)}
        />
        <section id="lista" aria-labelledby="lista-title" className="bs-list">
          <div className="bs-container">
            <h2 id="lista-title">El aviso de precios</h2>
            <PriceList
              rows={rows}
              totalCars={totalCars}
              zeroKmCars={zeroKmCars}
            />
          </div>
        </section>
        <section
          id="permuta"
          aria-labelledby="permuta-title"
          className="bs-trade"
        >
          <div className="bs-container">
            <h2 id="permuta-title">Tu usado vale</h2>
            <p className="bs-lead">
              Elegí la unidad, escribí cuánto vale el tuyo y leé lo que queda.
            </p>
            <TradeBlock units={units} whatsappHref={tradeWhatsapp} />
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
      <footer className="bs-colophon">
        <div className="bs-container">
          <div className="bs-colophon-grid">
            <div>
              <strong>{site.identity.name}</strong>
              <p>{site.identity.address.display}</p>
              <p>
                <a href={site.whatsapp.telHref}>
                  {site.identity.contact.phoneDisplay}
                </a>
              </p>
              {site.identity.hoursDisplay.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
            <nav aria-label="Cierre">
              <a href="/">Portada</a>
              <a href="/catalogo">Catálogo</a>
              <a href="/catalogo?maxKm=0">0 km</a>
              <a href="#lista">Precios</a>
              <a href="#permuta">Permuta</a>
              <a href="#preguntas">Preguntas</a>
            </nav>
          </div>
          <p className="bs-legal">
            {site.identity.name}, {new Date().getFullYear()}
          </p>
        </div>
      </footer>
    </>
  );
}
