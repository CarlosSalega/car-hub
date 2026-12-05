import type { Metadata } from "next";

import { ConsultSection } from "@/components/showroom/ConsultSection";
import type { ConsultUnit } from "@/components/showroom/ConsultForm";
import { HowWeWork, type WorkPhoto } from "@/components/showroom/HowWeWork";
import { SiteHeader } from "@/components/showroom/SiteHeader";
import { SiteHero, type HeroPrint } from "@/components/showroom/SiteHero";
import { StockWall, type WallCar } from "@/components/showroom/StockWall";
import {
  TradeSection,
  type TradeUnit,
} from "@/components/showroom/TradeSection";
import { FALLBACK_IMAGE } from "@/lib/constants/constants";
import { resolveImageUrl } from "@/lib/images/resolve-image-url";
import { getPublicCarsCount, getPublicLatestCars } from "@/lib/queries/cars";
import { getSiteDefinition } from "@/lib/site/current";
import { safeJsonParse } from "@/lib/utils";
import type { SiteDefinition } from "@/site/contract";
import { buildPageMetadata } from "@/site/contract";
import { sitePath } from "@/site/paths";

const LATEST_WINDOW = 12;
const WALL_COUNT = 4;
const HERO_IMAGE = "/hero.jpg";
const CONSULT_HREF = "#consulta";

type PublicCar = Omit<
  Awaited<ReturnType<typeof getPublicLatestCars>>[number],
  "createdAt"
> & { createdAt: Date | string };

function firstImageKey(images: unknown): string | null {
  const list = Array.isArray(images)
    ? images
    : safeJsonParse<string[]>((images as string | null) ?? "", []);
  return (list[0] as string | undefined) ?? null;
}

function printFor(
  car: PublicCar | undefined,
  width: number,
  height: number,
): HeroPrint {
  if (!car) {
    return {
      src: FALLBACK_IMAGE,
      alt: "Foto del stock",
      width,
      height,
      caption: null,
    };
  }

  const key = firstImageKey(car.images);

  return {
    src: key ? resolveImageUrl(key, "card") : FALLBACK_IMAGE,
    alt: car.title,
    width,
    height,
    caption: car.title,
  };
}

function photoFor(car: PublicCar | undefined, wide: HeroPrint): WorkPhoto {
  if (!car) return wide;

  const key = firstImageKey(car.images);

  return {
    src: key ? resolveImageUrl(key, "card") : FALLBACK_IMAGE,
    alt: car.title,
    width: 800,
    height: 600,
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
    geo: {
      "@type": "GeoCoordinates",
      latitude: site.identity.geo.latitude,
      longitude: site.identity.geo.longitude,
    },
    openingHoursSpecification: site.identity.hours.map((window) => ({
      dayOfWeek: window.days.length === 1 ? window.days[0] : window.days,
      opens: window.opens,
      closes: window.closes,
    })),
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteDefinition();

  return buildPageMetadata(site, "home", sitePath());
}

export default async function SiteHomePage() {
  const site = await getSiteDefinition();

  const [latestCars, totalCars, zeroKmCars] = await Promise.all([
    getPublicLatestCars(LATEST_WINDOW),
    getPublicCarsCount({}),
    getPublicCarsCount({ maxKm: 0 }),
  ]);

  const available = (latestCars as PublicCar[]).filter(
    (car) => car.status === "AVAILABLE",
  );
  const wall = available.slice(0, WALL_COUNT);

  const cars: WallCar[] = wall.map((car) => ({
    id: car.id,
    slug: car.slug,
    title: car.title,
    year: car.year,
    kilometers: car.kilometers,
    price: car.price,
    currency: car.currency,
    imageKey: firstImageKey(car.images),
  }));

  const units: TradeUnit[] = available.map((car) => ({
    slug: car.slug,
    title: car.title,
    year: car.year,
    price: car.price,
    currency: car.currency,
  }));

  const consultUnits: ConsultUnit[] = available.map((car) => ({
    id: car.id,
    slug: car.slug,
    title: car.title,
    year: car.year,
    price: car.price,
    currency: car.currency,
  }));

  const small = printFor(wall[0], 800, 800);
  small.caption = null;
  const tall = printFor(wall[1], 900, 1200);
  const wide: HeroPrint = {
    src: HERO_IMAGE,
    alt: "El salón con los autos del stock",
    width: 1920,
    height: 1080,
    caption:
      site.identity.address.display === ""
        ? null
        : `El salón · ${site.identity.address.display}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(dealerJsonLd(site)),
        }}
      />
      <SiteHeader
        site={site}
        totalCars={totalCars}
        actionHref={CONSULT_HREF}
        actionLabel="Consultar"
      />
      <main id="main-content">
        <SiteHero
          totalCars={totalCars}
          small={small}
          tall={tall}
          wide={wide}
          actionHref={CONSULT_HREF}
          actionLabel="Consultar por un auto"
        />
        <StockWall
          cars={cars}
          totalCars={totalCars}
          zeroKmCars={zeroKmCars}
          usedCars={totalCars - zeroKmCars}
          addressLine={site.identity.address.display}
          phoneDisplay={site.identity.contact.phoneDisplay}
          phoneHref={site.whatsapp.telHref}
        />
        <TradeSection units={units} consultHref={CONSULT_HREF} />
        <HowWeWork
          consultHref={CONSULT_HREF}
          tradeIn={photoFor(available[4], wide)}
          salon={{ ...wide, alt: "El salón por dentro" }}
          papers={photoFor(available[5], wide)}
        />
        <ConsultSection
          units={consultUnits}
          dealerName={site.identity.name}
          whatsappHref={site.whatsapp.href}
          visitLine={`${site.identity.address.display} · ${site.identity.contact.phoneDisplay}`}
        />
      </main>
    </>
  );
}
