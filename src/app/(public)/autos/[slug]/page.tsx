import type { Metadata } from "next";

import { notFound } from "next/navigation";

import { CarDetailGallery, CarDetailSpecs } from "@/components/cars";

import { FALLBACK_IMAGE } from "@/lib/constants";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getPublicCarBySlug, getPublicCarSlugs } from "@/lib/queries";
import { getSiteDefinition } from "@/lib/site/current";
import { sitePath } from "@/site/paths";

import Footer from "@/components/public/Footer";
import { SiteHeader } from "@/components/public/SiteHeader";
import { MetaPixelViewContent } from "@/components/ui/meta-pixel-view-content";
import { LeadForm } from "@/components/leads";
import { buildCarJsonLd } from "@/lib/cars/json-ld";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";
import { WhatsAppFloatButton } from "@/components/public/ui/WhatsAppFloatButton";

export const revalidate = 600;

function extractWhatsAppPhone(href: string): string {
  const param = href.match(/[?&]phone=(\d+)/);
  if (param) return param[1];
  const short = href.match(/wa\.me\/(\d+)/);
  if (short) return short[1];
  return "";
}

/**
 * One car of the catalogue (`/autos/{slug}`, S1).
 *
 * The slug is the whole address: with one site and one catalogue, `Car.slug` is
 * unique on its own, so there is no second segment to resolve and no composite
 * lookup to get wrong.
 */
export async function generateStaticParams() {
  const slugs = await getPublicCarSlugs();
  return slugs.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  const [site, car] = await Promise.all([
    getSiteDefinition(),
    getPublicCarBySlug(slug),
  ]);

  if (!car || car.deletedAt) {
    return {
      title: "Auto no encontrado",
      description: "El vehículo que buscas no está disponible.",
    };
  }

  let images: string[] = [];

  try {
    images =
      typeof car.images === "string"
        ? JSON.parse(car.images)
        : car.images || [];
  } catch {
    images = [];
  }

  const firstImageKey = images[0];

  const firstImage = firstImageKey
    ? `${site.url}/api/images/${firstImageKey}`
    : `${site.url}${FALLBACK_IMAGE}`;

  const title = `${car.title} - ${car.brand.name} ${car.model.name}`;
  const description =
    `${car.title} ${car.year} - ${car.transmission} - ${car.fuelType} - ${car.kilometers.toLocaleString()} km. ${
      car.description || "Vehículo de calidad garantizada."
    }`.slice(0, 160);

  return {
    title,
    description,
    alternates: {
      canonical: `${site.url}${sitePath(`/autos/${slug}`)}`,
    },
    openGraph: {
      title,
      description,
      images: [
        {
          url: firstImage,
          width: 1200,
          height: 630,
          alt: car.title,
        },
      ],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [firstImage],
    },
  };
}

export default async function CarDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const site = await getSiteDefinition();

  const car = await getPublicCarBySlug(slug);

  if (!car || car.deletedAt) {
    notFound();
  }

  let images: string[] = [];

  try {
    images =
      typeof car.images === "string"
        ? JSON.parse(car.images)
        : car.images || [];
  } catch {
    images = [];
  }

  const sellerPhoneRaw = car.seller?.phone;
  let sellerPhone = sellerPhoneRaw ? sellerPhoneRaw.replace(/\D/g, "") : "";

  if (!sellerPhone) {
    // The fallback link is the site's own contact entry: with one site there is
    // no tenant column to scope it by, and the alternative — the first WhatsApp
    // link in the table — is the same row here.
    const whatsappLink = await prisma.linkTreeLink.findFirst({
      where: {
        isActive: true,
        category: "CONTACT",
        iconKey: "whatsapp",
      },
      orderBy: { sortOrder: "asc" },
      select: { href: true },
    });
    // The site's own composed number is the last fallback.
    sellerPhone =
      extractWhatsAppPhone(whatsappLink?.href ?? "") || site.whatsapp.digits;
  }
  const carUrl = `${site.url}${sitePath(`/autos/${car.slug}`)}`;
  const whatsappMessage = encodeURIComponent(
    `Hola! Quiero consultar por el ${car.title}${carUrl ? `: ${carUrl}` : ""}`,
  );
  const whatsappHref = sellerPhone
    ? `https://wa.me/${sellerPhone}?text=${whatsappMessage}`
    : "";

  prisma.visit
    .create({
      data: {
        carId: car.id,
      },
    })
    .catch(() => {});

  // What Google's vehicle surfaces read: price, availability and mileage
  // attached to the item, not to the business. See `lib/cars/json-ld`.
  const carJsonLd = buildCarJsonLd(
    {
      id: car.id,
      title: car.title,
      slug: car.slug,
      images,
      year: car.year,
      kilometers: car.kilometers,
      type: car.type,
      fuelType: car.fuelType,
      transmission: car.transmission,
      currency: car.currency,
      price: car.price,
      status: car.status,
      color: car.color,
      version: car.version,
      description: car.description,
      brand: { name: car.brand.name },
      model: { name: car.model.name },
    },
    {
      siteUrl: site.url,
      dealerName: site.identity.name,
      imageUrl: (key) => `${site.url}/api/images/${key}`,
      fallbackImageUrl: `${site.url}${FALLBACK_IMAGE}`,
    },
  );

  return (
    <div className="bg-background min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(carJsonLd) }}
      />
      <SiteHeader site={site} />

      {/* Los inputs del formulario y el botón de WhatsApp son primitivas
          compartidas con el panel, así que acá se apagan por selector descendiente
          y no editando el componente: la superficie pública es de esquinas rectas. */}
      <div className="container mx-auto px-4 pt-8 pb-16 [&_a]:rounded-none [&_button]:rounded-none [&_input]:rounded-none [&_select]:rounded-none [&_textarea]:rounded-none">
        <div className="mb-12 grid gap-8 lg:grid-cols-2">
          <CarDetailGallery id={car.id} images={images} title={car.title} />
          <CarDetailSpecs car={car} site={site} />
        </div>

        <section className="border-border border-t pt-8">
          <div className="mx-auto max-w-xl">
            <LeadForm carSlug={car.slug} carTitle={car.title} />
          </div>

          {whatsappHref ? (
            <div className="mt-6 flex flex-col items-center gap-2">
              <span className="text-muted-foreground text-sm">
                o si preferís
              </span>
              <WhatsAppButton
                href={whatsappHref}
                label="Consultar por WhatsApp"
                className="hover:bg-primary/90 h-14 w-full px-8 transition-transform duration-300 hover:scale-105 sm:w-fit"
              />
            </div>
          ) : null}
        </section>
      </div>

      <Footer site={site} session={(await getSession())?.user ?? null} />

      <WhatsAppFloatButton site={site} />

      <MetaPixelViewContent
        content_name={car.title}
        brand={car.brand.name}
        model={car.model.name}
        year={car.year}
        price={car.price}
      />
    </div>
  );
}
