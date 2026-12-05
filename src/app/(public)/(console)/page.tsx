import type { Metadata } from "next";

import { ConsoleHeader } from "@/components/console/ConsoleHeader";
import { ConsoleHero } from "@/components/console/ConsoleHero";
import { StockPanel, type ConsoleRow } from "@/components/console/StockPanel";
import { FALLBACK_IMAGE, fuelLabels } from "@/lib/constants/constants";
import { resolveImageUrl } from "@/lib/images/resolve-image-url";
import { getPublicCarsCount, getPublicLatestCars } from "@/lib/queries/cars";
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
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteDefinition();
  return buildPageMetadata(site, "home", sitePath());
}

export default async function ConsoleHomePage() {
  const site = await getSiteDefinition();
  const [latestCars, totalCars, zeroKmCars] = await Promise.all([
    getPublicLatestCars(PANEL_COUNT),
    getPublicCarsCount({}),
    getPublicCarsCount({ maxKm: 0 }),
  ]);

  const rows = (latestCars as PublicCar[])
    .filter((car) => car.status === "AVAILABLE")
    .map(toRow);

  const leadHref =
    rows.length > 0 ? `/autos/${rows[0].slug}` : site.whatsapp.href;

  return (
    <>
      <ConsoleHeader
        siteName={site.identity.name}
        totalCars={totalCars}
        actionHref={leadHref}
        actionLabel={CONSULT_LABEL}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(dealerJsonLd(site)),
        }}
      />
      <main id="main-content">
        <ConsoleHero
          totalCars={totalCars}
          actionHref={leadHref}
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
      </main>
    </>
  );
}
