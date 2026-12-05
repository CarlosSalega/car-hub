// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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

import ConsoleHomePage from "../(console)/page";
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
} as unknown as Site;

const site = toSiteDefinition(SITE_ROW);

type CarFixture = {
  id: string;
  title: string;
  slug: string;
  price: number;
  version: string;
  fuelType: string;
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
    version: "Highline 1.4 TSI",
    fuelType: "GASOLINE",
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
    version: "SRX 2.8 TDI 4x4",
    fuelType: "DIESEL",
    year: 2022,
    kilometers: 60000,
    images: ["toyota_hilux_3"],
  }),
  car({
    id: "car-tracker",
    slug: "chevrolet-tracker-2025",
    title: "Chevrolet Tracker 2025",
    price: 39900000,
    version: "LTZ 1.2 Turbo",
    images: ["chevrolet_tracker_2025_1"],
  }),
  car({
    id: "car-focus",
    slug: "ford-focus-2018",
    title: "Ford Focus 2018",
    price: 24000000,
    version: "SE Plus Powershift 2.0",
    year: 2018,
    kilometers: 96000,
    images: ["ford_focus_1"],
  }),
  car({
    id: "car-vento",
    slug: "volkswagen-vento-2019",
    title: "Volkswagen Vento 2019",
    price: 27500000,
    year: 2019,
    kilometers: 84000,
    images: ["volkswagen_vento_1"],
  }),
  car({
    id: "car-ranger",
    slug: "ford-ranger-2021",
    title: "Ford Ranger 2021",
    price: 38000000,
    version: "XLT 3.2 TDCi 4x4",
    fuelType: "DIESEL",
    year: 2021,
    kilometers: 78000,
    images: ["ford_ranger_1"],
  }),
  car({
    id: "car-reserved",
    slug: "fiat-cronos-2022",
    title: "Fiat Cronos 2022",
    price: 26000000,
    version: "Drive 1.3",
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
    version: "Active Triptronic",
    year: 2021,
    kilometers: 91000,
    status: "SOLD",
    images: ["peugeot_208_1"],
  }),
];

const TOTAL_CARS = 7;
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

function panelSection(): HTMLElement {
  return screen.getByRole("region", { name: "El stock, en lecturas" });
}

function normalized(element: HTMLElement): string {
  return (element.textContent ?? "").replace(/\s/g, " ");
}

function normalizedPrice(formatted: string): string {
  return formatted.replace(/\s/g, " ");
}

function panelLinks(): HTMLElement[] {
  return within(panelSection())
    .getAllByRole("link")
    .filter((link) => (link.getAttribute("href") ?? "").startsWith("/autos/"));
}

beforeEach(() => {
  vi.resetAllMocks();
  state.getSiteDefinition.mockResolvedValue(site);
  mockStock();
});

describe("the console header", () => {
  it("prints the site's own name as the only wordmark", async () => {
    render(await ConsoleHomePage());

    const header = screen.getByRole("banner");
    const wordmark = within(header).getByRole("link", {
      name: "Autos del Sur",
    });

    expect(wordmark.getAttribute("href")).toBe("/");
    expect(wordmark.textContent).toBe("Autos del Sur");
  });

  it("counts the published stock in three words, next to the one action", async () => {
    render(await ConsoleHomePage());

    const header = screen.getByRole("banner");

    expect(within(header).getByText("7 unidades publicadas")).not.toBeNull();

    const action = within(header).getByRole("link", { name: "Consultar" });

    expect(action.getAttribute("href")).toBe("/autos/volkswagen-taos-2025");
  });

  it("carries no search and no second navigation", async () => {
    render(await ConsoleHomePage());

    const header = screen.getByRole("banner");

    expect(within(header).queryByRole("searchbox")).toBeNull();
    expect(within(header).queryByRole("navigation")).toBeNull();
    expect(within(header).getAllByRole("link")).toHaveLength(2);
  });
});

describe("the hero", () => {
  it("owns the page's only h1, saying what the business is", async () => {
    render(await ConsoleHomePage());

    const headings = screen.getAllByRole("heading", { level: 1 });

    expect(headings).toHaveLength(1);
    expect(headings[0].textContent).toBe("La concesionaria de usados y 0 km");
  });

  it("counts the stock in one sentence and sends to the lead form", async () => {
    render(await ConsoleHomePage());

    const hero = screen
      .getByRole("heading", { level: 1 })
      .closest("section") as HTMLElement;

    expect(within(hero).getByText(/7 unidades publicadas/)).not.toBeNull();

    const action = within(hero).getByRole("link", {
      name: "Consultar por un auto",
    });

    expect(action.getAttribute("href")).toBe("/autos/volkswagen-taos-2025");
    expect(within(hero).getAllByRole("link")).toHaveLength(1);
  });

  it("prints the showroom photograph with its own size on it", async () => {
    render(await ConsoleHomePage());

    const hero = screen
      .getByRole("heading", { level: 1 })
      .closest("section") as HTMLElement;
    const photo = within(hero).getByAltText("El salón con los autos del stock");

    expect(photo.getAttribute("src")).toContain("hero.jpg");
    expect(photo.getAttribute("width")).toBe("1920");
    expect(photo.getAttribute("height")).toBe("1080");
  });

  it("keeps its invitation when the site has published no car", async () => {
    state.getPublicLatestCars.mockResolvedValue([]);
    state.getPublicCarsCount.mockResolvedValue(0);
    render(await ConsoleHomePage());

    const hero = screen
      .getByRole("heading", { level: 1 })
      .closest("section") as HTMLElement;

    expect(within(hero).getByText(/Estamos cargando el stock/)).not.toBeNull();
    expect(
      within(hero)
        .getByRole("link", { name: "Consultar por un auto" })
        .getAttribute("href"),
    ).toBe(site.whatsapp.href);
  });
});

describe("the stock panel", () => {
  it("is a section named by its own h2, with the hero still the only h1", async () => {
    render(await ConsoleHomePage());

    const panel = panelSection();
    const heading = within(panel).getByRole("heading", { level: 2 });

    expect(heading.textContent).toBe("El stock, en lecturas");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });

  it("prints the available units in the read's order", async () => {
    render(await ConsoleHomePage());

    expect(panelLinks().map((link) => link.getAttribute("href"))).toEqual([
      "/autos/volkswagen-taos-2025",
      "/autos/toyota-hilux-2022",
      "/autos/chevrolet-tracker-2025",
      "/autos/ford-focus-2018",
      "/autos/volkswagen-vento-2019",
      "/autos/ford-ranger-2021",
    ]);
  });

  it("leaves out a reserved or a sold unit", async () => {
    render(await ConsoleHomePage());

    expect(panelLinks()).toHaveLength(6);
    expect(
      within(panelSection()).queryByRole("link", { name: /Fiat Cronos/ }),
    ).toBeNull();
    expect(
      within(panelSection()).queryByRole("link", { name: /Peugeot 208/ }),
    ).toBeNull();
  });

  it("reads every row as year, kilometres, fuel, version and final price", async () => {
    render(await ConsoleHomePage());

    const hilux = within(panelSection()).getByRole("link", {
      name: /Toyota Hilux/,
    });

    expect(hilux.textContent).toContain("SRX 2.8 TDI 4x4");
    expect(hilux.textContent).toContain("2022");
    expect(hilux.textContent).toContain(`${formatKm(60000)} km`);
    expect(hilux.textContent).toContain("Diesel");
    expect(normalized(hilux)).toContain(
      normalizedPrice(formatPrice(45000000, "ARS")),
    );
  });

  it("marks 0 km apart from usado on the row itself", async () => {
    render(await ConsoleHomePage());

    const zeroKm = within(panelSection()).getByRole("link", {
      name: /Taos/,
    });
    const used = within(panelSection()).getByRole("link", {
      name: /Hilux/,
    });

    expect(zeroKm.textContent).toContain("0 km");
    expect(zeroKm.textContent).not.toContain("Usado");
    expect(used.textContent).toContain("Usado");
  });

  it("filters the ledger in place with the panel's true counts", async () => {
    const user = userEvent.setup();
    render(await ConsoleHomePage());

    const panel = panelSection();

    expect(
      within(panel).getByRole("button", { name: "Todas (6)" }),
    ).not.toBeNull();
    expect(
      within(panel).getByRole("button", { name: "0 km (2)" }),
    ).not.toBeNull();
    expect(
      within(panel).getByRole("button", { name: "Usadas (4)" }),
    ).not.toBeNull();

    await user.click(within(panel).getByRole("button", { name: "0 km (2)" }));

    expect(panelLinks().map((link) => link.getAttribute("href"))).toEqual([
      "/autos/volkswagen-taos-2025",
      "/autos/chevrolet-tracker-2025",
    ]);

    await user.click(within(panel).getByRole("button", { name: "Usadas (4)" }));

    expect(panelLinks()).toHaveLength(4);

    await user.click(within(panel).getByRole("button", { name: "Todas (6)" }));

    expect(panelLinks()).toHaveLength(6);
  });

  it("names the global totals beside the ledger", async () => {
    render(await ConsoleHomePage());

    const panel = panelSection();

    expect(panel.textContent).toContain("7 publicadas");
    expect(panel.textContent).toContain("2 de 0 km");
    expect(panel.textContent).toContain("5 usadas");
  });

  it("keeps the catalogue one link away", async () => {
    render(await ConsoleHomePage());

    expect(
      within(panelSection())
        .getByRole("link", { name: "Abrir el catálogo completo" })
        .getAttribute("href"),
    ).toBe("/catalogo");
  });

  it("says so when the inventory is empty", async () => {
    state.getPublicLatestCars.mockResolvedValue([]);
    state.getPublicCarsCount.mockResolvedValue(0);
    render(await ConsoleHomePage());

    expect(
      within(panelSection()).getByText(/Sin unidades publicadas por ahora/),
    ).not.toBeNull();
    expect(panelLinks()).toHaveLength(0);
  });
});

describe("the page around the panel", () => {
  it("reserves every picture's box before it loads", async () => {
    render(await ConsoleHomePage());

    const images = document.querySelectorAll("main img");

    expect(images.length).toBeGreaterThanOrEqual(7);

    for (const image of images) {
      expect(image.getAttribute("width")).toMatch(/^[1-9]\d*$/);
      expect(image.getAttribute("height")).toMatch(/^[1-9]\d*$/);
      expect(image.getAttribute("alt")).not.toBe("");
    }
  });

  it("publishes the site the page shows in its structured data", async () => {
    render(await ConsoleHomePage());

    const dealer = dealerScript();
    const address = dealer["address"] as Record<string, string>;

    expect(dealer["name"]).toBe("Autos del Sur");
    expect(dealer["telephone"]).toBe(site.identity.contact.phoneRaw);
    expect(address["streetAddress"]).toBe("San Martín 100");
    expect(address["addressLocality"]).toBe("Santa Fe");

    const sede = document.querySelector(".cs-sede");

    expect(sede?.textContent).toContain("San Martín 100, Santa Fe");
    expect(sede?.textContent).toContain(site.identity.contact.phoneDisplay);
  });

  it("sends every unit to the page that already holds its lead form", async () => {
    render(await ConsoleHomePage());

    const units = panelLinks();

    expect(units.length).toBeGreaterThan(0);

    for (const unit of units) {
      expect(unit.getAttribute("href")).toMatch(/^\/autos\/[a-z0-9-]+$/);
    }
  });
});
