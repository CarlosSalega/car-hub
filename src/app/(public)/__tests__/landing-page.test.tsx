// @vitest-environment jsdom
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  getPublicLatestCars: vi.fn(async (): Promise<unknown[]> => []),
  getPublicCarsList: vi.fn(async (): Promise<unknown[]> => []),
  getPublicCarsCount: vi.fn(
    async (_filters?: { maxKm?: number }): Promise<number> => 0,
  ),
  getPublicStockFloor: vi.fn(
    async (): Promise<{
      count: number;
      lowestPrice: number | null;
      currency: string | null;
    }> => ({ count: 0, lowestPrice: null, currency: null }),
  ),
  getPublicStockUnits: vi.fn(async (): Promise<unknown[]> => []),
  getPublishedReviews: vi.fn(async (): Promise<PublicReview[]> => []),
  getPublishedReviewSummary: vi.fn(
    async (): Promise<PublishedReviewSummary | null> => null,
  ),
  getSiteDefinition: vi.fn(),
  getStockBrands: vi.fn(async (): Promise<unknown[]> => []),
}));

vi.mock("@/lib/queries/cars", () => ({
  getPublicLatestCars: state.getPublicLatestCars,
  getPublicCarsList: state.getPublicCarsList,
  getPublicCarsCount: state.getPublicCarsCount,
  getPublicStockFloor: state.getPublicStockFloor,
  getPublicStockUnits: state.getPublicStockUnits,
}));
vi.mock("@/lib/queries/brands", () => ({
  getStockBrands: state.getStockBrands,
}));
vi.mock("@/lib/queries/reviews", () => ({
  getPublishedReviews: state.getPublishedReviews,
  getPublishedReviewSummary: state.getPublishedReviewSummary,
}));
vi.mock("@/lib/site/current", () => ({
  getSiteDefinition: state.getSiteDefinition,
  SITE_MISSING_MESSAGE: "No hay ningún sitio configurado",
}));

import SiteHomePage from "../page";
import { FAQS } from "@/lib/faqs/curated";
import { CURATED_REVIEWS, CURATED_REVIEW_SUMMARY } from "@/lib/reviews/curated";
import { toSiteDefinition } from "@/lib/site/site-definition";
import { formatPrice } from "@/lib/utils";
import type {
  PublicReview,
  PublishedReviewSummary,
} from "@/lib/queries/reviews";
import type { SiteDefinition } from "@/site/contract";
import { demo } from "@/site/demo";
import type { Site } from "@generated/prisma/client";

/** A site that is not the demo pack, so a fallback is visible. */
const SITE_ROW = {
  id: "site-1",
  name: "Autos del Sur",
  phone: "+5491123456789",
  whatsappPhone: null,
  email: null,
  addressStreet: "San Martín 100",
  addressCity: "Santa Fe",
  description: null,
  logoPath: null,
  brand: null,
  brandForeground: null,
  hours: [
    {
      days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "09:00",
      closes: "18:00",
    },
  ],
  geoLat: null,
  geoLng: null,
  mapsUrl: null,
  instagramUrl: null,
  facebookUrl: null,
  tiktokUrl: null,
  youtubeUrl: null,
  reviewUrl: null,
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
};

const site = toSiteDefinition(SITE_ROW as unknown as Site);

const siteWithLogo = toSiteDefinition({
  ...SITE_ROW,
  logoPath: "/logos/autos-del-sur.svg",
} as unknown as Site);

const REVIEW_URL = "https://g.page/r/autos-del-sur/review";
const INSTAGRAM_URL = "https://www.instagram.com/autosdelsur/";

const siteWithProfile = toSiteDefinition({
  ...SITE_ROW,
  reviewUrl: REVIEW_URL,
  instagramUrl: INSTAGRAM_URL,
} as unknown as Site);

const MAPS_URL =
  "https://www.google.com/maps/dir/?api=1&destination=San+Mart%C3%ADn+100";

const FACEBOOK_URL = "https://www.facebook.com/autosdelsur";
const TIKTOK_URL = "https://www.tiktok.com/@autosdelsur";
const YOUTUBE_URL = "https://www.youtube.com/@autosdelsur";

const siteWithAllNetworks = toSiteDefinition({
  ...SITE_ROW,
  instagramUrl: INSTAGRAM_URL,
  facebookUrl: FACEBOOK_URL,
  tiktokUrl: TIKTOK_URL,
  youtubeUrl: YOUTUBE_URL,
} as unknown as Site);

const siteWithTwoNetworks = toSiteDefinition({
  ...SITE_ROW,
  instagramUrl: INSTAGRAM_URL,
  youtubeUrl: YOUTUBE_URL,
} as unknown as Site);

const siteWithEveryLink = toSiteDefinition({
  ...SITE_ROW,
  instagramUrl: INSTAGRAM_URL,
  facebookUrl: FACEBOOK_URL,
  tiktokUrl: TIKTOK_URL,
  youtubeUrl: YOUTUBE_URL,
  mapsUrl: MAPS_URL,
} as unknown as Site);

const siteWithPlace = toSiteDefinition({
  ...SITE_ROW,
  geoLat: -31.6107,
  geoLng: -60.6973,
  mapsUrl: MAPS_URL,
} as unknown as Site);

async function renderLanding() {
  const ui = await SiteHomePage();
  return render(ui);
}

/** The hero's section, through the one `h1` it owns. */
function heroSection(): HTMLElement {
  const heading = screen.getByRole("heading", { level: 1 });
  const section = heading.closest("section");

  if (!section) throw new Error("the h1 is not inside a section");

  return section;
}

/** The latest arrivals' section. */
function arrivalsSection(): HTMLElement {
  return screen.getByRole("region", { name: "Recién llegados al salón" });
}

/** The reserve block. */
function reserveSection(): HTMLElement {
  return screen.getByRole("region", { name: "Reservar vehículo" });
}

function howItWorksSection(): HTMLElement {
  return screen.getByRole("region", { name: "¿Cómo funciona?" });
}

function reviewsSection(): HTMLElement {
  return screen.getByRole("region", { name: "Reseñas de Google" });
}

function reelsSection(): HTMLElement {
  return screen.getByRole("region", {
    name: "Testimonios de clientes en Reels",
  });
}

/** The zero-kilometre band. */
function zeroKmSection(): HTMLElement {
  return screen.getByRole("region", { name: "¿Buscás 0 km?" });
}

/** The location block. */
function locationSection(): HTMLElement {
  return screen.getByRole("region", { name: "Nuestra ubicación" });
}

function networksSection(): HTMLElement {
  return screen.getByRole("region", { name: "Seguinos en nuestras redes" });
}

function faqsSection(): HTMLElement {
  return screen.getByRole("region", { name: "Preguntas frecuentes" });
}

const CAR_DEFAULTS = {
  version: null as string | null,
  year: 2025,
  kilometers: 0,
  type: "SUV",
  fuelType: "GASOLINE",
  transmission: "AUTOMATIC",
  currency: "ARS",
  status: "AVAILABLE",
  paymentMethods: [] as string[],
  images: [] as string[],
  createdAt: new Date("2026-03-01T00:00:00.000Z"),
};

type CarFixture = typeof CAR_DEFAULTS & {
  id: string;
  title: string;
  slug: string;
  price: number;
};

function car(
  overrides: Partial<CarFixture> &
    Pick<CarFixture, "id" | "title" | "slug" | "price">,
): CarFixture {
  return { ...CAR_DEFAULTS, ...overrides };
}

/**
 * The order `getPublicLatestCars` guarantees (`createdAt` descending): the page takes
 * the column from that order, so a mock handing back an unsorted pool would test an
 * input production never produces.
 */
function newestFirst(cars: CarFixture[]): CarFixture[] {
  return [...cars].sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
  );
}

/** Three 0 km units, deliberately not in price order in the read. */
const ZERO_KM = [
  car({
    id: "car-amarok",
    slug: "volkswagen-amarok-2025",
    title: "Volkswagen Amarok 2025",
    version: "V6 Highline",
    price: 62000000,
    images: ["volkswagen_amarok_2025_2"],
    paymentMethods: ["CONTADO", "CREDITO_PRENDARIO", "PERMUTA"],
    createdAt: new Date("2026-02-10T00:00:00.000Z"),
  }),
  car({
    id: "car-taos",
    slug: "volkswagen-taos-2025",
    title: "Volkswagen Taos 2025",
    version: "Highline",
    price: 39500000,
    images: ["volkswagen_taos_2025_1"],
    paymentMethods: ["CONTADO", "BNA_MAS"],
    createdAt: new Date("2026-02-01T00:00:00.000Z"),
  }),
  car({
    id: "car-tracker",
    slug: "chevrolet-tracker-2025",
    title: "Chevrolet Tracker 2025",
    version: "LTZ",
    price: 39900000,
    images: ["chevrolet_tracker_2025_1"],
    paymentMethods: ["CONTADO", "BNA_MAS", "TARJETA_CREDITO"],
    createdAt: new Date("2026-02-05T00:00:00.000Z"),
  }),
];

const STOCK_POOL = [
  ...ZERO_KM,
  car({
    id: "car-hilux",
    slug: "toyota-hilux-2022",
    title: "Toyota Hilux 2022",
    price: 45000000,
    year: 2022,
    kilometers: 60000,
    type: "PICKUP",
    images: ["toyota_hilux_3"],
    createdAt: new Date("2026-01-20T00:00:00.000Z"),
  }),
  car({
    id: "car-corolla-cross",
    slug: "toyota-corolla-cross-2023",
    title: "Toyota Corolla Cross 2023",
    price: 41000000,
    year: 2023,
    kilometers: 32000,
    images: ["toyota_corollacross_1"],
    createdAt: new Date("2026-01-18T00:00:00.000Z"),
  }),
  car({
    id: "car-ranger",
    slug: "ford-ranger-2021",
    title: "Ford Ranger 2021",
    price: 38000000,
    year: 2021,
    kilometers: 78000,
    type: "PICKUP",
    images: ["ford_ranger_1"],
    createdAt: new Date("2026-01-15T00:00:00.000Z"),
  }),
  car({
    id: "car-focus",
    slug: "ford-focus-2018",
    title: "Ford Focus 2018",
    price: 24000000,
    year: 2018,
    kilometers: 96000,
    images: ["ford_focus_1"],
    createdAt: new Date("2026-01-12T00:00:00.000Z"),
  }),
  // Newer than three of the rows above, and still not an arrival: it is not for sale.
  car({
    id: "car-reserved",
    slug: "fiat-cronos-2022",
    title: "Fiat Cronos 2022",
    price: 26000000,
    year: 2022,
    kilometers: 45000,
    status: "RESERVED",
    images: ["fiat_cronos_1"],
    createdAt: new Date("2026-01-25T00:00:00.000Z"),
  }),
  car({
    id: "car-sold",
    slug: "peugeot-208-2021",
    title: "Peugeot 208 2021",
    price: 22000000,
    year: 2021,
    kilometers: 91000,
    status: "SOLD",
    images: ["peugeot_208_1"],
    createdAt: new Date("2026-01-22T00:00:00.000Z"),
  }),
];

const STOCK_UNITS = [
  {
    id: "car-focus",
    slug: "ford-focus-2018",
    title: "Ford Focus 2018",
    year: 2018,
    kilometers: 96000,
    price: 24000000,
    currency: "ARS",
  },
  {
    id: "car-ranger",
    slug: "ford-ranger-2021",
    title: "Ford Ranger 2021",
    year: 2021,
    kilometers: 78000,
    price: 38000000,
    currency: "ARS",
  },
  {
    id: "car-taos",
    slug: "volkswagen-taos-2025",
    title: "Volkswagen Taos 2025",
    year: 2025,
    kilometers: 0,
    price: 39500000,
    currency: "ARS",
  },
  {
    id: "car-tracker",
    slug: "chevrolet-tracker-2025",
    title: "Chevrolet Tracker 2025",
    year: 2025,
    kilometers: 0,
    price: 39900000,
    currency: "ARS",
  },
  {
    id: "car-corolla-cross",
    slug: "toyota-corolla-cross-2023",
    title: "Toyota Corolla Cross 2023",
    year: 2023,
    kilometers: 32000,
    price: 41000000,
    currency: "ARS",
  },
  {
    id: "car-hilux",
    slug: "toyota-hilux-2022",
    title: "Toyota Hilux 2022",
    year: 2022,
    kilometers: 60000,
    price: 45000000,
    currency: "ARS",
  },
  {
    id: "car-amarok",
    slug: "volkswagen-amarok-2025",
    title: "Volkswagen Amarok 2025",
    year: 2025,
    kilometers: 0,
    price: 62000000,
    currency: "ARS",
  },
];

async function countByFilters(filters?: { maxKm?: number }): Promise<number> {
  return filters?.maxKm === 0 ? ZERO_KM.length : STOCK_POOL.length;
}

describe("the landing at /", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.getSiteDefinition.mockResolvedValue(site satisfies SiteDefinition);
    state.getPublicCarsList.mockResolvedValue(ZERO_KM);
    state.getPublicLatestCars.mockResolvedValue(newestFirst(STOCK_POOL));
    state.getPublicCarsCount.mockImplementation(countByFilters);
    state.getPublicStockUnits.mockResolvedValue(STOCK_UNITS);
    state.getPublicStockFloor.mockResolvedValue({
      count: STOCK_POOL.length,
      lowestPrice: 38000000,
      currency: "ARS",
    });
  });

  it("renders the header, the page's blocks and the footer, in that order", async () => {
    state.getSiteDefinition.mockResolvedValue(
      siteWithAllNetworks satisfies SiteDefinition,
    );

    await renderLanding();

    const banner = screen.getByRole("banner");
    const main = screen.getByRole("main");
    const footer = screen.getByRole("contentinfo");

    expect(banner.compareDocumentPosition(main)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(main.compareDocumentPosition(footer)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );

    const sections = within(main).getAllByRole("region");
    expect(sections).toHaveLength(10);
    expect(sections[0]).toBe(heroSection());
    expect(sections[1]).toBe(arrivalsSection());
    expect(sections[2]).toBe(reserveSection());
    expect(sections[3]).toBe(howItWorksSection());
    expect(sections[4]).toBe(zeroKmSection());
    expect(sections[5]).toBe(reviewsSection());
    expect(sections[6]).toBe(reelsSection());
    expect(sections[7]).toBe(locationSection());
    expect(sections[8]).toBe(networksSection());
    expect(sections[9]).toBe(faqsSection());
  }, 15_000);

  it("puts the 0 km band right after the process block, then the reviews, the reels and the location", async () => {
    await renderLanding();

    const zeroKm = zeroKmSection();
    const reviews = reviewsSection();
    const reels = reelsSection();

    expect(howItWorksSection().compareDocumentPosition(zeroKm)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(zeroKm.compareDocumentPosition(reviews)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(reviews.compareDocumentPosition(reels)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(reels.compareDocumentPosition(locationSection())).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it("puts the brand divider between the hero and the arrivals", async () => {
    state.getStockBrands.mockResolvedValue([
      { id: "brand-vw", name: "Volkswagen" },
      { id: "brand-toyota", name: "Toyota" },
    ]);

    await renderLanding();

    const divider = within(screen.getByRole("main")).getByRole("navigation", {
      name: "Marcas del catálogo",
    });

    expect(heroSection().compareDocumentPosition(divider)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(divider.compareDocumentPosition(arrivalsSection())).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(
      within(divider)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual(["/catalogo?brand=brand-vw", "/catalogo?brand=brand-toyota"]);
  });

  it("leaves the showroom and the later sections off the page for now", async () => {
    const { container } = await renderLanding();

    expect(
      screen.queryByRole("region", { name: "Ofertas de 0 km" }),
    ).toBeNull();
    expect(
      screen.queryByRole("complementary", {
        name: "Los seis autos del playón",
      }),
    ).toBeNull();
    expect(screen.queryByText("Por qué te conviene hacerlo acá")).toBeNull();
    expect(container.querySelector("#contacto")).toBeNull();
    expect(container.querySelector("#porque")).toBeNull();
    expect(container.querySelector("#pago")).toBeNull();
    expect(
      screen.queryByRole("link", { name: "Escribinos por WhatsApp" }),
    ).toBeNull();
  });

  it("closes with the one public footer, after the main content", async () => {
    await renderLanding();

    const footer = screen.getByRole("contentinfo");
    const main = screen.getByRole("main");

    expect(footer.tagName).toBe("FOOTER");
    expect(main.compareDocumentPosition(footer)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(footer.parentElement).toBe(main.parentElement);
    expect(
      within(footer).getByRole("navigation", { name: "Sitio" }),
    ).toBeTruthy();

    const hrefs = within(footer)
      .getAllByRole("link")
      .map((link) => link.getAttribute("href") ?? "");

    expect(hrefs.filter((href) => /#(porque|pago)/.test(href))).toEqual([]);
  });

  it("keeps every footer destination it had, as running text", async () => {
    state.getSiteDefinition.mockResolvedValue(siteWithEveryLink);

    await renderLanding();

    const footer = screen.getByRole("contentinfo");
    const destinations: [string, string][] = [
      [
        siteWithEveryLink.identity.contact.phoneDisplay,
        siteWithEveryLink.whatsapp.telHref,
      ],
      ["WhatsApp", siteWithEveryLink.whatsapp.href],
      ["Cómo llegar", MAPS_URL],
      ["Catálogo", "/catalogo"],
      ["Autos 0 km", "/catalogo?maxKm=0"],
      ["Últimos ingresos", "/#ingresos"],
      ["Reservar", "/#reserva"],
      ["¿Cómo funciona?", "/#como-funciona"],
      ["Instagram", INSTAGRAM_URL],
      ["Facebook", FACEBOOK_URL],
      ["TikTok", TIKTOK_URL],
      ["YouTube", YOUTUBE_URL],
      ["Acceso", "/admin"],
    ];

    for (const [name, href] of destinations) {
      expect(
        within(footer).getByRole("link", { name }).getAttribute("href"),
        name,
      ).toBe(href);
    }
  });

  it("reads as a colophon: the name first, no monospace, caps, rule, corner or shadow", async () => {
    await renderLanding();

    const footer = screen.getByRole("contentinfo");
    const name = within(footer).getByText("Autos del Sur");
    const devices = [
      "font-mono",
      "uppercase",
      "tracking-[",
      "border",
      "rounded",
      "shadow",
    ];

    expect(name.className).toContain("text-heading");
    expect(
      name.compareDocumentPosition(
        within(footer).getByRole("navigation", { name: "Sitio" }),
      ),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);

    for (const device of devices) {
      expect(footer.innerHTML, device).not.toContain(device);
    }

    expect(footer.querySelectorAll("svg, img")).toHaveLength(0);
  });

  it("prints only the profiles the site carries", async () => {
    state.getSiteDefinition.mockResolvedValue(
      siteWithTwoNetworks satisfies SiteDefinition,
    );

    await renderLanding();

    const footer = screen.getByRole("contentinfo");

    expect(
      within(footer).getByRole("link", { name: "Instagram" }),
    ).toBeTruthy();
    expect(within(footer).getByRole("link", { name: "YouTube" })).toBeTruthy();
    expect(within(footer).queryByRole("link", { name: "Facebook" })).toBeNull();
    expect(within(footer).queryByRole("link", { name: "TikTok" })).toBeNull();
  });

  it("prints the copyright and keeps the admin entry out of the public nav", async () => {
    await renderLanding();

    const footer = screen.getByRole("contentinfo");
    const admin = within(footer).getByRole("link", { name: "Acceso" });

    expect(admin.getAttribute("href")).toBe("/admin");
    expect(admin.closest("nav")).toBeNull();
    expect(footer.textContent).toContain(
      `© ${new Date().getFullYear()} ${site.identity.copyrightHolder}`,
    );
  });

  it("reads its inventory inside the site the URL names", async () => {
    await renderLanding();

    expect(state.getPublicLatestCars).toHaveBeenCalledWith(12);
    expect(state.getPublicStockFloor).toHaveBeenCalledWith();
  });

  it("reads the site's testimonials, with no scope to resolve", async () => {
    await renderLanding();

    expect(state.getPublishedReviews).toHaveBeenCalledWith();
    expect(state.getPublishedReviewSummary).toHaveBeenCalledWith();
  });

  it("publishes the site the URL names in its structured data", async () => {
    const { container } = await renderLanding();

    const script = container.querySelector(
      'script[type="application/ld+json"]',
    );
    expect(script).not.toBeNull();

    const jsonLd = JSON.parse(script?.textContent ?? "{}");

    expect(jsonLd["@type"]).toBe("AutoDealer");
    expect(jsonLd.name).toBe("Autos del Sur");
    expect(jsonLd.url).toBe(`${site.url}/`);
    expect(JSON.stringify(jsonLd)).not.toContain(demo.identity.name);
  });

  it("carries the scoped review summary into the structured data", async () => {
    state.getPublishedReviews.mockResolvedValueOnce([]);
    state.getPublishedReviewSummary.mockResolvedValueOnce(null);

    const { container } = await renderLanding();
    const first = JSON.parse(
      container.querySelector('script[type="application/ld+json"]')
        ?.textContent ?? "{}",
    );
    // No published rows, no rating claim: absent, not zero.
    expect(first).not.toHaveProperty("aggregateRating");

    vi.clearAllMocks();
    state.getSiteDefinition.mockResolvedValue(site);
    state.getPublishedReviewSummary.mockResolvedValueOnce({
      count: 2,
      average: 4.5,
    });
    state.getPublishedReviews.mockResolvedValueOnce([
      {
        id: "r1",
        authorName: "Ana",
        rating: 5,
        text: "Excelente",
        reviewedAt: "2026-08-01T12:00:00.000Z",
        photoPath: null,
        sortOrder: 1,
      },
      {
        id: "r2",
        authorName: "Diego",
        rating: 4,
        text: "Muy bien",
        reviewedAt: "2026-07-01T12:00:00.000Z",
        photoPath: null,
        sortOrder: 2,
      },
    ]);

    const { container: second } = await renderLanding();
    const jsonLd = JSON.parse(
      second.querySelector('script[type="application/ld+json"]')?.textContent ??
        "{}",
    );

    expect(jsonLd.aggregateRating).toMatchObject({
      ratingValue: 4.5,
      reviewCount: 2,
    });
  });

  it("fails loudly when the site row is missing, never with somebody's page", async () => {
    // The one failure left is an empty table: it must stop the page before it reads
    // inventory.
    state.getSiteDefinition.mockRejectedValue(
      new Error("No hay ningún sitio configurado"),
    );

    await expect(renderLanding()).rejects.toThrow("No hay ningún sitio");

    expect(state.getPublicLatestCars).not.toHaveBeenCalled();
  });

  it("renders the site's own name, not the demo pack's", async () => {
    await renderLanding();

    expect(screen.getByRole("link", { name: "Autos del Sur" })).toBeTruthy();
    expect(screen.queryByText(demo.identity.name)).toBeNull();
  });
});

/**
 * The header: the site's own masthead, with only the destinations this landing has.
 */
describe("the showroom header", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.getSiteDefinition.mockResolvedValue(site satisfies SiteDefinition);
  });

  it("prints the site's name as a two-line wordmark", async () => {
    await renderLanding();

    const header = screen.getByRole("banner");
    const mark = within(header).getByRole("link", { name: "Autos del Sur" });
    expect(mark.getAttribute("href")).toBe("/");

    const lines = [...mark.querySelectorAll("span")].map(
      (line) => line.textContent,
    );
    expect(lines).toEqual(["Autos", "del Sur"]);
    expect(mark.className).toContain("flex-col");
  });

  it("keeps the masthead to the wordmark, the search and the nav", async () => {
    await renderLanding();

    const banner = screen.getByRole("banner");
    const header = within(banner);

    // The owner's call: no contact units. The wordmark and the three
    // destinations are the only links, the search is the only field, and the
    // phone, the address and the hours are gone rather than emptied.
    expect(
      header.getAllByRole("link").map((link) => link.getAttribute("href")),
    ).toEqual(["/", "/", "#ingresos", "/catalogo"]);
    expect(header.queryByText("Ventas")).toBeNull();
    expect(header.queryByText("Service")).toBeNull();
    expect(header.queryByText("Repuestos")).toBeNull();
    expect(header.queryByText("Cómo llegar")).toBeNull();
    expect(header.queryByText("San Martín 100, Santa Fe")).toBeNull();
    expect(header.queryByText("Lun a Vie 9–18 hs")).toBeNull();

    // One list left: the nav's row, with no contact wrapper beside it.
    expect(banner.querySelectorAll("ul")).toHaveLength(1);
  });

  it("links only the destinations the landing has", async () => {
    await renderLanding();

    const nav = screen.getByRole("navigation", { name: "Principal" });

    expect(
      within(nav)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual(["/", "#ingresos", "/catalogo"]);

    expect(within(nav).getAllByRole("listitem")).toHaveLength(3);
  });

  it("searches from the masthead with the catalogue's own field", async () => {
    await renderLanding();

    const form = within(screen.getByRole("banner")).getByRole("search");

    // `/catalogo` reads `q` for the header search. Another parameter name would
    // land the visitor on the full stock with nothing filtered.
    expect(form.getAttribute("action")).toBe("/catalogo");

    const field = within(form).getByRole("searchbox", {
      name: "Buscar en el catálogo",
    });
    expect(field.getAttribute("name")).toBe("q");
    expect(field.getAttribute("placeholder")).toBe("Marca, modelo o versión");

    expect(within(form).getByRole("button", { name: "Buscar" })).toBeTruthy();
  });

  it("leaves the nav's row to the nav", async () => {
    await renderLanding();

    const nav = screen.getByRole("navigation", { name: "Principal" });

    expect(within(nav).queryByRole("search")).toBeNull();
    expect(within(nav).getAllByRole("listitem")).toHaveLength(3);
  });

  it("draws the logo the site uploaded instead of the text wordmark", async () => {
    state.getSiteDefinition.mockResolvedValue(
      siteWithLogo satisfies SiteDefinition,
    );

    await renderLanding();

    const header = within(screen.getByRole("banner"));
    const mark = header.getByRole("link", { name: "Autos del Sur" });
    expect(mark.getAttribute("href")).toBe("/");

    // `next/image` routes a local path through the optimiser: `src` holds the path.
    const logo = mark.querySelector("img");
    expect(logo).not.toBeNull();
    expect(decodeURIComponent(logo?.getAttribute("src") ?? "")).toContain(
      "/logos/autos-del-sur.svg",
    );

    expect(mark.querySelectorAll("span")).toHaveLength(0);
  });
});

/**
 * The folio: the chapter the visitor is in, in the page's margin. The observer
 * is stubbed here because jsdom has none, which is also what the no-observer
 * case below is made of.
 */
describe("the folio", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.getSiteDefinition.mockResolvedValue(site satisfies SiteDefinition);
    state.getPublicCarsList.mockResolvedValue(ZERO_KM);
    state.getPublicLatestCars.mockResolvedValue(newestFirst(STOCK_POOL));
    state.getPublicCarsCount.mockImplementation(countByFilters);
    state.getPublicStockUnits.mockResolvedValue(STOCK_UNITS);
    state.getPublicStockFloor.mockResolvedValue({
      count: STOCK_POOL.length,
      lowestPrice: 38000000,
      currency: "ARS",
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("is silent, and hides nothing, when the browser has no observer", async () => {
    state.getSiteDefinition.mockResolvedValue(
      siteWithAllNetworks satisfies SiteDefinition,
    );

    await renderLanding();

    expect(screen.queryByRole("navigation", { name: "Capítulos" })).toBeNull();
    expect(
      within(screen.getByRole("main")).getAllByRole("region"),
    ).toHaveLength(10);
  });

  it("names the chapter the landing opens on, as a link to that chapter", async () => {
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(_callback: IntersectionObserverCallback) {}
        observe() {}
        unobserve() {}
        disconnect() {}
        takeRecords(): IntersectionObserverEntry[] {
          return [];
        }
      },
    );

    await renderLanding();

    const folio = screen.getByRole("navigation", { name: "Capítulos" });
    const link = within(folio).getByRole("link");

    expect(link.textContent).toBe("Portada");
    expect(link.getAttribute("href")).toBe("#hero-title");
    expect(folio.getAttribute("aria-live")).toBeNull();
    expect(folio.innerHTML).not.toContain("font-mono");
    expect(folio.innerHTML).not.toContain("uppercase");
  });

  it("sits in the page's own container, above the content, with no column of its own", async () => {
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(_callback: IntersectionObserverCallback) {}
        observe() {}
        unobserve() {}
        disconnect() {}
        takeRecords(): IntersectionObserverEntry[] {
          return [];
        }
      },
    );

    await renderLanding();

    const folio = screen.getByRole("navigation", { name: "Capítulos" });
    const main = screen.getByRole("main");
    const banner = screen.getByRole("banner");

    expect(folio.closest('[data-slot="container"]')).not.toBeNull();
    expect(folio.closest("main")).toBeNull();
    expect(
      folio.compareDocumentPosition(main) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    for (const layer of ["fixed", "absolute", "sticky"]) {
      expect(folio.className).not.toContain(layer);
    }
    expect(main.className).not.toMatch(/col-(start|span)/);
    expect(main.className).not.toMatch(/width|max-w/);
    expect(folio.parentElement?.className).not.toMatch(/grid-cols-\[/);
    expect(banner.className).not.toContain("fixed");
    expect(banner.className).not.toContain("sticky");
  });
});

describe("the hero", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.getSiteDefinition.mockResolvedValue(site satisfies SiteDefinition);
    state.getPublicLatestCars.mockResolvedValue(newestFirst(ZERO_KM));
    state.getPublicStockFloor.mockResolvedValue({
      count: 18,
      lowestPrice: 62000000,
      currency: "ARS",
    });
  });

  it("is the title page: one h1 on the page, and its section is named by it", async () => {
    await renderLanding();

    const headings = screen.getAllByRole("heading", { level: 1 });

    expect(headings).toHaveLength(1);
    expect(headings[0].textContent).toBe("El precio final, a la vista.");
    expect(headings[0].id).toBeTruthy();
    expect(heroSection().getAttribute("aria-labelledby")).toBe(headings[0].id);
  });

  it("sets the headline at the display step, and nothing else on the page at that size", async () => {
    const { container } = await renderLanding();

    const heading = screen.getByRole("heading", { level: 1 });
    const classes = heading.className.split(/\s+/);

    expect(classes).toContain("text-display");
    expect(classes.filter((name) => name.startsWith("text-["))).toEqual([]);
    expect(classes.filter((name) => /^(tracking|leading)-/.test(name))).toEqual(
      [],
    );
    expect(container.querySelectorAll(".text-display")).toHaveLength(1);
  });

  it("prints the sentence at the lead step, with the site's own locality", async () => {
    await renderLanding();

    const sentence = within(heroSection()).getByText(/^Un salón en Santa Fe:/);
    const classes = sentence.className.split(/\s+/);

    expect(sentence.tagName).toBe("P");
    expect(sentence.textContent).toBe(
      "Un salón en Santa Fe: cada unidad publicada con su precio y su forma de pago. La permuta, la financiación y los papeles los resolvemos nosotros.",
    );
    expect(classes).toContain("text-lead");
    expect(classes.filter((name) => name.startsWith("text-["))).toEqual([]);
    expect(classes.filter((name) => /^(tracking|leading)-/.test(name))).toEqual(
      [],
    );
  });

  it("offers one flat action into the catalogue, with no icon on the label", async () => {
    await renderLanding();

    const links = within(heroSection()).getAllByRole("link");

    expect(links).toHaveLength(1);
    expect(links[0].textContent).toBe("Ver el stock");
    expect(links[0].getAttribute("href")).toBe("/catalogo");
    expect(links[0].querySelector("svg, img")).toBeNull();
  });

  it("closes on the imprint row, with the address, the hours and the published count", async () => {
    await renderLanding();

    const imprint = heroSection().querySelector('[data-slot="hero-imprint"]');

    expect(imprint).not.toBeNull();
    expect(
      [...(imprint?.children ?? [])].map((block) => block.textContent),
    ).toEqual([
      "San Martín 100, Santa Fe",
      "Lun a Vie 9–18 hs",
      "18 unidades publicadas",
    ]);
    expect(imprint?.className).toContain("text-fine");
    expect(imprint?.textContent).not.toMatch(/[·•|:]/);
  });

  it("sets the imprint beside the headline, in the block's right column", async () => {
    await renderLanding();

    const hero = heroSection();
    const imprint = hero.querySelector('[data-slot="hero-imprint"]');
    const grid = imprint?.closest(".grid");

    expect(grid).not.toBeNull();
    expect(imprint?.className).toContain("lg:col-start-10");
    expect(imprint?.className).toContain("lg:row-start-1");

    const classes = hero.className.split(/\s+/);
    expect(classes).toContain("bg-paper");
    expect(classes.filter((name) => /^border(-|$)/.test(name))).toEqual([]);
    expect(classes.filter((name) => /^shadow/.test(name))).toEqual([]);
  });

  it("puts no photograph above the fold", async () => {
    await renderLanding();

    expect(
      heroSection().querySelectorAll("img, picture, video, figure"),
    ).toHaveLength(0);
  });

  it("keeps to type on paper: no monospace, no upper-case label, no centred copy", async () => {
    await renderLanding();

    const hero = heroSection().innerHTML;

    expect(hero).not.toContain("font-mono");
    expect(hero).not.toContain("uppercase");
    expect(hero).not.toContain("text-center");
  });

  it("says one unit, in the singular, when the site has published just one", async () => {
    state.getPublicStockFloor.mockResolvedValue({
      count: 1,
      lowestPrice: 62000000,
      currency: "ARS",
    });

    await renderLanding();

    expect(within(heroSection()).getByText("1 unidad publicada")).toBeTruthy();
  });

  it("keeps its action, and counts none, when the site has published no car", async () => {
    state.getPublicLatestCars.mockResolvedValue([]);
    state.getPublicStockFloor.mockResolvedValue({
      count: 0,
      lowestPrice: null,
      currency: null,
    });

    await renderLanding();

    const hero = heroSection();

    expect(
      within(hero).getByRole("link", { name: "Ver el stock" }),
    ).toBeTruthy();
    expect(within(hero).getByText("0 unidades publicadas")).toBeTruthy();
  });
});

/** The arrivals slice (S7): the latest units, from the catalogue `/catalogo` reads. */
describe("the latest arrivals", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.getSiteDefinition.mockResolvedValue(site satisfies SiteDefinition);
    state.getPublicCarsList.mockResolvedValue(ZERO_KM);
    state.getPublicLatestCars.mockResolvedValue(newestFirst(STOCK_POOL));
    state.getPublicStockFloor.mockResolvedValue({
      count: STOCK_POOL.length,
      lowestPrice: 38000000,
      currency: "ARS",
    });
  });

  function arrivals(): HTMLElement {
    return arrivalsSection();
  }

  function spreads(): HTMLElement[] {
    return [
      ...arrivals().querySelectorAll<HTMLElement>('[data-slot="arrival"]'),
    ];
  }

  it("prints the six most recent available units, in the read's order", async () => {
    await renderLanding();

    const rows = spreads();

    expect(rows).toHaveLength(6);
    expect(rows.map((row) => row.querySelector("h3")?.textContent)).toEqual([
      "Volkswagen Amarok 2025",
      "Chevrolet Tracker 2025",
      "Volkswagen Taos 2025",
      "Toyota Hilux 2022",
      "Toyota Corolla Cross 2023",
      "Ford Ranger 2021",
    ]);
    expect(
      rows.map((row) => row.querySelector("a")?.getAttribute("href")),
    ).toEqual([
      "/autos/volkswagen-amarok-2025",
      "/autos/chevrolet-tracker-2025",
      "/autos/volkswagen-taos-2025",
      "/autos/toyota-hilux-2022",
      "/autos/toyota-corolla-cross-2023",
      "/autos/ford-ranger-2021",
    ]);
  });

  it("leaves out a reserved or a sold unit", async () => {
    await renderLanding();

    const list = within(arrivals());

    expect(list.queryByText("Fiat Cronos 2022")).toBeNull();
    expect(list.queryByText("Peugeot 208 2021")).toBeNull();
  });

  it("states the stock's own count and lowest price above the list", async () => {
    await renderLanding();

    const section = arrivals();
    const figures = section.querySelector('[data-slot="stock-figures"]');
    const list = section.querySelector('[data-slot="arrivals-list"]');

    expect(within(section).getByText("9 unidades publicadas")).toBeTruthy();
    expect(
      figures?.querySelector('[data-slot="stock-count"]')?.textContent,
    ).toBe("9 unidades publicadas");
    expect(
      figures?.querySelector('[data-slot="stock-price"]')?.textContent,
    ).toBe(formatPrice(38000000, "ARS"));
    expect(figures?.compareDocumentPosition(list as Node)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it("prints each unit's title, its year, kilometres and fuel, and its price", async () => {
    await renderLanding();

    const [amarok] = spreads();

    expect(within(amarok).getByText("2025, 0 km, Nafta.")).toBeTruthy();
    expect(
      amarok.querySelector('[data-slot="arrival-price"]')?.textContent,
    ).toBe(formatPrice(62000000, "ARS"));
  });

  it("is a spread, not a card grid: no card, border, radius, shadow or tint", async () => {
    await renderLanding();

    const section = arrivals();
    const list = section.querySelector(
      '[data-slot="arrivals-list"]',
    ) as HTMLElement;
    const boxed = [...list.querySelectorAll("*")].filter((element) =>
      /(^|\s)(border-|rounded-|shadow-|bg-[a-z])/.test(
        element.getAttribute("class") ?? "",
      ),
    );

    expect(boxed).toHaveLength(0);
    expect(section.querySelector("article")).toBeNull();
    expect(section.querySelector("ul")?.className).not.toContain("grid");
    expect(section.innerHTML).not.toContain("font-mono");
    expect(section.innerHTML).not.toContain("uppercase");
  });

  it("moves each photograph inside its own column, inside a bounded travel", async () => {
    await renderLanding();

    for (const row of spreads()) {
      const frames = row.querySelectorAll('[data-slot="parallax"]');

      expect(frames).toHaveLength(1);

      const frame = frames[0] as HTMLElement;
      const travel = Number(frame.dataset.travel);

      expect(frame.className).toContain("aspect-4/3");
      expect(travel).toBeGreaterThan(0);
      expect(travel).toBeLessThan(200);
      expect(frame.querySelector("img")?.className).toContain("object-cover");
    }
  });

  it("offers one action to the whole catalogue, below the list", async () => {
    await renderLanding();

    const section = arrivals();
    const actions = section.querySelectorAll('[data-slot="arrivals-action"]');

    expect(actions).toHaveLength(1);

    const links = within(actions[0] as HTMLElement).getAllByRole("link");

    expect(links).toHaveLength(1);
    expect(links[0].textContent).toBe("Ver todo el stock");
    expect(links[0].getAttribute("href")).toBe("/catalogo");
    expect(
      (actions[0] as HTMLElement).compareDocumentPosition(
        section.querySelector('[data-slot="arrivals-list"]') as Node,
      ),
    ).toBe(Node.DOCUMENT_POSITION_PRECEDING);
  });

  it("states the count and no price when the stock is empty, and keeps the anchor", async () => {
    state.getPublicCarsList.mockResolvedValue([]);
    state.getPublicLatestCars.mockResolvedValue([]);
    state.getPublicStockUnits.mockResolvedValue([]);
    state.getPublicStockFloor.mockResolvedValue({
      count: 0,
      lowestPrice: null,
      currency: null,
    });

    const { container } = await renderLanding();
    const section = arrivals();

    expect(container.querySelector("#ingresos")).toBe(section);
    expect(within(section).getByText("0 unidades publicadas")).toBeTruthy();
    expect(section.querySelector('[data-slot="stock-price"]')).toBeNull();
    expect(section.querySelector('[data-slot="arrivals-list"]')).toBeNull();
    expect(section.querySelector('[data-slot="gap-band"]')).toBeNull();
    expect(within(section).queryAllByRole("listitem")).toHaveLength(0);
    expect(
      within(section).getByRole("link", { name: "Ver todo el stock" }),
    ).toBeTruthy();
  });
});

describe("the gap that closes the stock section", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.getSiteDefinition.mockResolvedValue(site satisfies SiteDefinition);
    state.getPublicCarsList.mockResolvedValue(ZERO_KM);
    state.getPublicLatestCars.mockResolvedValue(newestFirst(STOCK_POOL));
    state.getPublicCarsCount.mockImplementation(countByFilters);
    state.getPublicStockUnits.mockResolvedValue(STOCK_UNITS);
    Element.prototype.scrollIntoView = vi.fn();
  });

  function band(): HTMLElement {
    const element = arrivalsSection().querySelector<HTMLElement>(
      '[data-slot="gap-band"]',
    );

    if (!element) throw new Error("the band is not in the stock section");

    return element;
  }

  function bandRows(): HTMLElement[] {
    return [...band().querySelectorAll<HTMLElement>('[data-slot="gap-row"]')];
  }

  function amountField(): HTMLInputElement {
    return within(band()).getByLabelText(
      /¿Cuánto podés poner\?/,
    ) as HTMLInputElement;
  }

  function gaps(): string[] {
    return [...band().querySelectorAll('[data-slot="gap-line"]')].map(
      (line) => line.textContent ?? "",
    );
  }

  function answer(): string {
    return band().querySelector('[data-slot="gap-answer"]')?.textContent ?? "";
  }

  it("closes the stock section on the dark field, with no heading of its own", async () => {
    await renderLanding();

    const section = arrivalsSection();
    const element = band();
    const action = section.querySelector('[data-slot="arrivals-action"]');

    expect(element.className.split(/\s+/)).toEqual(
      expect.arrayContaining(["bg-field", "text-field-ink"]),
    );
    expect(element.querySelector('[data-slot="container"]')).not.toBeNull();
    expect(action?.compareDocumentPosition(element)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(within(section).getAllByRole("heading", { level: 2 })).toHaveLength(
      1,
    );
    expect(element.querySelectorAll("h1, h2, h3, h4, h5, h6")).toHaveLength(0);
    expect(element.closest("section")).toBe(section);
    expect(element.querySelectorAll('section, [role="region"]')).toHaveLength(
      0,
    );

    const reserve = reserveSection();

    expect(element.compareDocumentPosition(reserve)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(reserve.className.split(/\s+/)).toContain("bg-paper");
  });

  it("prints one row per unit of the read, in its order, with its published price", async () => {
    await renderLanding();

    const rows = bandRows();

    expect(rows).toHaveLength(STOCK_UNITS.length);
    expect(
      rows.map(
        (row) => row.querySelector('[data-slot="gap-title"]')?.textContent,
      ),
    ).toEqual(STOCK_UNITS.map((unit) => unit.title));
    expect(
      rows.map(
        (row) => row.querySelector('[data-slot="gap-price"]')?.textContent,
      ),
    ).toEqual(
      STOCK_UNITS.map((unit) => formatPrice(unit.price, unit.currency)),
    );
    expect(state.getPublicStockUnits).toHaveBeenCalledWith();
  });

  it("leaves the rows, the prices and the anchors on the page until someone types", async () => {
    await renderLanding();

    const rows = bandRows();

    expect(amountField().value).toBe("");
    expect(answer()).toBe("");
    expect(gaps()).toHaveLength(0);
    expect(
      rows.map((row) =>
        row.querySelector('[data-slot="gap-action"]')?.getAttribute("href"),
      ),
    ).toEqual(STOCK_UNITS.map(() => "#reserva"));
    expect(band().textContent).not.toContain("te alcanza");
    expect(band().textContent).not.toContain("te faltan");
  });

  it("answers the typed amount row by row, with the exact difference", async () => {
    const user = userEvent.setup();
    await renderLanding();

    await user.type(amountField(), "30000000");

    expect(amountField().value).toBe("30.000.000");
    expect(gaps()).toEqual([
      "te alcanza",
      `te faltan ${formatPrice(38000000 - 30000000, "ARS")}`,
      `te faltan ${formatPrice(39500000 - 30000000, "ARS")}`,
      `te faltan ${formatPrice(39900000 - 30000000, "ARS")}`,
      `te faltan ${formatPrice(41000000 - 30000000, "ARS")}`,
      `te faltan ${formatPrice(45000000 - 30000000, "ARS")}`,
      `te faltan ${formatPrice(62000000 - 30000000, "ARS")}`,
    ]);
  });

  it("counts how many units the amount reaches, out of the read", async () => {
    const user = userEvent.setup();
    await renderLanding();

    await user.type(amountField(), "30000000");

    expect(answer()).toBe("Alcanzás 1 de 7 unidades");

    await user.clear(amountField());
    await user.type(amountField(), "40000000");

    expect(answer()).toBe("Alcanzás 4 de 7 unidades");
  });

  it("computes the gap and nothing else: no rate, no instalment, no percentage", async () => {
    const user = userEvent.setup();
    await renderLanding();

    await user.type(amountField(), "30000000");

    const text = band().textContent ?? "";

    expect(text).not.toMatch(/%/);
    expect(text).not.toMatch(
      /cuota|tasa|inter[eé]s|instalaci[oó]n|mensual|anticipo|valuaci[oó]n/i,
    );

    const figures = [...text.matchAll(/\$\s*([\d.]+)/g)].map((hit) =>
      Number((hit[1] as string).replaceAll(".", "")),
    );
    const allowed = new Set([
      ...STOCK_UNITS.map((unit) => unit.price),
      ...STOCK_UNITS.map((unit) => Math.max(unit.price - 30000000, 0)),
    ]);

    expect(figures.length).toBeGreaterThan(0);

    for (const figure of figures) {
      expect(allowed.has(figure)).toBe(true);
    }
  });

  it("hands the chosen unit to the reserve form, with the select already set", async () => {
    const user = userEvent.setup();
    await renderLanding();

    const reserve = reserveSection();
    const select = within(reserve).getByLabelText(
      /¿Qué unidad te interesa\?/,
    ) as HTMLSelectElement;
    const row = bandRows().find(
      (item) =>
        item.querySelector('[data-slot="gap-title"]')?.textContent ===
        "Volkswagen Taos 2025",
    ) as HTMLElement;

    expect(select.value).toBe("");

    await user.click(within(row).getByRole("link", { name: "Reservar" }));

    expect(select.value).toBe("volkswagen-taos-2025");
    expect(document.activeElement).toBe(select);
    expect(
      within(reserve).queryByLabelText(/¿Qué estás buscando\?/),
    ).toBeNull();
  });

  it("hands a unit to the form even when it is not one of the six newest", async () => {
    const user = userEvent.setup();
    await renderLanding();

    const select = within(reserveSection()).getByLabelText(
      /¿Qué unidad te interesa\?/,
    ) as HTMLSelectElement;
    const row = bandRows().find(
      (item) =>
        item.querySelector('[data-slot="gap-title"]')?.textContent ===
        "Ford Focus 2018",
    ) as HTMLElement;

    await user.click(within(row).getByRole("link", { name: "Reservar" }));

    const handed = STOCK_UNITS.find((unit) => unit.title === "Ford Focus 2018");
    expect(select.value).toBe(handed?.slug);
    expect(document.activeElement).toBe(select);
  });
});

/**
 * A cached read is what `unstable_cache` stored, `JSON.parse`d back, so every `Date`
 * column arrives as an ISO string. The mocks elsewhere hand back real `Date`s, which
 * is why this shape is built by hand: the day it changed, the page threw.
 */
describe("the landing when the data cache answers JSON", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.getSiteDefinition.mockResolvedValue(site satisfies SiteDefinition);
    state.getPublicCarsCount.mockImplementation(countByFilters);
  });

  it("renders the hero and the arrivals when both reads arrive serialised", async () => {
    state.getPublicCarsList.mockResolvedValue(
      JSON.parse(JSON.stringify(ZERO_KM)),
    );
    state.getPublicLatestCars.mockResolvedValue(
      JSON.parse(JSON.stringify(newestFirst(STOCK_POOL))),
    );
    state.getPublicStockUnits.mockResolvedValue(
      JSON.parse(JSON.stringify(STOCK_UNITS)),
    );

    await renderLanding();

    expect(screen.getByRole("heading", { level: 1 })).toBeTruthy();
    expect(
      arrivalsSection().querySelectorAll('[data-slot="arrival"]'),
    ).toHaveLength(6);
    expect(
      arrivalsSection().querySelectorAll('[data-slot="gap-row"]'),
    ).toHaveLength(STOCK_UNITS.length);
  });
});

describe("the blocks after the arrivals", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.getSiteDefinition.mockResolvedValue(site satisfies SiteDefinition);
    state.getPublicCarsList.mockResolvedValue(ZERO_KM);
    state.getPublicLatestCars.mockResolvedValue(newestFirst(STOCK_POOL));
    state.getPublicCarsCount.mockImplementation(countByFilters);
  });

  it("gives each block a second-level heading that names its section", async () => {
    await renderLanding();

    const blocks: [HTMLElement, string][] = [
      [reserveSection(), "Reservar vehículo"],
      [howItWorksSection(), "¿Cómo funciona?"],
      [zeroKmSection(), "¿Buscás 0 km?"],
    ];

    for (const [block, title] of blocks) {
      const heading = within(block).getByRole("heading", { level: 2 });
      expect(heading.textContent).toBe(title);
      expect(heading.id).toBeTruthy();
      expect(block.getAttribute("aria-labelledby")).toBe(heading.id);
    }

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });

  it("offers every unit in stock, with its price, and the way out", async () => {
    await renderLanding();

    const reserve = reserveSection();
    const select = within(reserve).getByLabelText(
      /¿Qué unidad te interesa\?/,
    ) as HTMLSelectElement;

    expect(select.hasAttribute("required")).toBe(true);
    expect([...select.options].map((option) => option.textContent)).toEqual([
      "Elegí una unidad",
      ...STOCK_UNITS.map(
        (unit) => `${unit.title} · ${formatPrice(unit.price, unit.currency)}`,
      ),
      "No la encontré: busco otra cosa",
    ]);
    expect(select.options[0].value).toBe("");
    expect(select.options[1].value).toBe(STOCK_UNITS[0].slug);
    expect(select.options[select.options.length - 1].value).not.toBe("");

    expect(
      within(reserve)
        .queryAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).not.toContain("#consulta");
  });

  it("carries one lead form, with no second block to choose between", async () => {
    const { container } = await renderLanding();

    expect(container.querySelectorAll("main form")).toHaveLength(1);
    expect(
      within(reserveSection()).getByLabelText(/¿Qué unidad te interesa\?/),
    ).toBeTruthy();

    expect(
      screen.queryByRole("region", { name: "¿No ves el vehículo que buscás?" }),
    ).toBeNull();
    expect(container.querySelector("#consulta")).toBeNull();
  });

  it("points the zero-km band at the catalogue's own filter, with nothing else", async () => {
    await renderLanding();

    const band = zeroKmSection();
    const action = within(band).getByRole("link", { name: "Ver los 0 km" });

    expect(action.getAttribute("href")).toBe("/catalogo?maxKm=0");
    expect(within(band).queryByRole("form")).toBeNull();
    expect(within(band).queryAllByRole("listitem")).toHaveLength(0);
  });
});

describe("the process block", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.getSiteDefinition.mockResolvedValue(site satisfies SiteDefinition);
    state.getPublicCarsList.mockResolvedValue(ZERO_KM);
    state.getPublicLatestCars.mockResolvedValue(newestFirst(STOCK_POOL));
    state.getPublicCarsCount.mockImplementation(countByFilters);
  });

  it("prints the three steps, in order, with no numbering device", async () => {
    await renderLanding();

    const section = howItWorksSection();
    const list = section.querySelector("ol");
    const steps = within(section).getAllByRole("listitem");

    expect(list).not.toBeNull();
    expect(steps).toHaveLength(3);
    expect(steps.every((step) => list?.contains(step))).toBe(true);

    expect(steps.map((step) => step.querySelector("h3")?.textContent)).toEqual([
      "Tasamos tu usado el mismo día",
      "El saldo lo financiás",
      "Y los papeles los resolvemos nosotros",
    ]);

    expect(steps.map((step) => step.querySelector("p")?.textContent)).toEqual([
      "Traés el vehículo, lo revisamos y te decimos cuánto vale como parte de pago ahí mismo. Ese número es el que descuenta del precio de la unidad que te llevás.",
      "Lo que falta después de tu parte de pago va a crédito: +Autos con BNA, prendario o una combinación. Te mostramos la cuota antes de firmar, no después.",
      "Verificación del automotor, informe de dominio y revisión mecánica al día. La transferencia la coordinamos nosotros: te vas con el auto y con los papeles.",
    ]);

    for (const step of steps) {
      expect(step.querySelector("h3")?.className).toContain("text-heading");
      expect(step.querySelector("p")?.className).toContain("text-body");
      expect(step.querySelector("span")).toBeNull();
    }

    expect(section.innerHTML).not.toMatch(/Paso\s*\d/);
    expect(section.innerHTML).not.toMatch(/>0\d</);
  });

  it("wipes each passage in with a reveal that carries its reduced-motion fallback", async () => {
    await renderLanding();

    const section = howItWorksSection();
    const steps = within(section).getAllByRole("listitem");
    const reveals = [...section.querySelectorAll('[data-slot="reveal"]')];

    expect(reveals).toHaveLength(3);

    for (const [index, step] of steps.entries()) {
      const reveal = step.querySelector(
        '[data-slot="reveal"]',
      ) as HTMLElement | null;

      expect(reveal).not.toBeNull();
      expect(reveal?.contains(step.querySelector("h3"))).toBe(true);
      expect(reveal?.className).toContain("motion-reduce:transition-none");
      expect(reveal?.style.transitionDelay).toBe(`${index * 70}ms`);
      expect(reveal?.style.clipPath).toBe("");
    }
  });

  it("ledgers the four payment routes with what each one asks for", async () => {
    await renderLanding();

    const section = howItWorksSection();
    const terms = within(section).getAllByRole("term");
    const rows = within(section).getAllByRole("definition");

    expect(terms.map((term) => term.textContent)).toEqual([
      "Parte de pago",
      "Banco Nación",
      "Prendario",
      "Llave por llave",
    ]);

    expect(
      rows.map((row) =>
        [...row.querySelectorAll("p")].map((p) => p.textContent),
      ),
    ).toEqual([
      [
        "Entregás tu vehículo",
        "Auto, moto, camioneta o utilitario. Lo tasamos y ese valor se descuenta del precio de la unidad que te llevás.",
      ],
      [
        "+Autos con BNA",
        "Préstamo personal para comprar el auto: hasta $100.000.000, de 12 a 60 cuotas, sin prenda y sin ser cliente del banco. Te acompañamos con el trámite.",
      ],
      [
        "Crédito con el auto en garantía",
        "Tasa fija en pesos y hasta 60 meses, sobre el saldo que queda después de la parte de pago.",
      ],
      [
        "Si tu usado cubre el valor",
        "Entregás y te llevás sin financiación. Coordinamos las dos transferencias y las verificaciones.",
      ],
    ]);

    expect(
      within(section).getByText(
        "Sujeto a evaluación crediticia. Montos, plazos y tasas los define cada banco y te los confirmamos antes de avanzar.",
      ),
    ).toBeTruthy();
  });

  it("is a section named by its own h2, with the hero still the only h1", async () => {
    await renderLanding();

    const section = howItWorksSection();
    const heading = within(section).getByRole("heading", {
      level: 2,
      name: "¿Cómo funciona?",
    });

    expect(section.id).toBe("como-funciona");
    expect(section.getAttribute("aria-labelledby")).toBe(heading.id);
    expect(
      within(section).queryAllByRole("heading", { level: 1 }),
    ).toHaveLength(0);

    const container = section.querySelector('[data-slot="container"]');

    expect(container).not.toBeNull();
    expect(container?.contains(heading)).toBe(true);
    expect(within(section).getAllByRole("heading", { level: 2 })).toHaveLength(
      1,
    );
    expect(within(section).getAllByRole("heading", { level: 3 })).toHaveLength(
      4,
    );
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });

  it("offers one action, and it is the way back to the reserve form", async () => {
    const { container } = await renderLanding();

    const section = howItWorksSection();
    const links = within(section).getAllByRole("link");

    expect(links).toHaveLength(1);
    expect(links[0].getAttribute("href")).toBe("#reserva");
    expect(links[0].textContent).toBe("Reservar vehículo");

    expect(within(section).queryByRole("form")).toBeNull();
    expect(container.querySelectorAll("main form")).toHaveLength(1);
  });

  it("keeps to the tokens and the shared container, with none of the old idioms", async () => {
    await renderLanding();

    const section = howItWorksSection();

    expect(section.outerHTML).not.toContain("text-black");

    const handwritten = [...section.querySelectorAll("*")].filter(
      (element) =>
        (element.getAttribute("class") ?? "").includes("max-w-[1320px]") &&
        element.getAttribute("data-slot") !== "container",
    );

    expect(handwritten).toHaveLength(0);
  });

  it("carries no monospace, tracked caps, rule, box, corner or shadow in either paper section", async () => {
    await renderLanding();

    const devices = [
      "font-mono",
      "uppercase",
      "tracking-[",
      "border",
      "rounded",
      "shadow",
      "divide-",
      "list-decimal",
    ];

    for (const section of [howItWorksSection(), zeroKmSection()]) {
      for (const device of devices) {
        expect(section.innerHTML, `${section.id}: ${device}`).not.toContain(
          device,
        );
      }
    }
  });
});

describe("the zero-kilometre band", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.getSiteDefinition.mockResolvedValue(site satisfies SiteDefinition);
    state.getPublicCarsList.mockResolvedValue(ZERO_KM);
    state.getPublicLatestCars.mockResolvedValue(newestFirst(STOCK_POOL));
    state.getPublicCarsCount.mockImplementation(countByFilters);
  });

  it("keeps its heading, its copy and the one way to the filter", async () => {
    await renderLanding();

    const band = zeroKmSection();
    const heading = within(band).getByRole("heading", { level: 2 });

    expect(band.id).toBe("cero-km");
    expect(heading.textContent).toBe("¿Buscás 0 km?");
    expect(band.getAttribute("aria-labelledby")).toBe(heading.id);
    expect(
      within(band).getByText(
        "Los 0 km del catálogo, con precio y forma de pago a la vista.",
      ),
    ).toBeTruthy();

    const links = within(band).getAllByRole("link");

    expect(links).toHaveLength(1);
    expect(links[0].getAttribute("href")).toBe("/catalogo?maxKm=0");
    expect(links[0].textContent).toBe("Ver los 0 km");
    expect(within(band).queryAllByRole("listitem")).toHaveLength(0);
  });

  it("prints the zero-kilometre count the database returned, not the stock total", async () => {
    await renderLanding();

    const figure = zeroKmSection().querySelector(
      '[data-slot="zero-km-figure"]',
    );

    expect(state.getPublicCarsCount).toHaveBeenCalledWith({ maxKm: 0 });
    expect(figure?.textContent).toBe("Hoy hay 3 unidades 0 km publicadas.");
  });

  it("says one unit in the singular", async () => {
    state.getPublicCarsCount.mockResolvedValue(1);

    await renderLanding();

    expect(
      zeroKmSection().querySelector('[data-slot="zero-km-figure"]')
        ?.textContent,
    ).toBe("Hoy hay 1 unidad 0 km publicada.");
  });

  it("says none when the catalogue has no zero-kilometre unit", async () => {
    state.getPublicCarsCount.mockResolvedValue(0);

    await renderLanding();

    expect(
      zeroKmSection().querySelector('[data-slot="zero-km-figure"]')
        ?.textContent,
    ).toBe("Hoy no hay ninguna unidad 0 km publicada.");
  });
});

describe("the reviews section", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.getSiteDefinition.mockResolvedValue(site satisfies SiteDefinition);
    state.getPublicCarsList.mockResolvedValue(ZERO_KM);
    state.getPublicLatestCars.mockResolvedValue(newestFirst(STOCK_POOL));
    state.getPublicCarsCount.mockImplementation(countByFilters);
  });

  function quotes(): HTMLElement[] {
    return [
      ...reviewsSection().querySelectorAll<HTMLElement>('[data-slot="review"]'),
    ];
  }

  it("is a section named by its own h2, on the dark step, inside the shared container", async () => {
    await renderLanding();

    const section = reviewsSection();
    const heading = within(section).getByRole("heading", {
      level: 2,
      name: "Reseñas de Google",
    });

    expect(section.id).toBe("resenas");
    expect(section.getAttribute("aria-labelledby")).toBe(heading.id);
    expect(section.querySelector('[data-slot="container"]')).not.toBeNull();
    expect(section.className.split(/\s+/)).toEqual(
      expect.arrayContaining(["bg-field", "text-field-ink"]),
    );
    expect(
      within(section).queryAllByRole("heading", { level: 1 }),
    ).toHaveLength(0);
  });

  it("sets each curated quote as a blockquote at the lead step, with one line under it", async () => {
    await renderLanding();

    const items = quotes();

    expect(items).toHaveLength(CURATED_REVIEWS.length);
    expect(within(reviewsSection()).getAllByRole("listitem")).toHaveLength(
      CURATED_REVIEWS.length,
    );

    for (const [index, item] of items.entries()) {
      const review = CURATED_REVIEWS[index];
      const quote = item.querySelector("blockquote");
      const text = quote?.querySelector("p");

      expect(quote).not.toBeNull();
      expect(text?.textContent).toBe(review.text);
      expect(text?.className.split(/\s+/)).toEqual(
        expect.arrayContaining(["text-lead", "text-field-ink"]),
      );
      expect(item.className).toContain("max-w-[64ch]");

      expect(within(item).getByText(review.authorName)).toBeTruthy();

      const time = item.querySelector("time");
      expect(time?.getAttribute("datetime")).toBe(review.reviewedAt);
      expect(time?.textContent ?? "").toMatch(
        /^hace \d+ (día|días|semana|semanas|mes|meses|año|años)$/,
      );

      const meta = item.querySelector('[data-slot="review-meta"]');
      expect(meta?.className.split(/\s+/)).toEqual(
        expect.arrayContaining(["text-fine", "text-field-muted"]),
      );
      expect(meta?.textContent).toContain(review.authorName);
      expect(meta?.textContent).toContain(`${review.rating} de 5`);

      expect(item.innerHTML).not.toContain("line-clamp");
    }
  });

  it("announces the rating as text, once per quote, with no star glyph anywhere", async () => {
    await renderLanding();

    for (const [index, item] of quotes().entries()) {
      const rating = item.querySelectorAll('[data-slot="review-rating"]');

      expect(rating).toHaveLength(1);
      expect(rating[0]?.textContent).toBe(
        `${CURATED_REVIEWS[index].rating} de 5`,
      );
    }

    const section = reviewsSection();
    const markup = section.innerHTML;

    for (const glyph of ["★", "☆", "✩", "✪", "⭐", "🌟", "✨"]) {
      expect(markup, glyph).not.toContain(glyph);
    }

    expect(markup).not.toMatch(
      /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/u,
    );
    expect(within(section).queryAllByRole("img")).toHaveLength(0);
    expect(section.querySelectorAll("svg, img")).toHaveLength(0);
    expect(
      section.querySelectorAll('[data-slot="review-avatar"]'),
    ).toHaveLength(0);
  });

  it("prints the curated aggregate while the site has published nothing", async () => {
    await renderLanding();

    const section = reviewsSection();

    expect(
      within(section).getByText(String(CURATED_REVIEW_SUMMARY.average)),
    ).toBeTruthy();
    expect(within(section).getByText("de 5")).toBeTruthy();
    expect(
      within(section).getByText(`${CURATED_REVIEW_SUMMARY.count} reseñas`),
    ).toBeTruthy();
  });

  it("prefers the published aggregate when it has rows", async () => {
    state.getPublishedReviewSummary.mockResolvedValue({
      count: 12,
      average: 4.4,
    });

    await renderLanding();

    const section = reviewsSection();

    expect(within(section).getByText("4.4")).toBeTruthy();
    expect(within(section).getByText("12 reseñas")).toBeTruthy();
    expect(
      within(section).queryByText(String(CURATED_REVIEW_SUMMARY.average)),
    ).toBeNull();
    expect(
      within(section).queryByText(`${CURATED_REVIEW_SUMMARY.count} reseñas`),
    ).toBeNull();
  });

  it("offers one link out to the review page", async () => {
    state.getSiteDefinition.mockResolvedValue(
      siteWithProfile satisfies SiteDefinition,
    );

    await renderLanding();

    const links = within(reviewsSection()).getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0].getAttribute("href")).toBe(REVIEW_URL);
    expect(links[0].getAttribute("target")).toBe("_blank");
    expect(links[0].getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("renders no link at all when the site has no review page", async () => {
    await renderLanding();

    expect(within(reviewsSection()).queryAllByRole("link")).toHaveLength(0);
  });
});

describe("the reels section", () => {
  const LINES = [
    "Fui con dos dudas, me las contestaron con el auto adelante y no me apuraron nunca.",
    "La cuota del prendario me la mostraron por escrito antes de firmar nada.",
    "Tardaron unos días más de lo prometido con la transferencia, pero me avisaron en cada paso.",
    "Me explicaron el crédito de BNA con números, sin vueltas, y resolví todo en dos visitas.",
    "Me dejaron probar el auto, revisarlo con mi mecánico y volver al día siguiente para cerrar tranquila.",
  ];

  const AUTHORS = [
    "Mariana Ferreyra",
    "Sebastián Ríos",
    "Carla Benítez",
    "Diego Quiroga",
    "Lucía Sosa",
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    state.getSiteDefinition.mockResolvedValue(site satisfies SiteDefinition);
    state.getPublicCarsList.mockResolvedValue(ZERO_KM);
    state.getPublicLatestCars.mockResolvedValue(newestFirst(STOCK_POOL));
    state.getPublicCarsCount.mockImplementation(countByFilters);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function frames(): HTMLElement[] {
    return [
      ...reelsSection().querySelectorAll<HTMLElement>(
        '[data-slot="reel-frame"]',
      ),
    ];
  }

  function rail(): HTMLElement {
    const element = reelsSection().querySelector<HTMLElement>(
      '[data-slot="reels-rail"]',
    );

    if (!element) throw new Error("the rail is not in the reels section");

    return element;
  }

  function makeScrollable(): ReturnType<typeof vi.fn> {
    const element = rail();
    const scrollBy = vi.fn();

    Object.defineProperty(element, "clientWidth", {
      configurable: true,
      value: 300,
    });
    Object.defineProperty(element, "scrollWidth", {
      configurable: true,
      value: 1200,
    });
    Object.defineProperty(element, "scrollBy", {
      configurable: true,
      value: scrollBy,
    });

    fireEvent.scroll(element);

    return scrollBy;
  }

  it("is a section named by its own h2, on the dark step, with its copy and its container", async () => {
    await renderLanding();

    const section = reelsSection();
    const heading = within(section).getByRole("heading", {
      level: 2,
      name: "Testimonios de clientes en Reels",
    });

    expect(section.id).toBe("reels");
    expect(section.getAttribute("aria-labelledby")).toBe(heading.id);
    expect(section.querySelector('[data-slot="container"]')).not.toBeNull();
    expect(section.className.split(/\s+/)).toEqual(
      expect.arrayContaining(["bg-field", "text-field-ink"]),
    );
    expect(within(section).getByText(/perfil de Instagram/)).toBeTruthy();
    expect(
      within(section).queryAllByRole("heading", { level: 1 }),
    ).toHaveLength(0);
  });

  it("gives every portrait frame a client's own words and their name", async () => {
    await renderLanding();

    const section = reelsSection();
    const items = frames();

    expect(items).toHaveLength(LINES.length);
    expect(within(section).getAllByRole("listitem")).toHaveLength(LINES.length);

    for (const [index, frame] of items.entries()) {
      const line = LINES[index];
      const quote = frame.querySelector("blockquote");

      expect(frame.closest("li")).not.toBeNull();
      expect(frame.className).not.toMatch(/aspect-/);
      expect(frame.className).toContain("justify-end");
      expect(quote?.textContent).toBe(line);
      expect(quote?.querySelector("p")?.className).toContain("text-lead");
      expect(CURATED_REVIEWS[index].text).toContain(line);
      expect(within(frame).getByText(AUTHORS[index])).toBeTruthy();
    }
  });

  it("links every frame to the profile, and says so, when the site has one", async () => {
    state.getSiteDefinition.mockResolvedValue(
      siteWithProfile satisfies SiteDefinition,
    );

    await renderLanding();

    const links = within(reelsSection()).getAllByRole("link");

    expect(links).toHaveLength(LINES.length);
    expect(links.map((link) => link.getAttribute("href"))).toEqual(
      LINES.map(() => INSTAGRAM_URL),
    );
    expect(links.map((link) => link.getAttribute("target"))).toEqual(
      LINES.map(() => "_blank"),
    );
    expect(links.map((link) => link.getAttribute("rel"))).toEqual(
      LINES.map(() => "noopener noreferrer"),
    );

    for (const [index, link] of links.entries()) {
      expect(within(link).getByText("Ver en Instagram")).toBeTruthy();
      expect(within(link).getByText(AUTHORS[index])).toBeTruthy();
    }
  });

  it("leaves the frames unlinked and unlabelled when the site has no profile", async () => {
    await renderLanding();

    const section = reelsSection();

    expect(section.querySelectorAll("a")).toHaveLength(0);
    expect(within(section).queryAllByRole("link")).toHaveLength(0);
    expect(within(section).queryAllByText("Ver en Instagram")).toHaveLength(0);
    expect(section.querySelectorAll("[class*='cursor-pointer']")).toHaveLength(
      0,
    );
    expect(frames()).toHaveLength(LINES.length);
  });

  it("is a teaser: no player, no embed, no play glyph, no poster", async () => {
    await renderLanding();

    const section = reelsSection();

    expect(
      section.querySelectorAll("video, iframe, embed, object, [autoplay]"),
    ).toHaveLength(0);
    expect(section.querySelectorAll("svg, img")).toHaveLength(0);
    expect(section.querySelectorAll('[data-slot="reel-poster"]')).toHaveLength(
      0,
    );

    for (const glyph of ["▶", "▷", "►", "⏵"]) {
      expect(section.innerHTML, glyph).not.toContain(glyph);
    }

    expect(section.innerHTML).not.toMatch(
      /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/u,
    );
    expect(section.innerHTML).not.toMatch(/\b\d+:\d{2}\b/);
  });

  it("scrolls the rail inside its own box, so the page never moves sideways", async () => {
    await renderLanding();

    const section = reelsSection();
    const element = rail();

    expect(element.tagName).toBe("UL");
    expect(element.className.split(/\s+/)).toEqual(
      expect.arrayContaining(["flex", "overflow-x-auto", "snap-x"]),
    );
    expect(element.parentElement?.getAttribute("data-slot")).toBe("container");
    expect(section.querySelectorAll("[class*='overflow-x-auto']")).toHaveLength(
      1,
    );

    for (const slot of within(section).getAllByRole("listitem")) {
      expect(slot.className.split(/\s+/)).toEqual(
        expect.arrayContaining(["shrink-0", "snap-start"]),
      );
      expect(slot.className).not.toMatch(/w-\[\d+px\]/);
    }
  });

  it("pages the rail smoothly when nothing asks for less motion", async () => {
    const user = userEvent.setup();

    await renderLanding();

    const scrollBy = makeScrollable();

    await user.click(
      within(reelsSection()).getByRole("button", {
        name: "Ver más testimonios",
      }),
    );

    expect(scrollBy).toHaveBeenCalledWith({ left: 270, behavior: "smooth" });
  });

  it("jumps instead of sliding under reduced motion, with every frame still there", async () => {
    vi.stubGlobal("matchMedia", () => ({
      matches: true,
      media: "(prefers-reduced-motion: reduce)",
      addEventListener: () => {},
      removeEventListener: () => {},
    }));

    const user = userEvent.setup();

    await renderLanding();

    const scrollBy = makeScrollable();

    await user.click(
      within(reelsSection()).getByRole("button", {
        name: "Ver más testimonios",
      }),
    );

    expect(scrollBy).toHaveBeenCalledWith({ left: 270, behavior: "auto" });
    expect(frames()).toHaveLength(LINES.length);
    expect(within(reelsSection()).getAllByRole("listitem")).toHaveLength(
      LINES.length,
    );
  });

  it("carries no card, rule, corner, shadow or monospace in either proof section", async () => {
    await renderLanding();

    const devices = [
      "border",
      "rounded",
      "shadow",
      "font-mono",
      "uppercase",
      "tracking-[",
      "divide-",
      "bg-card",
      "bg-secondary",
      "bg-accent",
    ];

    for (const section of [reviewsSection(), reelsSection()]) {
      for (const device of devices) {
        expect(section.innerHTML, `${section.id}: ${device}`).not.toContain(
          device,
        );
      }
    }
  });
});

describe("the location section", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.getSiteDefinition.mockResolvedValue(
      siteWithPlace satisfies SiteDefinition,
    );
    state.getPublicCarsList.mockResolvedValue(ZERO_KM);
    state.getPublicLatestCars.mockResolvedValue(newestFirst(STOCK_POOL));
    state.getPublicCarsCount.mockImplementation(countByFilters);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("is a section named by its own h2, inside the shared container", async () => {
    await renderLanding();

    const section = locationSection();
    const heading = within(section).getByRole("heading", {
      level: 2,
      name: "Nuestra ubicación",
    });

    expect(section.id).toBe("ubicacion");
    expect(section.getAttribute("aria-labelledby")).toBe(heading.id);
    expect(heading.id).toBe("ubicacion-title");
    expect(heading.className).toContain("text-heading");
    expect(
      section.querySelector('[data-slot="container"]')?.contains(heading),
    ).toBe(true);
    expect(
      within(section).queryAllByRole("heading", { level: 1 }),
    ).toHaveLength(0);
    expect(within(section).getAllByRole("heading")).toHaveLength(1);
  });

  it("prints the address, the opening hours and a number that dials", async () => {
    await renderLanding();

    const section = locationSection();
    const address = section.querySelector("address");

    expect(address?.textContent).toContain("San Martín 100");
    expect(address?.textContent).toContain("Santa Fe");
    expect(address?.textContent).toContain(
      siteWithPlace.identity.contact.phoneDisplay,
    );

    expect(
      within(address as HTMLElement)
        .getByRole("link")
        .getAttribute("href"),
    ).toBe(`tel:${siteWithPlace.identity.contact.phoneRaw}`);

    expect(
      [...section.querySelectorAll("ul li")].map((line) => line.textContent),
    ).toEqual(siteWithPlace.identity.hoursDisplay);
    expect(siteWithPlace.identity.hoursDisplay).toEqual(["Lun a Vie 9–18 hs"]);
  });

  it("links WhatsApp and the directions, and only those open a new tab", async () => {
    await renderLanding();

    const links = within(locationSection()).getAllByRole("link");

    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      `tel:${siteWithPlace.identity.contact.phoneRaw}`,
      siteWithPlace.whatsapp.href,
      MAPS_URL,
    ]);

    expect(links.map((link) => link.textContent)).toEqual([
      siteWithPlace.identity.contact.phoneDisplay,
      "WhatsApp",
      "Cómo llegar",
    ]);

    expect(
      links
        .slice(1)
        .map((link) => [link.getAttribute("target"), link.getAttribute("rel")]),
    ).toEqual([
      ["_blank", "noopener noreferrer"],
      ["_blank", "noopener noreferrer"],
    ]);
  });

  it("asks Google for nothing until the visitor asks for the map", async () => {
    await renderLanding();

    const section = locationSection();
    const { latitude, longitude } = siteWithPlace.identity.geo;

    expect(section.querySelectorAll("iframe")).toHaveLength(0);
    expect(
      [...section.querySelectorAll("*")].filter(
        (element) =>
          element.hasAttribute("src") || element.hasAttribute("data-src"),
      ),
    ).toHaveLength(0);
    expect(section.innerHTML).not.toContain("maps.google");
    expect(section.innerHTML).not.toContain(`${latitude},${longitude}`);

    expect(
      within(section).getByText(siteWithPlace.identity.address.display),
    ).toBeTruthy();
    expect(
      within(section).getByRole("button", { name: "Ver el mapa" }),
    ).toBeTruthy();
    expect(section.querySelectorAll("video, embed, object")).toHaveLength(0);
  });

  it("mounts the embed on that click, with its title, its coordinates and the focus", async () => {
    const user = userEvent.setup();
    await renderLanding();

    const section = locationSection();
    const { latitude, longitude } = siteWithPlace.identity.geo;

    await user.click(
      within(section).getByRole("button", { name: "Ver el mapa" }),
    );

    const frame = section.querySelector("iframe");

    expect(frame).not.toBeNull();
    expect(within(section).queryByRole("button")).toBeNull();
    expect(frame?.getAttribute("src")).toBe(
      `https://maps.google.com/maps?q=${latitude},${longitude}&z=16&hl=es&output=embed`,
    );
    expect(frame?.getAttribute("title")).toBe(
      "Ubicación de Autos del Sur en Santa Fe",
    );
    expect(frame?.getAttribute("loading")).toBe("lazy");
    expect(document.activeElement).toBe(frame);
  });

  it("loads the map with the keyboard alone", async () => {
    const user = userEvent.setup();
    await renderLanding();

    const action = within(locationSection()).getByRole("button", {
      name: "Ver el mapa",
    });
    action.focus();
    await user.keyboard("{Enter}");

    const frame = locationSection().querySelector("iframe");

    expect(frame).not.toBeNull();
    expect(document.activeElement).toBe(frame);
  });

  it("is a filled surface that carries the address it would show and one action", async () => {
    await renderLanding();

    const section = locationSection();
    const block = within(section)
      .getByText(siteWithPlace.identity.address.display)
      .closest('[data-slot="map-block"]') as HTMLElement | null;

    expect(block).not.toBeNull();

    const classes = (block?.getAttribute("class") ?? "").split(/\s+/);

    expect(classes).toEqual(
      expect.arrayContaining(["bg-field", "text-field-ink"]),
    );
    expect(classes).toEqual(
      expect.arrayContaining([
        "items-center",
        "justify-center",
        "h-full",
        "min-h-[320px]",
        "overflow-hidden",
      ]),
    );
    expect(classes).not.toContain("bg-muted");
    expect(classes).not.toContain("h-[320px]");
    expect(classes).not.toContain("lg:h-[420px]");

    const actions = within(block as HTMLElement).getAllByRole("button");

    expect(actions).toHaveLength(1);
    expect(actions[0].textContent).toBe("Ver el mapa");
    expect(block?.querySelector("p")?.className).toContain("text-lead");
    expect(within(section).queryByText("Mapa")).toBeNull();
    expect(within(section).queryByText("MAPA")).toBeNull();
  });

  it("wipes the block open on the click, with the reveal carried by the block itself", async () => {
    const user = userEvent.setup();
    await renderLanding();

    const section = locationSection();
    const block = section.querySelector<HTMLElement>('[data-slot="map-block"]');

    expect(block).not.toBeNull();
    expect(block?.hasAttribute("data-reveal")).toBe(true);
    expect(block?.className).toContain("transition-[clip-path]");
    expect(block?.className).toContain("motion-reduce:transition-none");
    expect(block?.style.clipPath).toBe("inset(0 0 0 0)");
    expect(block?.style.transitionDuration).toBe("0ms");

    await user.click(
      within(section).getByRole("button", { name: "Ver el mapa" }),
    );

    await waitFor(() => {
      expect(block?.style.clipPath).toBe("inset(0 0 0 0)");
      expect(block?.style.transitionDuration).toBe("700ms");
    });

    expect(block?.querySelector("iframe")).not.toBeNull();
  });

  it("opens the block without the wipe when the visitor asks for less motion", async () => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("prefers-reduced-motion"),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));

    const user = userEvent.setup();
    await renderLanding();

    const section = locationSection();
    const block = section.querySelector<HTMLElement>('[data-slot="map-block"]');

    expect(block?.className).toContain("motion-reduce:transition-none");

    await user.click(
      within(section).getByRole("button", { name: "Ver el mapa" }),
    );

    expect(block?.style.clipPath).toBe("inset(0 0 0 0)");

    const frame = section.querySelector("iframe");

    expect(frame).not.toBeNull();
    expect(document.activeElement).toBe(frame);
  });

  it("keeps one box for the block and the embed, so the swap does not move the page", async () => {
    const user = userEvent.setup();
    await renderLanding();

    const section = locationSection();
    const before = section.querySelector('[data-slot="map-block"]');
    const box = before?.getAttribute("class");

    await user.click(
      within(section).getByRole("button", { name: "Ver el mapa" }),
    );

    const after = section.querySelector('[data-slot="map-block"]');

    expect(after).not.toBeNull();
    expect(after?.getAttribute("class")).toBe(box);
    expect(after?.querySelector('[data-slot="map-block"]')).toBeNull();

    const frame = after?.querySelector("iframe");
    expect(frame).not.toBeNull();

    const frameClasses = (frame?.getAttribute("class") ?? "").split(/\s+/);
    expect(frameClasses).toContain("w-full");
    expect(frameClasses).toContain("flex-1");
    expect(frameClasses).toContain("border-0");
  });

  it("keeps to the tokens and the shared container", async () => {
    await renderLanding();

    const section = locationSection();

    expect(section.outerHTML).not.toContain("text-black");
    expect(
      [...section.querySelectorAll("*")].filter(
        (element) =>
          (element.getAttribute("class") ?? "").includes("max-w-[1320px]") &&
          element.getAttribute("data-slot") !== "container",
      ),
    ).toHaveLength(0);
    expect(within(section).queryByRole("form")).toBeNull();
  });

  it("carries no monospace, tracked caps, rule, corner or shadow", async () => {
    await renderLanding();

    const devices = [
      "font-mono",
      "uppercase",
      "tracking-[",
      "border",
      "rounded",
      "shadow",
      "bg-muted",
    ];

    for (const device of devices) {
      expect(locationSection().innerHTML, device).not.toContain(device);
    }
  });
});

describe("the networks band", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.getSiteDefinition.mockResolvedValue(
      siteWithAllNetworks satisfies SiteDefinition,
    );
    state.getPublicCarsList.mockResolvedValue(ZERO_KM);
    state.getPublicLatestCars.mockResolvedValue(newestFirst(STOCK_POOL));
    state.getPublicCarsCount.mockImplementation(countByFilters);
  });

  it("is a section named by its own h2, inside the shared container", async () => {
    await renderLanding();

    const section = networksSection();
    const heading = within(section).getByRole("heading", {
      level: 2,
      name: "Seguinos en nuestras redes",
    });

    expect(section.id).toBe("redes");
    expect(section.getAttribute("aria-labelledby")).toBe(heading.id);
    expect(heading.className).toContain("text-heading");
    expect(
      section.querySelector('[data-slot="container"]')?.contains(heading),
    ).toBe(true);
    expect(
      within(section).queryAllByRole("heading", { level: 1 }),
    ).toHaveLength(0);
    expect(within(section).getAllByRole("heading")).toHaveLength(1);
    expect(within(section).queryByRole("form")).toBeNull();
    expect(section.outerHTML).not.toContain("text-black");
  });

  it("sits right after the location, with the FAQs below it", async () => {
    await renderLanding();

    const sections = within(screen.getByRole("main")).getAllByRole("region");

    expect(sections.at(-2)).toBe(networksSection());
    expect(locationSection().compareDocumentPosition(networksSection())).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(networksSection().compareDocumentPosition(faqsSection())).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it("links every network the site carries, and each one opens out", async () => {
    await renderLanding();

    const links = within(networksSection()).getAllByRole("link");

    expect(links.map((link) => link.textContent)).toEqual([
      "Instagram",
      "Facebook",
      "TikTok",
      "YouTube",
    ]);
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      INSTAGRAM_URL,
      FACEBOOK_URL,
      TIKTOK_URL,
      YOUTUBE_URL,
    ]);
    expect(links.map((link) => link.getAttribute("target"))).toEqual(
      links.map(() => "_blank"),
    );
    expect(links.map((link) => link.getAttribute("rel"))).toEqual(
      links.map(() => "noopener noreferrer"),
    );
  });

  it("is a plain editorial row: no pill, icon, border, corner or shadow", async () => {
    await renderLanding();

    const section = networksSection();
    const devices = [
      "font-mono",
      "uppercase",
      "tracking-[",
      "border",
      "rounded",
      "shadow",
      "bg-card",
    ];

    for (const device of devices) {
      expect(section.innerHTML, device).not.toContain(device);
    }

    expect(section.querySelectorAll("svg, img")).toHaveLength(0);
    expect(within(section).getAllByRole("listitem")).toHaveLength(4);

    for (const link of within(section).getAllByRole("link")) {
      expect(link.className).toContain("underline");
    }
  });

  it("is a band, not a second footer", async () => {
    await renderLanding();

    const section = networksSection();

    expect(section.tagName).toBe("SECTION");
    expect(section.querySelector("footer, nav")).toBeNull();
    expect(screen.getAllByRole("contentinfo")).toHaveLength(1);
  });

  it("renders nothing at all for a network the site does not carry", async () => {
    state.getSiteDefinition.mockResolvedValue(
      siteWithTwoNetworks satisfies SiteDefinition,
    );

    await renderLanding();

    const section = networksSection();
    const links = within(section).getAllByRole("link");

    expect(links.map((link) => link.textContent)).toEqual([
      "Instagram",
      "YouTube",
    ]);
    expect(
      links.map((link) => [
        link.getAttribute("target"),
        link.getAttribute("rel"),
      ]),
    ).toEqual([
      ["_blank", "noopener noreferrer"],
      ["_blank", "noopener noreferrer"],
    ]);

    expect(within(section).queryByText("Facebook")).toBeNull();
    expect(within(section).queryByText("TikTok")).toBeNull();
    expect(section.querySelectorAll('[href="#"], [href=""]')).toHaveLength(0);
  });

  it("renders no band, and no dead icon, when the site has no profile", async () => {
    state.getSiteDefinition.mockResolvedValue(site satisfies SiteDefinition);

    const { container } = await renderLanding();

    expect(
      screen.queryByRole("region", { name: "Seguinos en nuestras redes" }),
    ).toBeNull();
    expect(container.querySelector("#redes")).toBeNull();
    expect(screen.queryByRole("link", { name: "Instagram" })).toBeNull();
  });
});

describe("the frequently asked questions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.getSiteDefinition.mockResolvedValue(
      siteWithAllNetworks satisfies SiteDefinition,
    );
    state.getPublicCarsList.mockResolvedValue(ZERO_KM);
    state.getPublicLatestCars.mockResolvedValue(newestFirst(STOCK_POOL));
    state.getPublicCarsCount.mockImplementation(countByFilters);
  });

  it("is a section named by its own h2, inside the shared container", async () => {
    await renderLanding();

    const section = faqsSection();
    const heading = within(section).getByRole("heading", {
      level: 2,
      name: "Preguntas frecuentes",
    });

    expect(section.id).toBe("preguntas-frecuentes");
    expect(section.getAttribute("aria-labelledby")).toBe(heading.id);
    expect(heading.className).toContain("text-heading");
    expect(section.querySelector('[data-slot="container"]')).not.toBeNull();
    expect(
      within(section).queryAllByRole("heading", { level: 1 }),
    ).toHaveLength(0);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(within(section).queryByRole("form")).toBeNull();
    expect(section.outerHTML).not.toContain("text-black");
  });

  it("closes the page, between the networks and the footer", async () => {
    await renderLanding();

    const sections = within(screen.getByRole("main")).getAllByRole("region");

    expect(sections.at(-1)).toBe(faqsSection());
    expect(networksSection().compareDocumentPosition(faqsSection())).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(
      faqsSection().compareDocumentPosition(screen.getByRole("contentinfo")),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it("prints the six questions as native disclosures, in the module's order", async () => {
    await renderLanding();

    const section = faqsSection();
    const details = [...section.querySelectorAll("details")];
    const summaries = [...section.querySelectorAll("summary")];

    expect(FAQS).toHaveLength(6);
    expect(details).toHaveLength(6);
    expect(summaries).toHaveLength(6);
    expect(
      details.map(
        (detail) =>
          within(detail).getByRole("heading", { level: 3 }).textContent,
      ),
    ).toEqual(FAQS.map((faq) => faq.question));
    expect(
      details.every(
        (detail) =>
          detail.querySelector("summary") === detail.firstElementChild,
      ),
    ).toBe(true);
    expect(details.some((detail) => detail.hasAttribute("open"))).toBe(false);
  });

  it("makes the question the only control, with no second one per row", async () => {
    await renderLanding();

    const section = faqsSection();

    expect(
      section.querySelectorAll("button, a, input, select, textarea"),
    ).toHaveLength(0);
    expect(
      section.querySelectorAll("summary summary, details details"),
    ).toHaveLength(0);
  });

  it("leaves the disclosure to the browser: no scripted control and no accordion", async () => {
    await renderLanding();

    const section = faqsSection();

    expect(
      section.querySelectorAll(
        "script, [role='button'], [tabindex], [aria-expanded], [aria-controls], [onclick]",
      ),
    ).toHaveLength(0);

    for (const detail of section.querySelectorAll("details")) {
      expect(detail.hasAttribute("open")).toBe(false);
      expect(detail.hasAttribute("name")).toBe(false);
    }

    for (const summary of section.querySelectorAll("summary")) {
      expect(summary.tagName).toBe("SUMMARY");
      expect(summary.getAttribute("role")).toBeNull();
    }
  });

  it("carries no monospace, tracked caps, rule, box, corner or shadow", async () => {
    await renderLanding();

    const section = faqsSection();
    const devices = [
      "font-mono",
      "uppercase",
      "tracking-[",
      "border",
      "rounded",
      "shadow",
      "divide-",
    ];

    for (const device of devices) {
      expect(section.innerHTML, device).not.toContain(device);
    }
  });

  it("separates the rows with space on the dark step, not with a rule", async () => {
    await renderLanding();

    const section = faqsSection();

    expect(section.className).toContain("bg-field");
    expect(section.className).toContain("text-field-ink");

    for (const summary of section.querySelectorAll("summary")) {
      expect(summary.className).toContain("min-h-11");
    }
  });

  it("sets the marker in the text face at the body step, with the open state on change", async () => {
    await renderLanding();

    const markers = [...faqsSection().querySelectorAll("summary > span")];

    expect(markers).toHaveLength(FAQS.length);

    for (const marker of markers) {
      expect(marker.getAttribute("aria-hidden")).toBe("true");
      expect(marker.className).toContain("text-body");
      expect(marker.className).not.toContain("font-mono");
      expect(marker.innerHTML).toContain("group-open:hidden");
      expect(marker.innerHTML).toContain("group-open:block");
    }
  });

  it("keeps every answer as plain prose at the body step, in the ink", async () => {
    await renderLanding();

    const answers = [...faqsSection().querySelectorAll("details > p")];

    expect(answers).toHaveLength(FAQS.length);

    for (const answer of answers) {
      expect(answer.className).toContain("text-body");
      expect(answer.className).toContain("text-field-ink");
      expect(answer.className).not.toContain("font-mono");
    }
  });

  it("keeps every answer in the document, as prose", async () => {
    await renderLanding();

    const details = [...faqsSection().querySelectorAll("details")];

    expect(
      details.map((detail) => detail.querySelectorAll("p").length),
    ).toEqual(FAQS.map(() => 1));
    expect(
      details.map((detail) => detail.querySelector("p")?.textContent),
    ).toEqual(FAQS.map((faq) => faq.answer));
  });

  it("publishes the same questions and answers as FAQPage structured data", async () => {
    const { container } = await renderLanding();

    const scripts = [
      ...container.querySelectorAll('script[type="application/ld+json"]'),
    ];

    expect(scripts).toHaveLength(2);
    expect(JSON.parse(scripts[0].textContent ?? "{}")["@type"]).toBe(
      "AutoDealer",
    );

    const faqPage = JSON.parse(scripts[1].textContent ?? "{}");
    const entities = faqPage.mainEntity as {
      "@type": string;
      name: string;
      acceptedAnswer: { "@type": string; text: string };
    }[];

    expect(faqPage["@context"]).toBe("https://schema.org");
    expect(faqPage["@type"]).toBe("FAQPage");
    expect(entities).toHaveLength(FAQS.length);
    expect(entities.map((entity) => entity["@type"])).toEqual(
      FAQS.map(() => "Question"),
    );
    expect(entities.map((entity) => entity.name)).toEqual(
      FAQS.map((faq) => faq.question),
    );
    expect(entities.map((entity) => entity.acceptedAnswer["@type"])).toEqual(
      FAQS.map(() => "Answer"),
    );
    expect(entities.map((entity) => entity.acceptedAnswer.text)).toEqual(
      FAQS.map((faq) => faq.answer),
    );
    expect(
      [...faqsSection().querySelectorAll("summary h3")].map(
        (node) => node.textContent,
      ),
    ).toEqual(entities.map((entity) => entity.name));
  });
});

describe("the section entrances", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.getSiteDefinition.mockResolvedValue(
      siteWithEveryLink satisfies SiteDefinition,
    );
    state.getPublicCarsList.mockResolvedValue(ZERO_KM);
    state.getPublicLatestCars.mockResolvedValue(newestFirst(STOCK_POOL));
    state.getPublicCarsCount.mockImplementation(countByFilters);
    state.getPublicStockUnits.mockResolvedValue(STOCK_UNITS);
    state.getPublicStockFloor.mockResolvedValue({
      count: STOCK_POOL.length,
      lowestPrice: 38000000,
      currency: "ARS",
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const ENTRANCE = [
    "transition-[opacity,transform]",
    "duration-[620ms]",
    "ease-out",
    "motion-reduce:transition-none",
  ];

  const SCOPES = [
    "ingresos",
    "reserva",
    "como-funciona",
    "cero-km",
    "resenas",
    "reels",
    "ubicacion",
    "redes",
    "preguntas-frecuentes",
  ];

  interface Probe {
    callback: IntersectionObserverCallback;
    targets: Element[];
    disconnects: number;
  }

  function stubObserver(): Probe[] {
    const instances: Probe[] = [];

    vi.stubGlobal(
      "IntersectionObserver",
      class {
        targets: Element[] = [];
        disconnects = 0;

        constructor(readonly callback: IntersectionObserverCallback) {
          instances.push(this);
        }

        observe(target: Element) {
          this.targets.push(target);
        }

        unobserve() {}

        disconnect() {
          this.disconnects += 1;
        }

        takeRecords(): IntersectionObserverEntry[] {
          return [];
        }
      },
    );

    return instances;
  }

  function partsIn(element: Element): HTMLElement[] {
    return [...element.querySelectorAll<HTMLElement>("[data-flow-part]")];
  }

  function entranceClasses(part: Element): string[] {
    const classes = (part.getAttribute("class") ?? "").split(/\s+/);

    return classes.filter((name) =>
      /^(transition-|duration-|ease-|motion-reduce:)/.test(name),
    );
  }

  it("renders every part visible, so the page arrives with no script at all", async () => {
    const markup = renderToStaticMarkup(await SiteHomePage());

    expect(markup).toContain("data-flow-part");
    expect(markup).not.toContain("data-flow-state");
    expect(markup).not.toMatch(/opacity:\s*0/);
    expect(markup).not.toContain("translateY");
  });

  it("gives every section its parts, in reading order, and no entrance to the hero", async () => {
    const { container } = await renderLanding();

    const scopes = [
      ...container.querySelectorAll<HTMLElement>(
        "main [data-flow], [data-flow]",
      ),
    ].filter((scope, index, all) => all.indexOf(scope) === index);

    expect(scopes.map((scope) => scope.id)).toEqual([...SCOPES, ""]);
    expect(scopes[scopes.length - 1]?.tagName).toBe("FOOTER");

    for (const scope of scopes) {
      const parts = partsIn(scope);
      const named = parts.filter(
        (part) => part.matches("h2") || part.querySelector("h2") !== null,
      );

      expect(parts.length, scope.id || scope.tagName).toBeGreaterThan(1);

      if (scope.tagName === "SECTION") {
        expect(named, scope.id).toEqual([parts[0]]);
      }
    }

    const footer = scopes[scopes.length - 1] as HTMLElement;
    expect(
      partsIn(footer)[0]?.querySelector(".text-heading")?.textContent,
    ).toBe("Autos del Sur");

    expect(heroSection().hasAttribute("data-flow")).toBe(false);
    expect(heroSection().querySelectorAll("[data-flow-part]")).toHaveLength(0);
  });

  it("carries the entrance on transform and opacity alone", async () => {
    const { container } = await renderLanding();

    const parts = partsIn(container);
    expect(parts.length).toBeGreaterThan(12);

    for (const part of parts) {
      const classes = (part.getAttribute("class") ?? "").split(/\s+/);

      expect(entranceClasses(part).sort()).toEqual([...ENTRANCE].sort());
      expect(classes).not.toContain("transition-all");

      for (const name of entranceClasses(part)) {
        expect(name).not.toMatch(
          /translate|scale|rotate|width|height|margin|padding|inset|border/,
        );
      }
    }
  });

  it("arms what is below the fold and releases a section once, staggered", async () => {
    const probes = stubObserver();

    await renderLanding();

    const parts = partsIn(document.body);
    expect(parts.length).toBeGreaterThan(12);

    for (const part of parts) {
      expect(part.dataset.flowState).toBe("armed");
    }

    const arrivals = arrivalsSection();
    const probe = probes.find((candidate) =>
      candidate.targets.includes(arrivals),
    );
    expect(probe).toBeDefined();

    probe?.callback(
      [
        {
          target: arrivals,
          isIntersecting: true,
        } as unknown as IntersectionObserverEntry,
      ],
      probe as unknown as IntersectionObserver,
    );

    const released = partsIn(arrivals);
    expect(released.map((part) => part.dataset.flowState)).toEqual(
      released.map(() => "shown"),
    );
    expect(released.map((part) => part.style.transitionDelay)).toEqual([
      "0ms",
      "72ms",
      "144ms",
      "216ms",
      "288ms",
      "360ms",
      "360ms",
      "360ms",
    ]);
    expect(probe?.disconnects).toBe(1);

    expect(
      partsIn(faqsSection()).map((part) => part.dataset.flowState),
    ).toEqual(partsIn(faqsSection()).map(() => "armed"));

    probe?.callback(
      [
        {
          target: arrivals,
          isIntersecting: true,
        } as unknown as IntersectionObserverEntry,
      ],
      probe as unknown as IntersectionObserver,
    );

    expect(partsIn(arrivals).map((part) => part.style.transitionDelay)).toEqual(
      released.map((part) => part.style.transitionDelay),
    );
  });

  it("arms nothing in the header, the folio or the hero", async () => {
    stubObserver();

    await renderLanding();

    const regions = [
      screen.getByRole("banner"),
      screen.getByRole("navigation", { name: "Capítulos" }),
    ];

    for (const region of regions) {
      expect(region.querySelectorAll("[data-flow]")).toHaveLength(0);
      expect(partsIn(region)).toHaveLength(0);
    }

    expect(partsIn(heroSection())).toHaveLength(0);
  });

  it("leaves everything visible when the visitor asks for less motion", async () => {
    stubObserver();
    vi.stubGlobal("matchMedia", () => ({
      matches: true,
      media: "(prefers-reduced-motion: reduce)",
      addEventListener: () => {},
      removeEventListener: () => {},
    }));

    const { container } = await renderLanding();

    expect(container.querySelectorAll("[data-flow-state]")).toHaveLength(0);

    for (const part of partsIn(container)) {
      expect(part.style.transitionDelay).toBe("");
    }
  });

  it("leaves everything visible when the browser has no observer", async () => {
    vi.stubGlobal("IntersectionObserver", undefined);

    const { container } = await renderLanding();

    expect(container.querySelectorAll("[data-flow-state]")).toHaveLength(0);

    for (const part of partsIn(container)) {
      expect(part.style.transitionDelay).toBe("");
    }
  });

  it("does not arm what the sections already move", async () => {
    const { container } = await renderLanding();

    const devices = [
      '[data-slot="reveal"]',
      '[data-slot="parallax"]',
      '[data-slot="parallax-plate"]',
      '[data-slot="stock-figures"]',
      '[data-slot="zero-km-figure"]',
      '[data-slot="gap-band"]',
      '[data-slot="map-block"]',
      '[data-slot="hero-imprint"]',
    ];

    for (const device of devices) {
      for (const node of container.querySelectorAll(device)) {
        expect(node.hasAttribute("data-flow-part")).toBe(false);
        expect(partsIn(node)).toHaveLength(0);
      }
    }

    const steps = howItWorksSection().querySelectorAll('[data-slot="reveal"]');

    expect(steps).toHaveLength(3);
    expect(steps[0]?.className).toContain("clip-path");
    expect(partsIn(howItWorksSection())).toHaveLength(6);
  });
});
