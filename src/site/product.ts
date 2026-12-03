import type { Metadata } from "next";

import type { SiteAssets, SiteSeo } from "./contract";
import { resolveSiteUrl } from "./deployment";
import { demo } from "./demo";

/**
 * The product's own layer, as opposed to the site's.
 *
 * Two things need this now that the identity is a row and not a package:
 *
 * 1. **The screens that are not the site.** `/admin` and the auth pages are the
 *    product's, not the site's; they still need a document title and an icon,
 *    and taking them from the `Site` row would announce the business on a login
 *    screen.
 * 2. **A `Site` row may be incomplete.** A freshly seeded or freshly created row
 *    has no `brand`, no `logoPath` and no `heroPath`, and its site still has to
 *    render. The fallbacks are the pack this repository ships — the product's
 *    defaults, not another site's identity.
 *
 * This file lives inside the seam because it holds values with no business
 * identity in them: neutral demo colours, the paths of the product's own assets,
 * and the generic wording of a WhatsApp message.
 */

/** The platform itself, as the landing and the document title present it.
 *
 * `name` is the project's actual name, not a slogan: a wordmark that reads as
 * a catchphrase is neither a name nor a slogan, and the owner corrected it
 * (feature log L7). The value proposition lives in the landing's hero, where
 * it belongs.
 */
export const PRODUCT = {
  name: "Car Hub",
  description: "Sitio público con panel de administración privado.",
} as const;

/**
 * What the site inherits when one of its columns is empty.
 *
 * The theme and the assets are read from the demo pack rather than copied:
 * The palette lives in `globals.css` and nowhere else: there is no per-deployment
 * stylesheet to copy a colour out of any more.
 */
export const productDefaults: {
  assets: SiteAssets;
  locale: SiteSeo["locale"];
  whatsapp: { message: string; prompt: string };
  copy: { description(name: string): string; dealer(name: string): string };
} = {
  assets: demo.assets,
  locale: demo.seo.locale,
  // Generic wording: a `Site` row has no column for these yet, and borrowing
  // the demo pack's sentence would put "sitio de ejemplo" on a real site's
  // WhatsApp button.
  whatsapp: {
    message: "¡Hola! Quiero hacer una consulta.",
    prompt: "¿Querés consultar por un auto del catálogo?",
  },
  copy: {
    description: (name) => `Catálogo de autos usados y 0 km de ${name}.`,
    dealer: (name) =>
      `Concesionaria multimarcas de autos usados y 0 km - ${name}`,
  },
};

/**
 * The document defaults of the product's own pages.
 *
 * A site's pages override these from the `Site` row (see
 * `src/lib/site/site-definition.ts`); the root layout carries them so `/admin`
 * and the auth screens do not announce the business' name on a login form.
 */
export function buildProductMetadata(): Metadata {
  const url = resolveSiteUrl();
  const image = productDefaults.assets.preview;

  return {
    metadataBase: new URL(url),
    title: PRODUCT.name,
    description: PRODUCT.description,
    openGraph: {
      title: PRODUCT.name,
      description: PRODUCT.description,
      url,
      siteName: PRODUCT.name,
      images: [
        {
          url: `${url}${image.src}`,
          width: image.width,
          height: image.height,
          alt: PRODUCT.name,
        },
      ],
      locale: productDefaults.locale,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: PRODUCT.name,
      description: PRODUCT.description,
      images: [`${url}${image.src}`],
    },
    icons: {
      icon: productDefaults.assets.favicon,
      apple: productDefaults.assets.appleIcon,
    },
  };
}
