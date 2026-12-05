import type { Metadata } from "next";

import { ConsoleHeader } from "@/components/console/ConsoleHeader";
import { ConsoleHero } from "@/components/console/ConsoleHero";
import { ConsultSection } from "@/components/console/ConsultSection";
import type { ConsultUnit } from "@/components/console/ConsultForm";
import { HowWeWork } from "@/components/console/HowWeWork";
import { StockPanel, type ConsoleRow } from "@/components/console/StockPanel";
import { TradeSection } from "@/components/console/TradeSection";
import type { TradeUnit } from "@/components/console/TradeCalculator";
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
          __html: JSON.stringify(dealerJsonLd(site)),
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
      </main>
    </>
  );
}
