import type { Metadata } from "next";

import { BroadsideHeader } from "@/components/broadside/BroadsideHeader";
import { BroadsideSearch } from "@/components/broadside/BroadsideSearch";
import { ProofBand } from "@/components/broadside/ProofBand";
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

export default async function BroadsideHomePage() {
  const [site, totalCars, brands, reviewSummary] = await Promise.all([
    getSiteDefinition(),
    getPublicCarsCount({}),
    getStockBrands(),
    getPublishedReviewSummary(),
  ]);
  const summary = visibleReviewSummary(reviewSummary);
  const quotes = CURATED_REVIEWS.slice(0, 4);
  const sellHref = whatsappHref(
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
          quotes={quotes}
        />
      </main>
      <footer className="bs-colophon">
        <div className="bs-container bs-colophon-row">
          <strong>{site.identity.name}</strong>
          <span>{site.identity.address.display}</span>
          <a href={site.whatsapp.telHref}>
            {site.identity.contact.phoneDisplay}
          </a>
          <nav aria-label="Cierre">
            <a href="/">Portada</a>
            <a href="/catalogo">Catálogo</a>
          </nav>
        </div>
      </footer>
    </>
  );
}
