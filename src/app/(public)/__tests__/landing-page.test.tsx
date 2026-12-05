// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const fetchMock = vi.hoisted(() => vi.fn());

const STOCK_BRANDS = [
  { id: "brand-1", name: "Volkswagen" },
  { id: "brand-2", name: "Toyota" },
  { id: "brand-3", name: "Ford" },
  { id: "brand-4", name: "Chevrolet" },
  { id: "brand-5", name: "Fiat" },
  { id: "brand-6", name: "Peugeot" },
  { id: "brand-7", name: "Renault" },
  { id: "brand-8", name: "Nissan" },
];

const state = vi.hoisted(() => ({
  getPublicLatestCars: vi.fn(async (): Promise<unknown[]> => []),
  getPublicCarsCount: vi.fn(async (_filters: unknown): Promise<number> => 0),
  getSiteDefinition: vi.fn(),
  getPublishedReviewSummary: vi.fn(async (): Promise<unknown> => null),
  getStockBrands: vi.fn(async (): Promise<unknown[]> => []),
}));

vi.mock("@/lib/queries/cars", () => ({
  getPublicLatestCars: state.getPublicLatestCars,
  getPublicCarsCount: state.getPublicCarsCount,
}));

vi.mock("@/lib/queries/reviews", () => ({
  getPublishedReviewSummary: state.getPublishedReviewSummary,
}));

vi.mock("@/lib/queries/brands", () => ({
  getStockBrands: state.getStockBrands,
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
  state.getPublishedReviewSummary.mockResolvedValue(null);
  state.getStockBrands.mockResolvedValue(STOCK_BRANDS);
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

    expect(action.getAttribute("href")).toBe("#consulta");
    expect(action.className).toContain("cs-action--quiet");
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

    expect(action.getAttribute("href")).toBe("#consulta");
    expect(action.className).not.toContain("cs-action--quiet");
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
    ).toBe("#consulta");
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

  it("says so when the filter matches no row", async () => {
    const user = userEvent.setup();
    state.getPublicLatestCars.mockResolvedValue(STOCK_POOL.slice(0, 1));
    render(await ConsoleHomePage());

    const panel = panelSection();

    expect(
      within(panel).getByRole("button", { name: "Usadas (0)" }),
    ).not.toBeNull();

    await user.click(within(panel).getByRole("button", { name: "Usadas (0)" }));

    expect(
      within(panel).getByText(/Ninguna unidad en este estado por ahora/),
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

    const aggregate = dealer["aggregateRating"] as Record<string, unknown>;
    const nodes = dealer["review"] as Array<Record<string, unknown>>;
    const quotes = document.querySelectorAll(".cs-quote blockquote");

    expect(aggregate["ratingValue"]).toBe(4.8);
    expect(aggregate["reviewCount"]).toBe(6);
    expect(nodes).toHaveLength(6);
    expect(quotes).toHaveLength(6);
    expect((nodes[0]["author"] as Record<string, unknown>)["name"]).toBe(
      "Mariana Ferreyra",
    );
    expect(quotes[0].textContent).toContain("Compré un Corolla usado");
    expect(
      (nodes[0]["reviewRating"] as Record<string, unknown>)["ratingValue"],
    ).toBe(5);
  });

  it("prefers the published summary when it has rows", async () => {
    state.getPublishedReviewSummary.mockResolvedValue({
      count: 10,
      average: 4.9,
    });
    render(await ConsoleHomePage());

    const dealer = dealerScript();
    const aggregate = dealer["aggregateRating"] as Record<string, unknown>;

    expect(aggregate["ratingValue"]).toBe(4.9);
    expect(aggregate["reviewCount"]).toBe(10);
    expect(screen.getByText(/10 reseñas/)).not.toBeNull();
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

describe("the trade readout", () => {
  function tradeSection(): HTMLElement {
    return screen.getByRole("region", { name: "Tu usado como parte de pago" });
  }

  it("reads the selected unit's final price first", async () => {
    render(await ConsoleHomePage());

    const trade = tradeSection();
    const select = within(trade).getByLabelText(
      "La unidad que te interesa",
    ) as HTMLSelectElement;

    expect(select.options.length).toBe(6);
    expect(normalized(trade)).toContain("Precio final");
    expect(normalized(trade)).toContain(
      normalizedPrice(formatPrice(39500000, "ARS")),
    );
    expect(
      within(trade)
        .getByRole("link", { name: "Consultar por esta unidad" })
        .getAttribute("href"),
    ).toBe("#consulta");
  });

  it("reads the balance off the real price, three ways", async () => {
    const user = userEvent.setup();
    render(await ConsoleHomePage());

    const trade = tradeSection();
    await user.selectOptions(
      within(trade).getByLabelText("La unidad que te interesa"),
      "toyota-hilux-2022",
    );
    const input = within(trade).getByLabelText("Cuánto vale tu usado");

    await user.type(input, "30000000");
    expect(normalized(trade)).toContain(
      `Te quedan ${normalizedPrice(formatPrice(15000000, "ARS"))}`,
    );
    expect(normalized(trade)).toContain("Toyota Hilux 2022, por financiar");

    await user.clear(input);
    await user.type(input, "45000000");
    expect(normalized(trade)).toContain("Cubrís el precio final");

    await user.clear(input);
    await user.type(input, "100000000");
    expect(normalized(trade)).toContain("Cubrís el precio final");
  });

  it("shows no readout without a number, with the route to the form", async () => {
    const user = userEvent.setup();
    render(await ConsoleHomePage());

    const trade = tradeSection();
    const input = within(trade).getByLabelText("Cuánto vale tu usado");

    await user.type(input, "no es un número");
    expect(within(trade).queryByText(/Te quedan|Cubrís/)).toBeNull();
    expect(normalized(trade)).toContain("Precio final");
    expect(
      within(trade).getByRole("link", { name: "Consultar por esta unidad" }),
    ).not.toBeNull();
  });
});

describe("how we work", () => {
  function howSection(): HTMLElement {
    return screen.getByRole("region", { name: "Cómo trabajamos" });
  }

  it("names the three steps the repo stands behind", async () => {
    render(await ConsoleHomePage());

    const how = howSection();
    const steps = within(how).getAllByRole("listitem");

    expect(steps).toHaveLength(3);

    const text = how.textContent ?? "";

    for (const claim of [
      "Tasamos tu usado",
      "+Autos",
      "BNA",
      "prendario",
      "evaluación crediticia",
      "Verificación del automotor",
      "informe de dominio",
      "transferencia",
    ]) {
      expect(text).toContain(claim);
    }

    for (const step of steps) {
      expect(step.querySelector("a")?.getAttribute("href")).toBe("#consulta");
    }
  });
});

describe("the consultation", () => {
  function consultSection(): HTMLElement {
    return screen.getByRole("region", { name: "Consultá por tu auto" });
  }

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("offers the three intents with the unit select first", async () => {
    render(await ConsoleHomePage());

    const consult = consultSection();
    const intents = within(consult).getAllByRole("radio");

    expect(intents).toHaveLength(3);
    expect(consult.textContent).toContain("Quiero reservar un auto");
    expect(consult.textContent).toContain("Busco un auto que no veo");
    expect(consult.textContent).toContain("Quiero consultar financiación");

    const select = within(consult).getByLabelText(
      "¿Qué unidad te interesa?",
    ) as HTMLSelectElement;

    expect(select.options.length).toBe(8);
    expect(
      within(consult).getByRole("button", { name: "Pedir reserva" }),
    ).not.toBeNull();
  });

  it("complains about every empty field and keeps what was typed", async () => {
    const user = userEvent.setup();
    render(await ConsoleHomePage());

    const consult = consultSection();
    await user.type(within(consult).getByLabelText("Tu nombre"), "Juan");
    await user.type(within(consult).getByLabelText("Tu teléfono"), "12ab34");
    await user.click(
      within(consult).getByRole("button", { name: "Pedir reserva" }),
    );

    expect(fetchMock).not.toHaveBeenCalled();
    expect(consult.textContent).toContain("Elegí una unidad");
    expect(consult.textContent).toContain("al menos 6 dígitos");
    expect(consult.textContent).toContain("permiso para contactarte");
    expect(
      (within(consult).getByLabelText("Tu nombre") as HTMLInputElement).value,
    ).toBe("Juan");
  });

  it("files a real lead through the one endpoint", async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true }),
    });
    render(await ConsoleHomePage());

    const consult = consultSection();
    await user.selectOptions(
      within(consult).getByLabelText("¿Qué unidad te interesa?"),
      "volkswagen-taos-2025",
    );
    await user.type(within(consult).getByLabelText("Tu nombre"), "Juan Pérez");
    await user.type(
      within(consult).getByLabelText("Tu teléfono"),
      "3425551234",
    );
    await user.click(within(consult).getByLabelText(/Acepto que me contacten/));
    await user.click(
      within(consult).getByRole("button", { name: "Pedir reserva" }),
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const body = JSON.parse(init.body as string);

    expect(url).toBe("/api/leads");
    expect(init.method).toBe("POST");
    expect(body.carSlug).toBe("volkswagen-taos-2025");
    expect(body.name).toBe("Juan Pérez");
    expect(body.consent).toBe(true);
    expect(body).toHaveProperty("attribution");

    const confirmation = await within(consult).findByRole("status");

    expect(confirmation.textContent).toContain("Recibimos tu pedido.");
    expect(document.activeElement).toBe(confirmation);
  });

  it("files the financing question with its prefix", async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true }),
    });
    render(await ConsoleHomePage());

    const consult = consultSection();
    await user.click(
      within(consult).getByRole("radio", { name: /financiación/ }),
    );
    await user.selectOptions(
      within(consult).getByLabelText("¿Para qué unidad es la consulta?"),
      "toyota-hilux-2022",
    );
    await user.type(
      within(consult).getByLabelText("¿Qué querés saber de la financiación?"),
      "¿El prendario pide recibo de sueldo?",
    );
    await user.type(within(consult).getByLabelText("Tu nombre"), "Juan Pérez");
    await user.type(
      within(consult).getByLabelText("Tu teléfono"),
      "3425551234",
    );
    await user.click(within(consult).getByLabelText(/Acepto que me contacten/));
    await user.click(
      within(consult).getByRole("button", { name: "Consultar financiación" }),
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const body = JSON.parse(init.body as string);

    expect(body.carSlug).toBe("toyota-hilux-2022");
    expect(body.message).toBe(
      "Financiación: ¿El prendario pide recibo de sueldo?",
    );

    const confirmation = await within(consult).findByRole("status");

    expect(confirmation.textContent).toContain("Recibimos tu consulta.");
  });

  it("leaves what was typed when the server rejects the send", async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValue({
      ok: false,
      json: async () => ({
        error: { fieldErrors: { phone: ["El teléfono no es válido"] } },
      }),
    });
    render(await ConsoleHomePage());

    const consult = consultSection();
    await user.selectOptions(
      within(consult).getByLabelText("¿Qué unidad te interesa?"),
      "volkswagen-taos-2025",
    );
    await user.type(within(consult).getByLabelText("Tu nombre"), "Juan Pérez");
    await user.type(within(consult).getByLabelText("Tu teléfono"), "123456");
    await user.click(within(consult).getByLabelText(/Acepto que me contacten/));
    await user.click(
      within(consult).getByRole("button", { name: "Pedir reserva" }),
    );

    expect(
      within(consult).getByText("El teléfono no es válido"),
    ).not.toBeNull();
    expect(
      (within(consult).getByLabelText("Tu nombre") as HTMLInputElement).value,
    ).toBe("Juan Pérez");
    expect(within(consult).queryByRole("status")).toBeNull();
  });

  it("reaches every control and the submit by keyboard alone", async () => {
    const user = userEvent.setup();
    render(await ConsoleHomePage());

    const consult = consultSection();
    const stops: string[] = [];

    (
      within(consult).getByLabelText("¿Qué unidad te interesa?") as HTMLElement
    ).focus();

    for (let step = 0; step < 4; step++) {
      await user.tab();
      const active = document.activeElement as HTMLElement | null;
      stops.push(active?.id ?? active?.textContent?.slice(0, 24) ?? "nothing");
    }

    expect(stops[0]).toBe("consulta-nombre");
    expect(stops[1]).toBe("consulta-telefono");
    expect(stops[2]).toBe("consulta-consentimiento");
    expect((document.activeElement as HTMLButtonElement).tagName).toBe(
      "BUTTON",
    );
    expect((document.activeElement as HTMLButtonElement).type).toBe("submit");
  });
});

describe("the reviews", () => {
  function reviewsSection(): HTMLElement {
    return screen.getByRole("region", { name: "Lo que dicen" });
  }

  it("prints the six curated quotes whole, with author, stars and date", async () => {
    render(await ConsoleHomePage());

    const reviews = reviewsSection();
    const quotes = within(reviews).getAllByRole("figure");

    expect(quotes.length).toBeGreaterThanOrEqual(6);

    const text = reviews.textContent ?? "";

    for (const author of [
      "Mariana Ferreyra",
      "Sebastián Ríos",
      "Carla Benítez",
      "Diego Quiroga",
      "Lucía Sosa",
      "Martín Etcheverry",
    ]) {
      expect(text).toContain(author);
    }

    const stars = within(reviews).getAllByRole("img", {
      name: /de 5 estrellas/,
    });

    expect(stars).toHaveLength(6);
    expect(within(reviews).getAllByText(/hace/).length).toBeGreaterThanOrEqual(
      6,
    );
  });

  it("shows no invented face next to a quote", async () => {
    render(await ConsoleHomePage());

    expect(reviewsSection().querySelector("img")).toBeNull();
  });

  it("counts the curated aggregate the module computes", async () => {
    render(await ConsoleHomePage());

    const reviews = reviewsSection();

    expect(reviews.textContent).toContain("4,8");
    expect(reviews.textContent).toContain("6 reseñas");
  });

  it("offers no review link when the site has no review page", async () => {
    render(await ConsoleHomePage());

    expect(
      within(reviewsSection()).queryByRole("link", {
        name: "Dejar una reseña",
      }),
    ).toBeNull();
  });

  it("offers the review page when the site has one", async () => {
    state.getSiteDefinition.mockResolvedValue(
      toSiteDefinition({
        ...SITE_ROW,
        reviewUrl: "https://g.page/r/autos-del-sur/review",
      } as unknown as Site),
    );
    render(await ConsoleHomePage());

    const action = within(reviewsSection()).getByRole("link", {
      name: "Dejar una reseña",
    });

    expect(action.getAttribute("href")).toBe(
      "https://g.page/r/autos-del-sur/review",
    );
  });
});

describe("the brand row", () => {
  it("names the stock's brands in type, with nothing drawn", async () => {
    render(await ConsoleHomePage());

    const proof = screen.getByRole("region", { name: "Las marcas del stock" });
    const text = proof.textContent ?? "";

    for (const brand of STOCK_BRANDS) {
      expect(text).toContain(brand.name);
    }

    expect(within(proof).queryByRole("img")).toBeNull();
  });

  it("renders nothing when the catalogue carries no brand", async () => {
    state.getStockBrands.mockResolvedValue([]);
    render(await ConsoleHomePage());

    expect(
      screen.queryByRole("region", { name: "Las marcas del stock" }),
    ).toBeNull();
  });
});

describe("the visit", () => {
  function visitSection(): HTMLElement {
    return screen.getByRole("region", { name: "La sede" });
  }

  it("prints the address, the phone, the hours and the two ways out", async () => {
    render(await ConsoleHomePage());

    const visit = visitSection();
    const text = visit.textContent ?? "";

    expect(text).toContain("San Martín 100");
    expect(text).toContain("Santa Fe");
    expect(text).toContain(site.identity.contact.phoneDisplay);
    expect(text).toContain("Lun a Vie");

    const phone = within(visit).getByRole("link", {
      name: site.identity.contact.phoneDisplay,
    });

    expect(phone.getAttribute("href")).toBe(site.whatsapp.telHref);
    expect(
      within(visit)
        .getByRole("link", { name: "Cómo llegar" })
        .getAttribute("href"),
    ).toBe(site.identity.mapsUrl);
  });

  it("loads no map before the visitor asks for it", async () => {
    render(await ConsoleHomePage());

    expect(within(visitSection()).queryByTitle(/Ubicación de/)).toBeNull();
  });

  it("loads one embed on request and moves focus into it", async () => {
    const user = userEvent.setup();
    render(await ConsoleHomePage());

    const visit = visitSection();
    await user.click(
      within(visit).getByRole("button", { name: "Ver el mapa" }),
    );

    const frame = await within(visit).findByTitle(/Ubicación de/);
    const src = frame.getAttribute("src") ?? "";

    expect(src).toContain("https://maps.google.com/maps");
    expect(src).not.toContain("0,0");
    expect(src).toContain(encodeURIComponent(site.identity.address.display));
    expect(document.activeElement).toBe(frame);
    expect(
      within(visit).queryByRole("button", { name: "Ver el mapa" }),
    ).toBeNull();
  });
});

describe("the answers", () => {
  function faqSection(): HTMLElement {
    return screen.getByRole("region", { name: "Preguntas frecuentes" });
  }

  function faqScript(): Record<string, unknown> {
    const scripts = document.querySelectorAll(
      'script[type="application/ld+json"]',
    );
    const faqs = [...scripts]
      .map((element) => JSON.parse(element.textContent ?? "{}"))
      .filter((payload) => payload["@type"] === "FAQPage");

    expect(faqs).toHaveLength(1);

    return faqs[0];
  }

  it("answers the same six questions its structured data names", async () => {
    const { FAQS } = await import("@/lib/faqs/curated");
    render(await ConsoleHomePage());

    const faq = faqScript();
    const entities = faq["mainEntity"] as Array<Record<string, unknown>>;
    const questions = faqSection().querySelectorAll("summary");

    expect(entities).toHaveLength(6);
    expect(entities).toHaveLength(FAQS.length);
    expect(questions).toHaveLength(FAQS.length);

    for (const [index, entity] of entities.entries()) {
      expect(entity["name"]).toBe(FAQS[index].question);
      expect(
        (entity["acceptedAnswer"] as Record<string, unknown>)["text"],
      ).toBe(FAQS[index].answer);
      expect(questions[index].textContent).toContain(FAQS[index].question);
    }
  });

  it("opens each question natively, one at a time or all at once", async () => {
    const user = userEvent.setup();
    render(await ConsoleHomePage());

    const faqs = faqSection();
    const summaries = faqs.querySelectorAll("summary");

    expect(summaries).toHaveLength(6);
    expect(faqs.textContent).toContain("¿Toman mi usado como parte de pago?");

    const first = summaries[0].closest("details") as HTMLDetailsElement;

    expect(first.open).toBe(false);
    summaries[0].focus();
    expect(document.activeElement).toBe(summaries[0]);
    await user.click(summaries[0]);
    expect(first.open).toBe(true);
    await user.click(summaries[0]);
    expect(first.open).toBe(false);
  });
});

describe("the close", () => {
  it("signs with the site's name, facts, hours and the routes that exist", async () => {
    render(await ConsoleHomePage());

    const footer = screen.getByRole("contentinfo");
    const text = footer.textContent ?? "";

    expect(text).toContain("Autos del Sur");
    expect(text).toContain("San Martín 100, Santa Fe");
    expect(text).toContain(site.identity.contact.phoneDisplay);
    expect(text).toContain("Lun a Vie");
    expect(text).toContain(String(new Date().getFullYear()));
    expect(text).not.toMatch(/CUIT|S\.A\.|SRL/i);

    const hrefs = within(footer)
      .getAllByRole("link")
      .map((link) => link.getAttribute("href"));

    for (const href of [
      "/",
      "/catalogo",
      "/catalogo?maxKm=0",
      "#permuta",
      "#como-trabajamos",
      "#consulta",
      "/admin",
    ]) {
      expect(hrefs).toContain(href);
    }
  });
});
