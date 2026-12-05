// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  getPublicLatestCars: vi.fn(async (): Promise<unknown[]> => []),
  getPublicCarsCount: vi.fn(async (_filters: unknown): Promise<number> => 0),
  getSiteDefinition: vi.fn(),
}));

vi.mock("@/lib/queries/cars", () => ({
  getPublicLatestCars: state.getPublicLatestCars,
  getPublicCarsCount: state.getPublicCarsCount,
}));

vi.mock("@/lib/site/current", () => ({
  getSiteDefinition: state.getSiteDefinition,
  SITE_MISSING_MESSAGE: "No hay ningún sitio configurado",
}));

import SiteHomePage from "../(showroom)/page";
import { toSiteDefinition } from "@/lib/site/site-definition";
import { formatKm, formatPrice } from "@/lib/utils";
import type { Site } from "@generated/prisma/client";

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

type CarFixture = {
  id: string;
  title: string;
  slug: string;
  price: number;
  year: number;
  kilometers: number;
  currency: string;
  status: string;
  images: string[];
};

function car(
  overrides: Partial<CarFixture> &
    Pick<CarFixture, "id" | "title" | "slug" | "price">,
): CarFixture {
  return {
    year: 2025,
    kilometers: 0,
    currency: "ARS",
    status: "AVAILABLE",
    images: [],
    ...overrides,
  };
}

const STOCK_POOL = [
  car({
    id: "car-taos",
    slug: "volkswagen-taos-2025",
    title: "Volkswagen Taos 2025",
    price: 39500000,
    images: ["volkswagen_taos_2025_1"],
  }),
  car({
    id: "car-hilux",
    slug: "toyota-hilux-2022",
    title: "Toyota Hilux 2022",
    price: 45000000,
    year: 2022,
    kilometers: 60000,
    images: ["toyota_hilux_3"],
  }),
  car({
    id: "car-tracker",
    slug: "chevrolet-tracker-2025",
    title: "Chevrolet Tracker 2025",
    price: 39900000,
    images: ["chevrolet_tracker_2025_1"],
  }),
  car({
    id: "car-focus",
    slug: "ford-focus-2018",
    title: "Ford Focus 2018",
    price: 24000000,
    year: 2018,
    kilometers: 96000,
    images: ["ford_focus_1"],
  }),
  car({
    id: "car-ranger",
    slug: "ford-ranger-2021",
    title: "Ford Ranger 2021",
    price: 38000000,
    year: 2021,
    kilometers: 78000,
    images: ["ford_ranger_1"],
  }),
  car({
    id: "car-reserved",
    slug: "fiat-cronos-2022",
    title: "Fiat Cronos 2022",
    price: 26000000,
    year: 2022,
    kilometers: 45000,
    status: "RESERVED",
    images: ["fiat_cronos_1"],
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
  }),
];

const TOTAL_CARS = 6;
const ZERO_KM_CARS = 2;

function mockStock() {
  state.getPublicLatestCars.mockResolvedValue(STOCK_POOL);
  state.getPublicCarsCount.mockImplementation(async (filters: unknown) =>
    (filters as { maxKm?: number }).maxKm === 0 ? ZERO_KM_CARS : TOTAL_CARS,
  );
}

function dealerScript(): Record<string, unknown> {
  const scripts = document.querySelectorAll(
    'script[type="application/ld+json"]',
  );
  const dealers = [...scripts]
    .map((element) => JSON.parse(element.textContent ?? "{}"))
    .filter((payload) => payload["@type"] === "AutoDealer");

  expect(dealers).toHaveLength(1);

  return dealers[0];
}

beforeEach(() => {
  vi.resetAllMocks();
  state.getSiteDefinition.mockResolvedValue(site);
  mockStock();
});

describe("the showroom header", () => {
  it("prints the site's own name as the only wordmark", async () => {
    render(await SiteHomePage());

    const header = screen.getByRole("banner");
    const wordmark = within(header).getByRole("link", {
      name: "Autos del Sur",
    });

    expect(wordmark.getAttribute("href")).toBe("/");
    expect(wordmark.textContent).toBe("Autos del Sur");
  });

  it("draws the logo the site uploaded instead of the text wordmark", async () => {
    state.getSiteDefinition.mockResolvedValue(siteWithLogo);
    render(await SiteHomePage());

    const wordmark = screen.getByRole("link", { name: "Autos del Sur" });
    const logo = wordmark.querySelector("img");

    expect(logo?.getAttribute("src") ?? "").toContain("autos-del-sur.svg");
    expect(wordmark.textContent).toBe("");
  });

  it("counts the published stock in three words, next to the one action", async () => {
    render(await SiteHomePage());

    const header = screen.getByRole("banner");

    expect(within(header).getByText("6 unidades publicadas")).not.toBeNull();

    const action = within(header).getByRole("link", { name: "Consultar" });

    expect(action.getAttribute("href")).toBe(site.whatsapp.href);
  });

  it("carries no search and no second navigation", async () => {
    render(await SiteHomePage());

    const header = screen.getByRole("banner");

    expect(within(header).queryByRole("searchbox")).toBeNull();
    expect(within(header).queryByRole("navigation")).toBeNull();
    expect(within(header).getAllByRole("link")).toHaveLength(2);
  });
});

describe("the hero", () => {
  it("owns the page's only h1, in one line about the two inventories", async () => {
    render(await SiteHomePage());

    const headings = screen.getAllByRole("heading", { level: 1 });

    expect(headings).toHaveLength(1);
    expect(headings[0].textContent).toBe("Usados y 0 km");
  });

  it("says concesionaria, counts the stock and offers the catalogue", async () => {
    render(await SiteHomePage());

    const hero = screen
      .getByRole("heading", { level: 1 })
      .closest("section") as HTMLElement;

    expect(within(hero).getByText(/Somos una concesionaria/)).not.toBeNull();
    expect(within(hero).getByText(/6 unidades publicadas/)).not.toBeNull();

    const action = within(hero).getByRole("link", { name: "Ver los autos" });

    expect(action.getAttribute("href")).toBe("/catalogo");
    expect(within(hero).getAllByRole("link")).toHaveLength(1);
  });

  it("prints the showroom photograph with its own size on it", async () => {
    render(await SiteHomePage());

    const photo = screen.getByAltText("El salón con los autos del stock");

    expect(photo.getAttribute("src")).toBe("/hero.jpg");
    expect(photo.getAttribute("width")).toBe("1920");
    expect(photo.getAttribute("height")).toBe("1080");
  });

  it("keeps its invitation when the site has published no car", async () => {
    state.getPublicLatestCars.mockResolvedValue([]);
    state.getPublicCarsCount.mockResolvedValue(0);
    render(await SiteHomePage());

    const hero = screen
      .getByRole("heading", { level: 1 })
      .closest("section") as HTMLElement;

    expect(within(hero).getByText(/Estamos cargando el stock/)).not.toBeNull();
    expect(
      within(hero)
        .getByRole("link", { name: "Ver los autos" })
        .getAttribute("href"),
    ).toBe("/catalogo");
  });
});

describe("the stock wall", () => {
  function wallSection(): HTMLElement {
    return screen.getByRole("region", { name: "El stock del salón" });
  }

  it("is a section named by its own h2, with the hero still the only h1", async () => {
    render(await SiteHomePage());

    const wall = wallSection();
    const heading = within(wall).getByRole("heading", { level: 2 });

    expect(heading.textContent).toBe("El stock del salón");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });

  it("prints the first four available units, in the read's order", async () => {
    render(await SiteHomePage());

    const wall = wallSection();
    const links = within(wall)
      .getAllByRole("link")
      .filter((link) =>
        (link.getAttribute("href") ?? "").startsWith("/autos/"),
      );

    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/autos/volkswagen-taos-2025",
      "/autos/toyota-hilux-2022",
      "/autos/chevrolet-tracker-2025",
      "/autos/ford-focus-2018",
    ]);
  });

  it("leaves out a reserved or a sold unit", async () => {
    render(await SiteHomePage());

    const wall = wallSection();

    expect(
      within(wall).queryByRole("link", { name: /Fiat Cronos/ }),
    ).toBeNull();
    expect(
      within(wall).queryByRole("link", { name: /Peugeot 208/ }),
    ).toBeNull();
  });

  it("tags every panel with the row's price, year and kilometres", async () => {
    render(await SiteHomePage());

    const wall = wallSection();

    for (const row of STOCK_POOL.slice(0, 4)) {
      const panel = within(wall).getByRole("link", {
        name: new RegExp(row.title.split(" ")[0]),
      });
      const kmLabel =
        row.kilometers === 0 ? "0 km" : `${formatKm(row.kilometers)} km`;

      expect(panel.textContent).toContain(
        formatPrice(row.price, row.currency).replace(/\u00a0/g, " "),
      );
      expect(panel.textContent).toContain(String(row.year));
      expect(panel.textContent).toContain(kmLabel);
    }
  });

  it("marks 0 km apart from usado on the tag itself", async () => {
    render(await SiteHomePage());

    const wall = wallSection();
    const zeroKm = within(wall).getByRole("link", { name: /Taos/ });
    const used = within(wall).getByRole("link", { name: /Hilux/ });

    expect(zeroKm.textContent).toContain("0 km");
    expect(zeroKm.textContent).not.toContain("Usado");
    expect(used.textContent).toContain("Usado");
  });

  it("lets the visitor act on the distinction through the catalogue's own filter", async () => {
    render(await SiteHomePage());

    const wall = wallSection();
    const zeroKm = within(wall).getByRole("link", { name: /0 km \(2\)/ });
    const all = within(wall).getByRole("link", {
      name: /Todos \(6\) · Usados \(4\)/,
    });

    expect(zeroKm.getAttribute("href")).toBe("/catalogo?maxKm=0");
    expect(all.getAttribute("href")).toBe("/catalogo");
  });

  it("says so, with no dead anchor, when the inventory is empty", async () => {
    state.getPublicLatestCars.mockResolvedValue([]);
    state.getPublicCarsCount.mockResolvedValue(0);
    render(await SiteHomePage());

    const wall = wallSection();

    expect(
      within(wall).getByText(/Sin unidades publicadas por ahora/),
    ).not.toBeNull();
    expect(
      within(wall)
        .getAllByRole("link")
        .filter((link) =>
          (link.getAttribute("href") ?? "").startsWith("/autos/"),
        ),
    ).toHaveLength(0);
  });
});

describe("the page around the wall", () => {
  it("reserves every picture's box before it loads", async () => {
    render(await SiteHomePage());

    const images = document.querySelectorAll("main img");

    expect(images.length).toBeGreaterThanOrEqual(4);

    for (const image of images) {
      expect(image.getAttribute("width")).toMatch(/^[1-9]\d*$/);
      expect(image.getAttribute("height")).toMatch(/^[1-9]\d*$/);
      expect(image.getAttribute("alt")).not.toBe("");
    }
  });

  it("publishes the site the page shows in its structured data", async () => {
    render(await SiteHomePage());

    const dealer = dealerScript();
    const address = dealer["address"] as Record<string, string>;

    expect(dealer["name"]).toBe("Autos del Sur");
    expect(dealer["telephone"]).toBe(site.identity.contact.phoneRaw);
    expect(address["streetAddress"]).toBe("San Martín 100");
    expect(address["addressLocality"]).toBe("Santa Fe");

    const visit = document.querySelector(".sr-visit");

    expect(visit?.textContent).toContain("San Martín 100, Santa Fe");
    expect(visit?.textContent).toContain(site.identity.contact.phoneDisplay);
  });

  it("claims no review it does not print", async () => {
    render(await SiteHomePage());

    const dealer = dealerScript();

    expect(dealer).not.toHaveProperty("aggregateRating");
    expect(dealer).not.toHaveProperty("review");
    expect(
      document.querySelectorAll('script[type="application/ld+json"]'),
    ).toHaveLength(1);
  });

  it("sends every unit to the page that already holds its lead form", async () => {
    render(await SiteHomePage());

    const wall = screen.getByRole("region", { name: "El stock del salón" });
    const units = within(wall)
      .getAllByRole("link")
      .filter((link) =>
        (link.getAttribute("href") ?? "").startsWith("/autos/"),
      );

    expect(units.length).toBeGreaterThan(0);

    for (const unit of units) {
      expect(unit.getAttribute("href")).toMatch(/^\/autos\/[a-z0-9-]+$/);
    }
  });
});
