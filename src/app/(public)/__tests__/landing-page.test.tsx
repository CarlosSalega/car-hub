// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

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

import BroadsideHomePage from "../(broadside)/page";
import { FAQS } from "@/lib/faqs/curated";
import { toSiteDefinition } from "@/lib/site/site-definition";
import { formatKm, formatPrice } from "@/lib/utils";
import type { Site } from "@generated/prisma/client";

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

const STOCK_BRANDS = [
  { id: "brand-1", name: "Volkswagen" },
  { id: "brand-2", name: "Toyota" },
];

const TOTAL_CARS = 18;
const ZERO_KM_CARS = 2;

function mockStock() {
  state.getPublicLatestCars.mockResolvedValue(STOCK_POOL);
  state.getPublicCarsCount.mockImplementation(async (filters: unknown) =>
    (filters as { maxKm?: number }).maxKm === 0 ? ZERO_KM_CARS : TOTAL_CARS,
  );
  state.getStockBrands.mockResolvedValue(STOCK_BRANDS);
}
function normalized(element: HTMLElement): string {
  return (element.textContent ?? "").replace(/\s/g, " ");
}
function normalizedPrice(formatted: string): string {
  return formatted.replace(/\s/g, " ");
}
function listSection(): HTMLElement {
  return screen.getByRole("region", { name: "El aviso de precios" });
}
function listLinks(): HTMLElement[] {
  return within(listSection())
    .getAllByRole("link")
    .filter((link) => (link.getAttribute("href") ?? "").startsWith("/autos/"));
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

function searchForm(): HTMLFormElement {
  const form = document.querySelector("form[action='/catalogo']");
  if (!(form instanceof HTMLFormElement))
    throw new Error("the search form is not on screen");
  return form;
}

beforeEach(() => {
  vi.resetAllMocks();
  state.getSiteDefinition.mockResolvedValue(site);
  state.getPublishedReviewSummary.mockResolvedValue(null);
  mockStock();
});

describe("the broadside header", () => {
  it("prints the site's own name as the wordmark home link", async () => {
    render(await BroadsideHomePage());

    const header = screen.getByRole("banner");
    const wordmark = within(header).getByRole("link", {
      name: "Autos del Sur",
    });

    expect(wordmark.getAttribute("href")).toBe("/");
  });

  it("opens exactly two doors: buy and sell", async () => {
    render(await BroadsideHomePage());

    const nav = screen.getByRole("navigation", { name: "Puertas" });
    const doors = within(nav).getAllByRole("link");

    expect(doors).toHaveLength(2);
    expect(doors[0].textContent).toBe("Comprar");
    expect(doors[0].getAttribute("href")).toBe("/catalogo");
    expect(doors[1].textContent).toBe("Vendé tu auto");
    expect(doors[1].getAttribute("href")).toBe("#permuta");
  });

  it("prints the row's phone as a tel link and the row's WhatsApp", async () => {
    render(await BroadsideHomePage());

    const header = screen.getByRole("banner");
    const phone = within(header).getByRole("link", {
      name: site.identity.contact.phoneDisplay,
    });

    expect(phone.getAttribute("href")).toBe(site.whatsapp.telHref);
    expect(phone.getAttribute("href")).toMatch(/^tel:/);

    const whatsapp = within(header).getByRole("link", { name: "WhatsApp" });

    expect(whatsapp.getAttribute("href")).toBe(site.whatsapp.href);
  });
});

describe("the hero with the search inside it", () => {
  it("owns the page's only h1", async () => {
    render(await BroadsideHomePage());

    const headings = screen.getAllByRole("heading", { level: 1 });

    expect(headings).toHaveLength(1);
    expect(headings[0].textContent).toContain("Usados");
  });

  it("counts the stock in one sentence", async () => {
    render(await BroadsideHomePage());

    const hero = screen
      .getByRole("heading", { level: 1 })
      .closest("section") as HTMLElement;

    expect(within(hero).getByText(/18 unidades publicadas/)).not.toBeNull();
  });

  it("prints the showroom plate with its own size on it", async () => {
    render(await BroadsideHomePage());

    const photo = screen.getByAltText("El salón con los autos del stock");

    expect(photo.getAttribute("src")).toBe("/hero.jpg");
    expect(photo.getAttribute("width")).toBe("1920");
    expect(photo.getAttribute("height")).toBe("1080");
  });

  it("sends a real GET form at the catalogue with only the params it reads", async () => {
    render(await BroadsideHomePage());

    const form = searchForm();

    expect(form.method).toBe("get");
    expect(form.getAttribute("action")).toBe("/catalogo");
    expect((form.querySelector("[name='q']") as HTMLElement).tagName).toBe(
      "INPUT",
    );
    expect((form.querySelector("[name='brand']") as HTMLElement).tagName).toBe(
      "SELECT",
    );
    expect((form.querySelector("[name='maxKm']") as HTMLElement).tagName).toBe(
      "SELECT",
    );

    for (const name of ["q", "brand", "maxKm"]) {
      expect(form.querySelectorAll(`[name='${name}']`)).toHaveLength(1);
    }
  });

  it("lists the stock's brands in the brand field", async () => {
    render(await BroadsideHomePage());

    const brand = searchForm().querySelector(
      "[name='brand']",
    ) as HTMLSelectElement;
    const options = [...brand.options].map((option) => option.textContent);

    expect(options).toContain("Todas las marcas");
    expect(options).toContain("Volkswagen");
    expect(options).toContain("Toyota");
  });

  it("carries the real count on the submit button", async () => {
    render(await BroadsideHomePage());

    const submit = within(searchForm()).getByRole("button", {
      name: "Buscar entre 18 unidades",
    });

    expect(submit.getAttribute("type")).toBe("submit");
  });
});

describe("the page around the hero", () => {
  it("reserves every picture's box before it loads", async () => {
    render(await BroadsideHomePage());

    const images = document.querySelectorAll("main img");

    expect(images.length).toBeGreaterThanOrEqual(1);

    for (const image of images) {
      expect(image.getAttribute("width")).toMatch(/^[1-9]\d*$/);
      expect(image.getAttribute("height")).toMatch(/^[1-9]\d*$/);
      expect(image.getAttribute("alt")).not.toBe("");
    }
  });

  it("publishes the site the page shows in its structured data", async () => {
    render(await BroadsideHomePage());

    const dealer = dealerScript();
    const address = dealer["address"] as Record<string, string>;

    expect(dealer["name"]).toBe("Autos del Sur");
    expect(dealer["telephone"]).toBe(site.identity.contact.phoneRaw);
    expect(address["streetAddress"]).toBe("San Martín 100");
    expect(address["addressLocality"]).toBe("Santa Fe");

    const footer = screen.getByRole("contentinfo").textContent ?? "";

    expect(footer).toContain("Autos del Sur");
    expect(footer).toContain("San Martín 100, Santa Fe");
    expect(footer).toContain(site.identity.contact.phoneDisplay);
  });

  it("keeps the lead path on the phone and the WhatsApp links", async () => {
    render(await BroadsideHomePage());

    const tels = [...document.querySelectorAll("a[href^='tel:']")].map((link) =>
      link.getAttribute("href"),
    );
    const was = [...document.querySelectorAll("a[href*='whatsapp.com']")].map(
      (link) => link.getAttribute("href"),
    );

    expect(tels).toContain(site.whatsapp.telHref);
    expect(was).toContain(site.whatsapp.href);
    expect(was.length).toBeGreaterThanOrEqual(2);
  });
});

describe("the proof band", () => {
  it("counts the curated aggregate the module computes", async () => {
    render(await BroadsideHomePage());

    const proof = screen.getByRole("region", {
      name: "Lo que cuentan quienes compraron",
    });

    expect(proof.textContent).toContain("4,8");
    expect(proof.textContent).toContain("6 reseñas");
  });

  it("prints two whole quotes with author, stars and date", async () => {
    render(await BroadsideHomePage());

    const proof = screen.getByRole("region", {
      name: "Lo que cuentan quienes compraron",
    });
    const quotes = within(proof).getAllByRole("figure");

    expect(quotes).toHaveLength(2);
    expect(proof.textContent).toContain("Mariana Ferreyra");
    expect(proof.textContent).toContain("Compré un Corolla usado");
    expect(within(proof).getAllByRole("img", { name: /de 5$/ })).toHaveLength(
      2,
    );
    expect(proof.querySelector("img")).toBeNull();
  });

  it("matches its structured data to the visible aggregate and quotes", async () => {
    render(await BroadsideHomePage());

    const dealer = dealerScript();
    const aggregate = dealer["aggregateRating"] as Record<string, unknown>;
    const nodes = dealer["review"] as Array<Record<string, unknown>>;
    const quotes = screen
      .getByRole("region", { name: "Lo que cuentan quienes compraron" })
      .querySelectorAll("blockquote");

    expect(aggregate["ratingValue"]).toBe(4.8);
    expect(aggregate["reviewCount"]).toBe(6);
    expect(nodes).toHaveLength(6);
    expect(quotes).toHaveLength(2);
    expect(
      screen
        .getByRole("region", { name: "Las seis reseñas" })
        .querySelectorAll("blockquote"),
    ).toHaveLength(6);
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
    render(await BroadsideHomePage());

    const dealer = dealerScript();
    const aggregate = dealer["aggregateRating"] as Record<string, unknown>;

    expect(aggregate["ratingValue"]).toBe(4.9);
    expect(aggregate["reviewCount"]).toBe(10);
    expect(screen.getAllByText(/10 reseñas/)).toHaveLength(2);
  });
});

describe("the price list", () => {
  it("is a section named by its own h2, with the hero still the only h1", async () => {
    render(await BroadsideHomePage());

    const list = listSection();
    const heading = within(list).getByRole("heading", { level: 2 });

    expect(heading.textContent).toBe("El aviso de precios");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });

  it("prints the available units in the catalogue order", async () => {
    render(await BroadsideHomePage());

    expect(listLinks().map((link) => link.getAttribute("href"))).toEqual([
      "/autos/volkswagen-taos-2025",
      "/autos/toyota-hilux-2022",
      "/autos/chevrolet-tracker-2025",
      "/autos/ford-focus-2018",
      "/autos/volkswagen-vento-2019",
      "/autos/ford-ranger-2021",
    ]);
  });

  it("leaves out a reserved or a sold unit", async () => {
    render(await BroadsideHomePage());

    expect(listLinks()).toHaveLength(6);
    expect(
      within(listSection()).queryByRole("link", { name: /Fiat Cronos/ }),
    ).toBeNull();
    expect(
      within(listSection()).queryByRole("link", { name: /Peugeot 208/ }),
    ).toBeNull();
  });

  it("reads every row as year, fuel, kilometres and final price", async () => {
    render(await BroadsideHomePage());

    const hilux = within(listSection()).getByRole("link", {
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
    render(await BroadsideHomePage());

    const zeroKm = within(listSection()).getByRole("link", {
      name: /Taos/,
    });
    const used = within(listSection()).getByRole("link", {
      name: /Hilux/,
    });

    expect(zeroKm.textContent).toContain("0 km");
    expect(zeroKm.textContent).not.toContain("Usado");
    expect(used.textContent).toContain("Usado");
  });

  it("filters the list in place with the rows true counts", async () => {
    const user = userEvent.setup();
    render(await BroadsideHomePage());

    const list = listSection();

    expect(
      within(list).getByRole("button", { name: "Todas (6)" }),
    ).not.toBeNull();
    expect(
      within(list).getByRole("button", { name: "0 km (2)" }),
    ).not.toBeNull();
    expect(
      within(list).getByRole("button", { name: "Usadas (4)" }),
    ).not.toBeNull();

    await user.click(within(list).getByRole("button", { name: "0 km (2)" }));

    expect(listLinks().map((link) => link.getAttribute("href"))).toEqual([
      "/autos/volkswagen-taos-2025",
      "/autos/chevrolet-tracker-2025",
    ]);

    await user.click(within(list).getByRole("button", { name: "Usadas (4)" }));

    expect(listLinks()).toHaveLength(4);

    await user.click(within(list).getByRole("button", { name: "Todas (6)" }));

    expect(listLinks()).toHaveLength(6);
  });

  it("names the global totals beside the catalogue link", async () => {
    render(await BroadsideHomePage());

    const list = listSection();

    expect(list.textContent).toContain("18 publicadas");
    expect(list.textContent).toContain("2 de 0 km");
    expect(
      within(list)
        .getByRole("link", { name: "Abrir el catálogo completo" })
        .getAttribute("href"),
    ).toBe("/catalogo");
  });

  it("says so when the inventory is empty", async () => {
    state.getPublicLatestCars.mockResolvedValue([]);
    state.getPublicCarsCount.mockResolvedValue(0);
    render(await BroadsideHomePage());

    expect(
      within(listSection()).getByText(/Sin unidades publicadas por ahora/),
    ).not.toBeNull();
    expect(within(listSection()).queryAllByRole("link")).toHaveLength(0);
  });
});

describe("the trade block", () => {
  function tradeSection(): HTMLElement {
    return screen.getByRole("region", { name: "Tu usado vale" });
  }

  it("lands the header second door on its own id", async () => {
    render(await BroadsideHomePage());

    const door = screen
      .getByRole("navigation", { name: "Puertas" })
      .querySelector('a[href="#permuta"]');

    expect(door?.textContent).toBe("Vendé tu auto");
    expect(tradeSection().getAttribute("id")).toBe("permuta");
  });

  it("reads the selected unit final price first", async () => {
    render(await BroadsideHomePage());

    const trade = tradeSection();
    const select = within(trade).getByLabelText(
      "La unidad que te interesa",
    ) as HTMLSelectElement;

    expect(select.options.length).toBe(6);
    expect(normalized(trade)).toContain("Precio final");
    expect(normalized(trade)).toContain(
      normalizedPrice(formatPrice(39500000, "ARS")),
    );
  });

  it("reads the balance off the real price, three ways", async () => {
    const user = userEvent.setup();
    render(await BroadsideHomePage());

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

  it("shows no readout without a number, with the route to the enquiry", async () => {
    const user = userEvent.setup();
    render(await BroadsideHomePage());

    const trade = tradeSection();
    const input = within(trade).getByLabelText("Cuánto vale tu usado");

    await user.type(input, "no es un número");
    expect(within(trade).queryByText(/Te quedan|Cubrís/)).toBeNull();
    expect(normalized(trade)).toContain("Precio final");
    expect(
      within(trade)
        .getByRole("link", { name: "Coordinar por WhatsApp" })
        .getAttribute("href"),
    ).toContain("api.whatsapp.com");
    expect(
      within(trade)
        .getByRole("link", { name: "Consultar por esta unidad" })
        .getAttribute("href"),
    ).toBe("/autos/volkswagen-taos-2025");
  });
});

describe("how we work", () => {
  function howSection(): HTMLElement {
    return screen.getByRole("region", { name: "Cómo trabajamos" });
  }

  it("names the three steps the repo stands behind", async () => {
    render(await BroadsideHomePage());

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
  });
});

describe("the full reviews", () => {
  function reviewsSection(): HTMLElement {
    return screen.getByRole("region", { name: "Las seis reseñas" });
  }

  it("prints the six curated quotes whole", async () => {
    render(await BroadsideHomePage());

    const reviews = reviewsSection();
    const quotes = within(reviews).getAllByRole("figure");

    expect(quotes).toHaveLength(6);
    expect(reviews.textContent).toContain("4,8");
    expect(reviews.textContent).toContain("6 reseñas");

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

    expect(reviews.querySelector("img")).toBeNull();
  });
});

describe("the brand row", () => {
  it("names the stock's brands in type, with nothing drawn", async () => {
    render(await BroadsideHomePage());

    const proof = screen.getByRole("region", { name: "Las marcas del stock" });
    const text = proof.textContent ?? "";

    for (const brand of STOCK_BRANDS) {
      expect(text).toContain(brand.name);
    }

    expect(within(proof).queryByRole("img")).toBeNull();
  });

  it("renders nothing when the catalogue carries no brand", async () => {
    state.getStockBrands.mockResolvedValue([]);
    render(await BroadsideHomePage());

    expect(
      screen.queryByRole("region", { name: "Las marcas del stock" }),
    ).toBeNull();
  });
});

describe("the visit", () => {
  function visitSection(): HTMLElement {
    return screen.getByRole("region", { name: "La sede" });
  }

  it("prints the address, the phone, the hours and the ways out", async () => {
    render(await BroadsideHomePage());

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
    render(await BroadsideHomePage());

    expect(within(visitSection()).queryByTitle(/Ubicación de/)).toBeNull();
  });

  it("loads one embed on request and moves focus into it", async () => {
    const user = userEvent.setup();
    render(await BroadsideHomePage());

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
    render(await BroadsideHomePage());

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

  it("opens each question natively", async () => {
    const user = userEvent.setup();
    render(await BroadsideHomePage());

    const summaries = faqSection().querySelectorAll("summary");

    expect(summaries).toHaveLength(6);

    const first = summaries[0].closest("details") as HTMLDetailsElement;

    expect(first.open).toBe(false);
    await user.click(summaries[0]);
    expect(first.open).toBe(true);
    await user.click(summaries[0]);
    expect(first.open).toBe(false);
  });
});

describe("the close", () => {
  it("signs with the site's name, facts, hours and the routes that exist", async () => {
    render(await BroadsideHomePage());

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
      "#lista",
      "#permuta",
      "#preguntas",
    ]) {
      expect(hrefs).toContain(href);
    }
  });
});
