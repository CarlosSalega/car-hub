import type { Metadata } from "next";

import { FachadaBay } from "@/components/fachada/FachadaBay";
import { FachadaDoors } from "@/components/fachada/FachadaDoors";
import { FachadaFooter } from "@/components/fachada/FachadaFooter";
import { FachadaHero } from "@/components/fachada/FachadaHero";
import { FachadaSign } from "@/components/fachada/FachadaSign";
import { getStockBrands } from "@/lib/queries/brands";
import { getPublicCarsCount } from "@/lib/queries/cars";
import { getPublishedReviewSummary } from "@/lib/queries/reviews";
import { CURATED_REVIEWS, visibleReviewSummary } from "@/lib/reviews/curated";
import { withReviewStructuredData } from "@/lib/reviews";
import { getSiteDefinition } from "@/lib/site/current";
import { buildPageMetadata } from "@/site/contract";
import { sitePath } from "@/site/paths";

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

export default async function FachadaHomePage() {
  const [site, totalCars, zeroKmCars, brands, reviewSummary] =
    await Promise.all([
      getSiteDefinition(),
      getPublicCarsCount({}),
      getPublicCarsCount({ maxKm: 0 }),
      getStockBrands(),
      getPublishedReviewSummary(),
    ]);
  const summary = visibleReviewSummary(reviewSummary);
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
