// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  getPublicLatestCars: vi.fn(async (): Promise<unknown[]> => []),
  getPublicCarsCount: vi.fn(async (_filters: unknown): Promise<number> => 0),
  getSiteDefinition: vi.fn(),
  getPublishedReviews: vi.fn(async (): Promise<unknown[]> => []),
  getPublishedReviewSummary: vi.fn(async (): Promise<unknown> => null),
  getStockBrands: vi.fn(async (): Promise<unknown[]> => []),
}));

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

const fetchMock = vi.hoisted(() => vi.fn());

vi.mock("@/lib/queries/cars", () => ({
  getPublicLatestCars: state.getPublicLatestCars,
  getPublicCarsCount: state.getPublicCarsCount,
}));

vi.mock("@/lib/site/current", () => ({
  getSiteDefinition: state.getSiteDefinition,
  SITE_MISSING_MESSAGE: "No hay ningún sitio configurado",
}));

vi.mock("@/lib/queries/reviews", () => ({
  getPublishedReviews: state.getPublishedReviews,
  getPublishedReviewSummary: state.getPublishedReviewSummary,
}));

vi.mock("@/lib/queries/brands", () => ({
  getStockBrands: state.getStockBrands,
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

const TOTAL_CARS = 7;
const ZERO_KM_CARS = 2;

function mockStock() {
  state.getPublicLatestCars.mockResolvedValue(STOCK_POOL);
  state.getPublicCarsCount.mockImplementation(async (filters: unknown) =>
    (filters as { maxKm?: number }).maxKm === 0 ? ZERO_KM_CARS : TOTAL_CARS,
  );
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

function faqSection(): HTMLElement {
  return screen.getByRole("region", { name: "Preguntas frecuentes" });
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
  state.getPublishedReviews.mockResolvedValue([]);
  state.getPublishedReviewSummary.mockResolvedValue(null);
  state.getStockBrands.mockResolvedValue(STOCK_BRANDS);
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

  it("prints the name in text even when the site uploaded a bitmap logo", async () => {
    state.getSiteDefinition.mockResolvedValue(siteWithLogo);
    render(await SiteHomePage());

    const wordmark = screen.getByRole("link", { name: "Autos del Sur" });

    expect(wordmark.textContent).toBe("Autos del Sur");
    expect(wordmark.querySelector("img")).toBeNull();
  });

  it("counts the published stock in three words, next to the one action", async () => {
    render(await SiteHomePage());

    const header = screen.getByRole("banner");

    expect(within(header).getByText("7 unidades publicadas")).not.toBeNull();

    const action = within(header).getByRole("link", { name: "Consultar" });

    expect(action.getAttribute("href")).toBe("#consulta");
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

  it("says concesionaria, counts the stock and sends to the consultation", async () => {
    render(await SiteHomePage());

    const hero = screen
      .getByRole("heading", { level: 1 })
      .closest("section") as HTMLElement;

    expect(within(hero).getByText(/Somos una concesionaria/)).not.toBeNull();
    expect(within(hero).getByText(/7 unidades publicadas/)).not.toBeNull();

    const action = within(hero).getByRole("link", {
      name: "Consultar por un auto",
    });

    expect(action.getAttribute("href")).toBe("#consulta");
    expect(within(hero).getAllByRole("link")).toHaveLength(1);
  });

  it("prints the showroom photograph with its own size on it", async () => {
    render(await SiteHomePage());

    const hero = screen
      .getByRole("heading", { level: 1 })
      .closest("section") as HTMLElement;
    const photo = within(hero).getByAltText("El salón con los autos del stock");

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
        .getByRole("link", { name: "Consultar por un auto" })
        .getAttribute("href"),
    ).toBe("#consulta");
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
      name: /Todos \(7\) · Usados \(5\)/,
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

  it("carries the visible aggregate and the six visible quotes", async () => {
    render(await SiteHomePage());

    const dealer = dealerScript();
    const aggregate = dealer["aggregateRating"] as Record<string, unknown>;
    const nodes = dealer["review"] as Array<Record<string, unknown>>;
    const quotes = document.querySelectorAll(".sr-quote blockquote");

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
    render(await SiteHomePage());

    const dealer = dealerScript();
    const aggregate = dealer["aggregateRating"] as Record<string, unknown>;

    expect(aggregate["ratingValue"]).toBe(4.9);
    expect(aggregate["reviewCount"]).toBe(10);
    expect(screen.getByText(/10 reseñas/)).not.toBeNull();
  });

  it("answers the same six questions its structured data names", async () => {
    const { FAQS } = await import("@/lib/faqs/curated");
    render(await SiteHomePage());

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

describe("the trade-in", () => {
  function tradeSection(): HTMLElement {
    return screen.getByRole("region", { name: "Tu usado como parte de pago" });
  }

  it("lists every available unit and tags its price up front", async () => {
    render(await SiteHomePage());

    const trade = tradeSection();
    const select = within(trade).getByLabelText(
      "La unidad que te interesa",
    ) as HTMLSelectElement;

    expect(select.options.length).toBe(6);
    expect(select.options[0].text).toContain("Volkswagen Taos 2025");
    expect(select.options[0].text).toContain(
      formatPrice(39500000, "ARS").replace(/\u00a0/g, " "),
    );

    const tag = trade.querySelector(".sr-balance") as HTMLElement;

    expect(normalized(tag)).toContain("$ 39.500.000");
    expect(normalized(tag)).toContain("precio final");
    expect(within(trade).queryByText(/Te quedan|Cubrís/)).toBeNull();
    expect(
      within(trade)
        .getByRole("link", { name: "Consultar por esta unidad" })
        .getAttribute("href"),
    ).toBe("#consulta");
  });

  it("reads the balance off the real price, three ways", async () => {
    const user = userEvent.setup();
    render(await SiteHomePage());

    const trade = tradeSection();
    await user.selectOptions(
      within(trade).getByLabelText("La unidad que te interesa"),
      "toyota-hilux-2022",
    );
    const input = within(trade).getByLabelText("Cuánto vale tu usado");

    await user.type(input, "30000000");
    expect(normalized(trade)).toContain("Te quedan $ 15.000.000");
    expect(normalized(trade)).toContain("por financiar · Toyota Hilux 2022");

    await user.clear(input);
    await user.type(input, "45000000");
    expect(normalized(trade)).toContain("Cubrís el precio final");

    await user.clear(input);
    await user.type(input, "100000000");
    expect(normalized(trade)).toContain("Cubrís el precio final");
  });

  it("falls back to the price tag without a number", async () => {
    const user = userEvent.setup();
    render(await SiteHomePage());

    const trade = tradeSection();
    const input = within(trade).getByLabelText("Cuánto vale tu usado");

    await user.type(input, "no es un número");
    expect(within(trade).queryByText(/Te quedan|Cubrís/)).toBeNull();
    expect(normalized(trade)).toContain("precio final");
  });

  function normalized(section: HTMLElement): string {
    return (section.textContent ?? "").replace(/\s/g, " ");
  }
});

describe("how we work", () => {
  function howSection(): HTMLElement {
    return screen.getByRole("region", { name: "Cómo trabajamos" });
  }

  it("names the three steps the repo stands behind", async () => {
    render(await SiteHomePage());

    const how = howSection();
    const steps = within(how).getAllByRole("listitem");

    expect(steps).toHaveLength(3);

    const text = how.textContent ?? "";

    for (const claim of [
      "tasamos tu usado",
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

  it("walks three real photos down with their own boxes", async () => {
    render(await SiteHomePage());

    const photos = within(howSection()).getAllByRole("img");

    expect(photos).toHaveLength(3);

    for (const photo of photos) {
      expect(photo.getAttribute("width")).toMatch(/^[1-9]\d*$/);
      expect(photo.getAttribute("height")).toMatch(/^[1-9]\d*$/);
      expect(photo.getAttribute("alt")).not.toBe("");
    }
  });
});

describe("the consultation", () => {
  function consultSection(): HTMLElement {
    return screen.getByRole("region", {
      name: "Consultá por tu auto",
    });
  }

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  it("offers the three intents with the unit select first", async () => {
    render(await SiteHomePage());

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

  it("keeps WhatsApp as the secondary route", async () => {
    render(await SiteHomePage());

    const consult = consultSection();
    const whatsapp = within(consult).getByRole("link", {
      name: "escribinos por WhatsApp",
    });

    expect(whatsapp.getAttribute("href")).toBe(site.whatsapp.href);
  });

  it("complains about every empty field and keeps what was typed", async () => {
    const user = userEvent.setup();
    render(await SiteHomePage());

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
    render(await SiteHomePage());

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

  it("leaves what was typed when the server rejects the send", async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValue({
      ok: false,
      json: async () => ({
        error: { fieldErrors: { phone: ["El teléfono no es válido"] } },
      }),
    });
    render(await SiteHomePage());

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
    render(await SiteHomePage());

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
    return screen.getByRole("region", { name: "Lo que cuentan" });
  }

  it("prints the six curated quotes whole, with author, stars and date", async () => {
    render(await SiteHomePage());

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

    expect(stars.length).toBe(6);
  });

  it("shows no invented face next to a quote", async () => {
    render(await SiteHomePage());

    const faces = reviewsSection().querySelectorAll("img");

    expect(faces).toHaveLength(1);
    expect(faces[0].getAttribute("alt")).toBe("El salón por dentro");
  });

  it("counts the curated aggregate the module computes", async () => {
    render(await SiteHomePage());

    const reviews = reviewsSection();

    expect(reviews.textContent).toContain("4,8");
    expect(reviews.textContent).toContain("6 reseñas");
  });

  it("offers no review link when the site has no review page", async () => {
    render(await SiteHomePage());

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
    render(await SiteHomePage());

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
    render(await SiteHomePage());

    const proof = screen.getByRole("region", { name: "Las marcas del stock" });
    const text = proof.textContent ?? "";

    for (const brand of STOCK_BRANDS) {
      expect(text).toContain(brand.name);
    }

    expect(within(proof).queryByRole("img")).toBeNull();
  });

  it("renders nothing when the catalogue carries no brand", async () => {
    state.getStockBrands.mockResolvedValue([]);
    render(await SiteHomePage());

    expect(
      screen.queryByRole("region", { name: "Las marcas del stock" }),
    ).toBeNull();
  });
});

describe("the visit", () => {
  function visitSection(): HTMLElement {
    return screen.getByRole("region", { name: "El salón" });
  }

  it("prints the address, the phone, the hours and the two ways out", async () => {
    render(await SiteHomePage());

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
    render(await SiteHomePage());

    expect(within(visitSection()).queryByTitle(/Ubicación de/)).toBeNull();
  });

  it("loads one embed on request and moves focus into it", async () => {
    const user = userEvent.setup();
    render(await SiteHomePage());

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
  it("opens each question natively, one at a time or all at once", async () => {
    const user = userEvent.setup();
    render(await SiteHomePage());

    const faqs = faqSection();
    const summaries = faqs.querySelectorAll("summary");

    expect(summaries).toHaveLength(6);
    expect(faqs.textContent).toContain("¿Toman mi usado como parte de pago?");
    expect(faqs.textContent).toContain("prendario");

    const first = summaries[0].closest("details") as HTMLDetailsElement;

    expect(first.open).toBe(false);
    expect(summaries[0].tabIndex).toBeGreaterThanOrEqual(0);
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
    render(await SiteHomePage());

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
