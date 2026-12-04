import type {
  SiteAssets,
  SiteDefinition,
  SiteIdentity,
  SiteSeo,
} from "./contract";
import { envOverride, resolveSiteUrl, toWaDigits } from "./deployment";
import { whatsappHref } from "./whatsapp";

/**
 * The site's own parts, before the deployment layer is applied.
 *
 * `src/lib/site/site-definition.ts` is what produces this from the `Site` row,
 * and `src/site/demo/index.ts` from the demo pack the seed loads: the difference
 * between a row and a shipped pack is where the facts come from, not what shape
 * the rest of the product consumes.
 */
export interface SiteParts {
  id: string;
  identity: SiteIdentity;
  seo: SiteSeo;
  assets: SiteAssets;
}

/**
 * Combines the site's parts with the deployment it runs in.
 *
 * This is the only place where the two meet, which is what lets a test build a
 * fake site (`__tests__`) and assert that no real site data leaks into the
 * product. Everything it applies is a *deployment* fact — the public origin and
 * the operational overrides — never an identity the row already answered.
 */
export function composeSite(parts: SiteParts): SiteDefinition {
  const digits = toWaDigits(
    envOverride("NEXT_PUBLIC_WHATSAPP_PHONE") ??
      parts.identity.contact.phoneRaw,
  );

  return {
    id: parts.id,
    url: resolveSiteUrl(),
    identity: {
      ...parts.identity,
      social: {
        ...parts.identity.social,
        instagram:
          envOverride("NEXT_PUBLIC_INSTAGRAM_URL") ??
          parts.identity.social.instagram,
        facebook:
          envOverride("NEXT_PUBLIC_FACEBOOK_URL") ??
          parts.identity.social.facebook,
        tiktok:
          envOverride("NEXT_PUBLIC_TIKTOK_URL") ?? parts.identity.social.tiktok,
        youtube:
          envOverride("NEXT_PUBLIC_YOUTUBE_URL") ??
          parts.identity.social.youtube,
      },
      mapsUrl: envOverride("NEXT_PUBLIC_MAPS_URL") ?? parts.identity.mapsUrl,
    },
    seo: parts.seo,
    assets: parts.assets,
    whatsapp: {
      digits,
      // Built from the identity, not from the override: this is the href the
      // visitor taps, and a tracking number would show a number that does not
      // match the one printed next to it.
      telHref: `tel:${parts.identity.contact.phoneRaw}`,
      href: whatsappHref(digits, parts.identity.contact.whatsappPrompt),
    },
  };
}
