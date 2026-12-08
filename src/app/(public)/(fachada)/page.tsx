import type { Metadata } from "next";

import { FachadaBay } from "@/components/fachada/FachadaBay";
import { FachadaDoors } from "@/components/fachada/FachadaDoors";
import { FachadaEnquiry } from "@/components/fachada/FachadaEnquiry";
import { FachadaFaq } from "@/components/fachada/FachadaFaq";
import { FachadaFooter } from "@/components/fachada/FachadaFooter";
import { FachadaHero } from "@/components/fachada/FachadaHero";
import { FachadaHowWeWork } from "@/components/fachada/FachadaHowWeWork";
import { FachadaReviews } from "@/components/fachada/FachadaReviews";
import { FachadaVisit } from "@/components/fachada/FachadaVisit";
import { FachadaSign } from "@/components/fachada/FachadaSign";
import {
  FachadaStock,
  type FachadaStockRow,
} from "@/components/fachada/FachadaStock";
import {
  FachadaTrade,
  type FachadaTradeUnit,
} from "@/components/fachada/FachadaTrade";
import { FALLBACK_IMAGE, fuelLabels } from "@/lib/constants/constants";
import { FAQS } from "@/lib/faqs/curated";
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

function toStockRow(car: LatestCar): FachadaStockRow {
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

function toTradeUnit(car: LatestCar): FachadaTradeUnit {
  return {
    slug: car.slug,
    title: car.title,
    year: car.year,
    price: car.price,
    currency: car.currency,
  };
}

export default async function FachadaHomePage() {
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
  const available = (latestCars as LatestCar[]).filter(
    (car) => car.status === "AVAILABLE",
  );
  const rows = available.map(toStockRow);
  const units = available.map(toTradeUnit);
  const socials = [
    { label: "Instagram", href: site.identity.social.instagram },
    { label: "Facebook", href: site.identity.social.facebook },
    { label: "TikTok", href: site.identity.social.tiktok },
    { label: "YouTube", href: site.identity.social.youtube },
  ].filter(
    (social): social is { label: string; href: string } =>
      typeof social.href === "string" && social.href !== "",
  );

  return (
    <>
      <FachadaSign
        siteName={site.identity.name}
        phoneDisplay={site.identity.contact.phoneDisplay}
        telHref={site.whatsapp.telHref}
        whatsappHref={site.whatsapp.href}
        email={site.identity.contact.email}
        socials={socials}
        brands={brands}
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
          __html: JSON.stringify(faqPageJsonLd(FAQS)),
        }}
      />
      <main id="main-content">
        <FachadaHero
          totalCars={totalCars}
          zeroKmCars={zeroKmCars}
          average={summary.average}
          count={summary.count}
          quote={CURATED_REVIEWS[0]}
        />
        <FachadaDoors totalCars={totalCars} zeroKmCars={zeroKmCars} />
        <FachadaBay
          siteName={site.identity.name}
          addressDisplay={site.identity.address.display}
          brands={brands}
          totalCars={totalCars}
        />
        <section
          id="stock"
          aria-labelledby="stock-title"
          className="dt-section"
        >
          <div className="dt-container">
            <p className="dt-eyebrow">Las dos puertas</p>
            <h2 id="stock-title">El stock</h2>
            <p className="dt-lead">
              Elegí una puerta arriba o mirá todo junto: cada ficha trae foto,
              año, combustible, kilómetros y precio final.
            </p>
            <FachadaStock
              rows={rows}
              totalCars={totalCars}
              zeroKmCars={zeroKmCars}
            />
          </div>
        </section>
        <section
          id="permuta"
          aria-labelledby="permuta-title"
          className="dt-section"
        >
          <div className="dt-container">
            <p className="dt-eyebrow">La permuta</p>
            <h2 id="permuta-title">Tu usado como parte de pago</h2>
            <p className="dt-lead">
              Elegí la unidad, escribí cuánto vale el tuyo y leé lo que queda.
            </p>
            <FachadaTrade
              units={units}
              whatsappHref={whatsappHref(
                site.whatsapp.digits,
                "Quiero vender mi auto. ¿Coordinamos una tasación?",
              )}
            />
          </div>
        </section>
        <section
          id="consulta"
          aria-labelledby="consulta-title"
          className="dt-section"
        >
          <div className="dt-container">
            <p className="dt-eyebrow">La consulta</p>
            <h2 id="consulta-title">¿No encontrás el tuyo?</h2>
            <p className="dt-lead">
              Dejanos tu consulta y te escribimos cuando entre algo parecido.
            </p>
            <FachadaEnquiry siteName={site.identity.name} />
          </div>
        </section>
        <FachadaHowWeWork />
        <FachadaReviews
          average={summary.average}
          count={summary.count}
          quotes={CURATED_REVIEWS}
        />
        <FachadaVisit
          siteName={site.identity.name}
          addressDisplay={site.identity.address.display}
          hoursDisplay={site.identity.hoursDisplay}
          phoneDisplay={site.identity.contact.phoneDisplay}
          telHref={site.whatsapp.telHref}
          whatsappHref={site.whatsapp.href}
          mapsUrl={site.identity.mapsUrl}
        />
        <FachadaFaq />
      </main>
      <FachadaFooter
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
