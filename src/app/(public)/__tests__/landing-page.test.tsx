// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The landing at `/`, as the owner asked for it: header, a hero that invites the
 * visitor into the catalogue, and the latest arrivals — three blocks, in that
 * order, and nothing else.
 *
 * Everything else the showroom used to print (offer cards, the six-car column,
 * why-us, payment routes, appraisal, reviews, the salon, the footer and the
 * floating WhatsApp button) is composed out of this page for now. The components
 * stay in `src/components/public/` for the tasks that bring them back, so what is
 * pinned here is the composition: the three blocks and their order, the one `h1`
 * the hero owns (S9), and the data rules the page already documented — the
 * featured 0 km window, the latest window, and the cached-read ISO-string caveat.
 */

const state = vi.hoisted(() => ({
  // The implementations ignore their arguments on purpose: the assertions
  // capture them from `mock.calls`, which is why the params are not declared.
  getPublicLatestCars: vi.fn(async (): Promise<unknown[]> => []),
  getPublicCarsList: vi.fn(async (): Promise<unknown[]> => []),
  getPublicCarsCount: vi.fn(async (): Promise<number> => 0),
  getPublishedReviews: vi.fn(async (): Promise<PublicReview[]> => []),
  getPublishedReviewSummary: vi.fn(
    async (): Promise<PublishedReviewSummary | null> => null,
  ),
  getSiteDefinition: vi.fn(),
}));

vi.mock("@/lib/queries/cars", () => ({
  getPublicLatestCars: state.getPublicLatestCars,
  getPublicCarsList: state.getPublicCarsList,
  getPublicCarsCount: state.getPublicCarsCount,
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
import { toSiteDefinition } from "@/lib/site/site-definition";
import { formatPrice } from "@/lib/utils";
import type {
  PublicReview,
  PublishedReviewSummary,
} from "@/lib/queries/reviews";
import type { SiteDefinition } from "@/site/contract";
import { demo } from "@/site/demo";
import type { Site } from "@generated/prisma/client";

/**
 * A site that is not the demo pack, so a fallback is visible.
 *
 * The row is kept as a plain object because the showroom header has two branches
 * (with and without an uploaded logo) and the maps unit has two sources (the
 * row's own URL and the address-derived one); a single frozen `site` could only
 * ever pin one side of each.
 */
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
  // Real structured hours, so the header's fourth unit is asserted against the
  // data the row holds instead of against a hardcoded line.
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
  reviewUrl: null,
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
};

const site = toSiteDefinition(SITE_ROW as unknown as Site);

/** The same row once the panel has stored a logo for the site. */
const siteWithLogo = toSiteDefinition({
  ...SITE_ROW,
  logoPath: "/logos/autos-del-sur.svg",
} as unknown as Site);

async function renderLanding() {
  const ui = await SiteHomePage();
  return render(ui);
}

/** The hero's section, found through the one `h1` it owns. */
function heroSection(): HTMLElement {
  const heading = screen.getByRole("heading", { level: 1 });
  const section = heading.closest("section");

  if (!section) throw new Error("the h1 is not inside a section");

  return section;
}

/** The latest arrivals' section, found by the name the header links to. */
function arrivalsSection(): HTMLElement {
  return screen.getByRole("region", { name: "Recién llegados al salón" });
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
 * The order `getPublicLatestCars` guarantees: `createdAt` descending.
 *
 * The page takes the column straight from that order — it is the read's contract,
 * not the page's sort — so a mock that handed back an unsorted pool would be
 * testing an input production never produces.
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
  // Newer than three of the six above, and still not part of the arrivals list:
  // the landing prints what can be bought, not everything the row holds.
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

describe("the landing at /", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.getSiteDefinition.mockResolvedValue(site satisfies SiteDefinition);
    state.getPublicCarsList.mockResolvedValue(ZERO_KM);
    state.getPublicLatestCars.mockResolvedValue(newestFirst(STOCK_POOL));
    state.getPublicCarsCount.mockResolvedValue(STOCK_POOL.length);
  });

  it("renders the header, the hero and the latest arrivals, in that order", async () => {
    const { container } = await renderLanding();

    const root = container.firstElementChild as HTMLElement;
    expect([...root.children].map((element) => element.tagName)).toEqual([
      "SCRIPT",
      "HEADER",
      "MAIN",
    ]);

    // Two sections and no more: the hero first, the arrivals second.
    const sections = within(screen.getByRole("main")).getAllByRole("region");
    expect(sections).toHaveLength(2);
    expect(sections[0]).toBe(heroSection());
    expect(sections[1]).toBe(arrivalsSection());
  });

  it("leaves the showroom and the later sections off the page for now", async () => {
    await renderLanding();

    expect(
      screen.queryByRole("region", { name: "Ofertas de 0 km" }),
    ).toBeNull();
    expect(
      screen.queryByRole("complementary", {
        name: "Los seis autos del playón",
      }),
    ).toBeNull();
    expect(screen.queryByText("Por qué te conviene hacerlo acá")).toBeNull();
    expect(screen.queryByText("Te esperamos con el salón abierto.")).toBeNull();
    expect(screen.queryByRole("contentinfo")).toBeNull();
    expect(
      screen.queryByRole("link", { name: "Escribinos por WhatsApp" }),
    ).toBeNull();
  });

  it("reads its inventory inside the site the URL names", async () => {
    await renderLanding();

    // The featured window asks for the `0 km` units first (km ascending) and the
    // latest window feeds both the fallback and the arrivals; both carry the slug.
    expect(state.getPublicCarsList).toHaveBeenCalledWith(
      { sort: "km-asc" },
      0,
      12,
    );
    expect(state.getPublicLatestCars).toHaveBeenCalledWith(12);
    expect(state.getPublicCarsCount).toHaveBeenCalledWith({});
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
    // The demo client is what `activeSite` would have supplied, and it is the
    // one thing this page must never read since T2.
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
    // There is no unknown slug to answer 404 for any more; the one failure left
    // is an empty table, and it must stop the page before it reads inventory.
    state.getSiteDefinition.mockRejectedValue(
      new Error("No hay ningún sitio configurado"),
    );

    await expect(renderLanding()).rejects.toThrow("No hay ningún sitio");

    expect(state.getPublicCarsList).not.toHaveBeenCalled();
    expect(state.getPublicLatestCars).not.toHaveBeenCalled();
  });

  it("renders the site's own name, not the demo pack's", async () => {
    await renderLanding();

    expect(screen.getByRole("link", { name: "Autos del Sur" })).toBeTruthy();
    expect(screen.queryByText(demo.identity.name)).toBeNull();
  });
});

/**
 * The header slice: the site's own masthead, with only the destinations this
 * landing really has.
 *
 * The artboard's eight-item navigation named a marketing site's pages. This page
 * now renders three blocks, so the row links home, to the arrivals and to the
 * catalogue — and nothing that would scroll nowhere or open a dead end.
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
  });

  it("fills the four contact units with the row's own phone, address and hours", async () => {
    await renderLanding();

    const header = within(screen.getByRole("banner"));

    // Ventas, Service and Repuestos: the one published number, three times, each
    // dialling the row's `tel:` href — never a second number the schema lacks.
    const dialable = header.getAllByRole("link", {
      name: "+54 9 112 345 6789",
    });
    expect(dialable).toHaveLength(3);
    for (const link of dialable) {
      expect(link.getAttribute("href")).toBe("tel:+5491123456789");
    }

    // Cómo llegar: the street line from the row, with the hours
    // `readHours`/`formatHours` derived from the structured column.
    const address = header.getByRole("link", {
      name: "San Martín 100, Santa Fe",
    });
    expect(address.getAttribute("href")).toBe(
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        "San Martín 100, Santa Fe",
      )}`,
    );
    expect(header.getByText("Lun a Vie 9–18 hs")).toBeTruthy();
  });

  it("links only the destinations the landing has", async () => {
    await renderLanding();

    const nav = screen.getByRole("navigation", { name: "Principal" });

    expect(
      within(nav)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual(["/", "#ingresos", "/catalogo"]);

    // Every item in the row is a destination: no dead text, no dead anchor.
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

    // `next/image` sends a local path through the optimiser, so it is the path
    // inside `src` that is compared, not the whole attribute.
    const logo = mark.querySelector("img");
    expect(logo).not.toBeNull();
    expect(decodeURIComponent(logo?.getAttribute("src") ?? "")).toContain(
      "/logos/autos-del-sur.svg",
    );

    // The two-line text is the fallback, never a caption under the logo.
    expect(mark.querySelectorAll("span")).toHaveLength(0);
  });

  it("opens the maps URL the row carries when it has one", async () => {
    const rowMapsUrl = "https://maps.app.goo.gl/autosDelSur";
    state.getSiteDefinition.mockResolvedValue(
      toSiteDefinition({
        ...SITE_ROW,
        mapsUrl: rowMapsUrl,
      } as unknown as Site) satisfies SiteDefinition,
    );

    await renderLanding();

    const header = within(screen.getByRole("banner"));
    const address = header.getByRole("link", {
      name: "San Martín 100, Santa Fe",
    });

    expect(address.getAttribute("href")).toBe(rowMapsUrl);
  });
});

/**
 * The hero slice: one invitation, one `h1` (S9), and the cheapest `0 km` unit's
 * photograph beside it.
 *
 * The hero no longer states a claim about the lot; it invites the visitor into
 * the catalogue and names the count it read. The dots stay because they are the
 * featured units the page already selects — pressing one swaps the photograph
 * and its caption, and the pressed state is announced.
 */
describe("the hero", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.getSiteDefinition.mockResolvedValue(site satisfies SiteDefinition);
    state.getPublicCarsList.mockResolvedValue(ZERO_KM);
    state.getPublicLatestCars.mockResolvedValue(newestFirst(ZERO_KM));
    state.getPublicCarsCount.mockResolvedValue(18);
  });

  it("owns the page's only h1, and its section is named by it", async () => {
    await renderLanding();

    const headings = screen.getAllByRole("heading", { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0].textContent).toBe("Encontrá tu próximo auto");
    expect(headings[0].id).toBeTruthy();

    // S9: the section is a landmark named by its own title, not an unlabelled
    // `<section>` a screen reader skips over.
    expect(heroSection().getAttribute("aria-labelledby")).toBe(headings[0].id);

    // The proposition is the first thing the hero says: the `h1` is the intro's
    // first child, with no kicker above it.
    const intro = heroSection().querySelector('[data-slot="section-intro"]');
    expect(intro?.firstElementChild?.firstElementChild).toBe(headings[0]);
  });

  it("invites the visitor into the catalogue and counts the stock it read", async () => {
    await renderLanding();

    const hero = heroSection();
    const action = within(hero).getByRole("link", { name: "Ver los autos" });
    expect(action.getAttribute("href")).toBe("/catalogo");

    expect(
      within(hero).getByText(
        "18 unidades publicadas: precio final y forma de pago a la vista.",
      ),
    ).toBeTruthy();
  });

  it("prints the photograph and the caption of the cheapest 0 km unit", async () => {
    await renderLanding();

    const hero = heroSection();

    expect(
      within(hero).getByRole("img", { name: "Volkswagen Taos 2025" }),
    ).toBeTruthy();
  });

  it("turns the three dots into controls that swap the photo and its caption", async () => {
    const user = userEvent.setup();
    await renderLanding();

    const hero = heroSection();
    const dots = within(hero).getAllByRole("button");

    expect(dots).toHaveLength(3);
    expect(dots.map((dot) => dot.getAttribute("aria-pressed"))).toEqual([
      "true",
      "false",
      "false",
    ]);

    await user.click(dots[1]);

    expect(dots.map((dot) => dot.getAttribute("aria-pressed"))).toEqual([
      "false",
      "true",
      "false",
    ]);
    expect(
      within(hero).getByRole("img", { name: "Chevrolet Tracker 2025" }),
    ).toBeTruthy();

    // Reachable without a mouse: a focused dot activates with Enter.
    dots[2].focus();
    await user.keyboard("{Enter}");

    expect(dots[2].getAttribute("aria-pressed")).toBe("true");
    expect(
      within(hero).getByRole("img", { name: "Volkswagen Amarok 2025" }),
    ).toBeTruthy();
  });

  it("keeps its invitation when the site has published no car", async () => {
    state.getPublicCarsList.mockResolvedValue([]);
    state.getPublicLatestCars.mockResolvedValue([]);
    state.getPublicCarsCount.mockResolvedValue(0);

    await renderLanding();

    const hero = heroSection();

    // The `h1` and the way into the catalogue do not depend on a photo.
    expect(
      within(hero).getByRole("link", { name: "Ver los autos" }),
    ).toBeTruthy();
    expect(
      within(hero).getByText(
        "Estamos cargando el stock. Escribinos y te avisamos cuando entre el próximo auto.",
      ),
    ).toBeTruthy();

    // No unit, no carousel and no invented photograph.
    expect(within(hero).queryAllByRole("button")).toHaveLength(0);
    expect(within(hero).queryByRole("img")).toBeNull();
  });
});

/**
 * The arrivals slice (S7): the latest units, read from the same catalogue the
 * `/catalogo` page reads, with the way into it.
 */
describe("the latest arrivals", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.getSiteDefinition.mockResolvedValue(site satisfies SiteDefinition);
    state.getPublicCarsList.mockResolvedValue(ZERO_KM);
    state.getPublicLatestCars.mockResolvedValue(newestFirst(STOCK_POOL));
    state.getPublicCarsCount.mockResolvedValue(STOCK_POOL.length);
  });

  it("prints the six most recent available units, in the read's order", async () => {
    await renderLanding();

    const rows = within(arrivalsSection()).getAllByRole("listitem");

    expect(rows).toHaveLength(6);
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

    const arrivals = within(arrivalsSection());

    expect(arrivals.queryByText("Fiat Cronos 2022")).toBeNull();
    expect(arrivals.queryByText("Peugeot 208 2021")).toBeNull();
  });

  it("names the catalogue action and how many units are left", async () => {
    await renderLanding();

    const arrivals = arrivalsSection();
    const heading = within(arrivals).getByRole("heading", {
      level: 2,
      name: "Recién llegados al salón",
    });

    expect(arrivals.getAttribute("aria-labelledby")).toBe(heading.id);

    // The heading is the first thing the section says: the eyebrow that used to
    // sit above it is gone, and with it the tracked capitals that made the
    // arrivals look like a second hero.
    expect(
      arrivals.querySelector('[data-slot="section-intro"]')?.firstElementChild
        ?.firstElementChild,
    ).toBe(heading);

    expect(
      within(arrivals).getByText(
        "Estas son las 6 más recientes. Quedan 3 unidades más en el catálogo.",
      ),
    ).toBeTruthy();

    const action = within(arrivals).getByRole("link", {
      name: "Ver el catálogo",
    });
    expect(action.getAttribute("href")).toBe("/catalogo");
  });

  it("says so when the catalogue holds nothing else", async () => {
    state.getPublicCarsCount.mockResolvedValue(6);

    await renderLanding();

    expect(
      within(arrivalsSection()).getByText(
        "Estas son todas las unidades publicadas.",
      ),
    ).toBeTruthy();
  });

  it("prints each row's own year, kilometres, type and published price", async () => {
    await renderLanding();

    const [amarok] = within(arrivalsSection()).getAllByRole("listitem");

    // Year and kilometres are two facts, not one middle-dot-joined string.
    expect(within(amarok).getByText("2025")).toBeTruthy();
    expect(within(amarok).getByText("0 km")).toBeTruthy();
    expect(within(amarok).getByText("SUV")).toBeTruthy();
    expect(
      within(amarok).getByText(
        formatPrice(62000000, "ARS").replace(/\s+/g, " "),
      ),
    ).toBeTruthy();
  });

  it("renders nothing, and no dead anchor, when the inventory is empty", async () => {
    state.getPublicCarsList.mockResolvedValue([]);
    state.getPublicLatestCars.mockResolvedValue([]);
    state.getPublicCarsCount.mockResolvedValue(0);

    const { container } = await renderLanding();

    expect(
      screen.queryByRole("region", { name: "Recién llegados al salón" }),
    ).toBeNull();
    expect(container.querySelector("#ingresos")).toBeNull();
  });
});

/**
 * The correction round's blocker: these reads are cached, and a cached value is
 * what `unstable_cache` stored, `JSON.parse`d back — so every `Date` column
 * arrives as an ISO string. The mocks elsewhere hand back real `Date`s, which is
 * exactly why this shape has to be built by hand: it is what the data cache
 * delivers, and the day it changed the page threw instead of rendering.
 */
describe("the landing when the data cache answers JSON", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.getSiteDefinition.mockResolvedValue(site satisfies SiteDefinition);
    state.getPublicCarsCount.mockResolvedValue(STOCK_POOL.length);
  });

  it("renders the hero and the arrivals when both reads arrive serialised", async () => {
    state.getPublicCarsList.mockResolvedValue(
      JSON.parse(JSON.stringify(ZERO_KM)),
    );
    state.getPublicLatestCars.mockResolvedValue(
      JSON.parse(JSON.stringify(newestFirst(STOCK_POOL))),
    );

    await renderLanding();

    expect(screen.getByRole("heading", { level: 1 })).toBeTruthy();
    expect(within(arrivalsSection()).getAllByRole("listitem")).toHaveLength(6);
  });

  it("keeps the featured window deterministic when the cached rows carry string dates", async () => {
    state.getPublicCarsList.mockResolvedValue(
      JSON.parse(JSON.stringify([ZERO_KM[1]])),
    );
    state.getPublicLatestCars.mockResolvedValue(
      JSON.parse(JSON.stringify(newestFirst(STOCK_POOL))),
    );

    await renderLanding();

    // The cheapest `0 km` unit is the fallback's first, not whatever row the
    // read happened to return first.
    expect(
      within(heroSection()).getByRole("img", { name: "Volkswagen Taos 2025" }),
    ).toBeTruthy();
  });
});
