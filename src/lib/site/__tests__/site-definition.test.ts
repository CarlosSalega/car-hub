import { describe, expect, it } from "vitest";

import { productDefaults } from "@/site/product";

import {
  displayPhone,
  formatHours,
  readHours,
  toSiteDefinition,
} from "../site-definition";

/**
 * Pins the runtime composition of the site (S2, S7).
 *
 * What a visitor reads comes from the `Site` row now, so these tests are the
 * guard the filesystem-based brand-leak sweep cannot be: it scans shipped code
 * for identity literals, and identity lives in data.
 *
 * The fallbacks matter as much as the mapping. A row that has not filled a
 * column must render something neutral; borrowing the demo pack's name, phone or
 * street would put one business's details on another deployment's site, which is
 * the defect the seam exists to prevent.
 */

const SITE_ROW = {
  id: "site-1",
  name: "Concesionaria del Sur",
  description: "Autos usados seleccionados.",
  phone: "+5491123456789",
  whatsappPhone: null,
  email: "ventas@example.com",
  addressStreet: "Av. Siempreviva 742",
  addressCity: "Springfield",
  geoLat: -34.6,
  geoLng: -58.4,
  mapsUrl: "https://maps.example.com/sur",
  instagramUrl: "https://www.instagram.com/concesionariadelsur",
  facebookUrl: "https://www.facebook.com/concesionariadelsur",
  tiktokUrl: null,
  youtubeUrl: "https://www.youtube.com/@concesionariadelsur",
  reviewUrl: null,
  hours: [
    {
      days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "09:00",
      closes: "18:00",
    },
    { days: ["Saturday"], opens: "09:30", closes: "13:00" },
  ],
  brand: "#ff5500",
  brandForeground: "#101010",
  logoPath: null,
  heroPath: null,
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
} as unknown as Parameters<typeof toSiteDefinition>[0];

function siteRow(overrides: Record<string, unknown>) {
  return { ...SITE_ROW, ...overrides } as Parameters<
    typeof toSiteDefinition
  >[0];
}

describe("a site row, composed into a public site", () => {
  it("takes the site's identity from the row", () => {
    const site = toSiteDefinition(SITE_ROW);

    expect(site.id).toBe(SITE_ROW.id);
    expect(site.identity.name).toBe("Concesionaria del Sur");
    expect(site.identity.contact.email).toBe("ventas@example.com");
    expect(site.identity.address.display).toBe(
      "Av. Siempreviva 742, Springfield",
    );
    expect(site.identity.geo).toEqual({ latitude: -34.6, longitude: -58.4 });
    expect(site.identity.mapsUrl).toBe("https://maps.example.com/sur");
    expect(site.identity.social.instagram).toBe(
      "https://www.instagram.com/concesionariadelsur",
    );
    expect(site.identity.social.facebook).toBe(
      "https://www.facebook.com/concesionariadelsur",
    );
    expect(site.identity.social.youtube).toBe(
      "https://www.youtube.com/@concesionariadelsur",
    );
    expect(site.identity.copyrightHolder).toBe("Concesionaria del Sur");
  });

  it("carries only the networks the row filled, so none renders as a dead link", () => {
    const site = toSiteDefinition(SITE_ROW);

    expect(site.identity.social.tiktok).toBeUndefined();

    const blank = toSiteDefinition(
      siteRow({ facebookUrl: "   ", youtubeUrl: null }),
    );

    expect(blank.identity.social.facebook).toBeUndefined();
    expect(blank.identity.social.youtube).toBeUndefined();
  });

  it("derives the WhatsApp surface the components read", () => {
    const site = toSiteDefinition(SITE_ROW);

    expect(site.identity.contact.phoneDisplay).toBe("+54 9 112 345 6789");
    expect(site.whatsapp.digits).toBe("5491123456789");
    expect(site.whatsapp.telHref).toBe("tel:+5491123456789");
    expect(site.whatsapp.href).toContain("phone=5491123456789");
  });

  it("prints the WhatsApp number when the row only filled that column", () => {
    const site = toSiteDefinition(
      siteRow({ phone: null, whatsappPhone: "+5491100000000" }),
    );

    expect(site.identity.contact.phoneRaw).toBe("+5491100000000");
    expect(site.whatsapp.digits).toBe("5491100000000");
  });

  it("carries no colour of its own, because the palette owns colour", () => {
    // The row used to hold two colour columns and this mapper projected them onto
    // the definition. With one palette in `globals.css`, a definition that shipped
    // a colour would be a second source of truth again — and the last time colour
    // had two sources, the accents silently stopped painting.
    expect(toSiteDefinition(SITE_ROW)).not.toHaveProperty("theme");
  });

  it("ships the product's asset pack until the panel uploads a logo", () => {
    expect(toSiteDefinition(SITE_ROW).assets).toEqual(productDefaults.assets);
  });

  it("renders the site's own logo once the row carries one (T6)", () => {
    const site = toSiteDefinition(
      siteRow({ logoPath: "site-1/logo/dealership-logo.png" }),
    );

    // Both halves of the lockup: the wordmark the header shows and the mark the
    // collapsed rail would use. The site uploaded one image, not two.
    expect(site.assets.wordmark.src).toBe("site-1/logo/dealership-logo.png");
    expect(site.assets.mark.src).toBe("site-1/logo/dealership-logo.png");

    // The declared box is the product's (a layout reservation only: both
    // surfaces draw the logo with a fixed height and `w-auto`, so the aspect
    // ratio comes from the bitmap). The rest of the pack is untouched.
    expect(site.assets.wordmark.width).toBe(
      productDefaults.assets.wordmark.width,
    );
    expect(site.assets.wordmark.height).toBe(
      productDefaults.assets.wordmark.height,
    );
    expect(site.assets.hero).toEqual(productDefaults.assets.hero);
    expect(site.assets.preview).toEqual(productDefaults.assets.preview);
  });

  it("treats a blank logo column as absent", () => {
    expect(toSiteDefinition(siteRow({ logoPath: "   " })).assets).toEqual(
      productDefaults.assets,
    );
  });

  it("never borrows another business's number when the row has none", () => {
    const site = toSiteDefinition(
      siteRow({ phone: null, whatsappPhone: null }),
    );

    expect(site.identity.contact.phoneRaw).toBe("");
    expect(site.identity.contact.phoneDisplay).toBe("");
    // An empty number must not become a working link to somebody else's phone.
    expect(site.whatsapp.digits).toBe("");
    expect(site.whatsapp.telHref).toBe("tel:");
  });

  it("derives a maps link when the row does not carry one", () => {
    const site = toSiteDefinition(siteRow({ mapsUrl: null }));

    expect(site.identity.mapsUrl).toContain(
      encodeURIComponent("Av. Siempreviva 742, Springfield"),
    );
  });

  it("renders the footer's hours from the structured column", () => {
    expect(toSiteDefinition(SITE_ROW).identity.hoursDisplay).toEqual([
      "Lun a Vie 9–18 hs",
      "Sáb 9:30–13 hs",
    ]);
  });

  it("has no review link when the row has none, so the CTA does not render", () => {
    expect(toSiteDefinition(SITE_ROW).identity.reviewUrl).toBeUndefined();
    expect(
      toSiteDefinition(siteRow({ reviewUrl: "https://g.page/r/x/review" }))
        .identity.reviewUrl,
    ).toBe("https://g.page/r/x/review");
  });

  it("gives every page a title that names the business", () => {
    const site = toSiteDefinition(SITE_ROW);

    expect(site.seo.pages.home.title).toContain("Concesionaria del Sur");
    expect(site.seo.pages.catalog.title).toContain("Concesionaria del Sur");
    expect(site.seo.pages.home.description).toBe("Autos usados seleccionados.");
  });
});

describe("the hours column, as a footer reads it", () => {
  it("drops windows that are not shaped like opening hours", () => {
    expect(readHours(null)).toEqual([]);
    expect(readHours("9 a 18")).toEqual([]);
    expect(
      readHours([{ days: ["Monday"], opens: "9", closes: "18:00" }]),
    ).toEqual([]);
    expect(readHours([{ opens: "09:00", closes: "18:00" }])).toEqual([]);
  });

  it("keeps a single day as the day, not as a range", () => {
    expect(
      formatHours({ days: ["Sunday"], opens: "10:00", closes: "14:00" }),
    ).toBe("Dom 10–14 hs");
  });

  it("lists days that are not consecutive instead of inventing a range", () => {
    expect(
      formatHours({
        days: ["Monday", "Thursday"],
        opens: "10:00",
        closes: "14:00",
      }),
    ).toBe("Lun, Jue 10–14 hs");
  });
});

describe("the phone, as a visitor reads it", () => {
  it("groups an Argentinian E.164 number", () => {
    expect(displayPhone("+5491123456789")).toBe("+54 9 112 345 6789");
  });

  it("prints anything else unchanged rather than guessing", () => {
    expect(displayPhone("+15551234")).toBe("+15551234");
    expect(displayPhone("")).toBe("");
  });
});
