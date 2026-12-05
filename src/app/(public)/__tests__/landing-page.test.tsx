// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  getPublicCarsCount: vi.fn(async (_filters: unknown): Promise<number> => 0),
  getSiteDefinition: vi.fn(),
  getPublishedReviewSummary: vi.fn(async (): Promise<unknown> => null),
  getStockBrands: vi.fn(async (): Promise<unknown[]> => []),
}));

vi.mock("@/lib/queries/cars", () => ({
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
import { toSiteDefinition } from "@/lib/site/site-definition";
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

const STOCK_BRANDS = [
  { id: "brand-1", name: "Volkswagen" },
  { id: "brand-2", name: "Toyota" },
];

const TOTAL_CARS = 18;

function mockStock() {
  state.getPublicCarsCount.mockResolvedValue(TOTAL_CARS);
  state.getStockBrands.mockResolvedValue(STOCK_BRANDS);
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
    expect(doors[1].getAttribute("href")).toContain("api.whatsapp.com");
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

  it("prints four whole quotes with author, stars and date", async () => {
    render(await BroadsideHomePage());

    const proof = screen.getByRole("region", {
      name: "Lo que cuentan quienes compraron",
    });
    const quotes = within(proof).getAllByRole("figure");

    expect(quotes).toHaveLength(4);
    expect(proof.textContent).toContain("Mariana Ferreyra");
    expect(proof.textContent).toContain("Compré un Corolla usado");
    expect(within(proof).getAllByRole("img", { name: /de 5$/ })).toHaveLength(
      4,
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
    expect(quotes).toHaveLength(4);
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
    expect(screen.getByText(/10 reseñas/)).not.toBeNull();
  });
});
