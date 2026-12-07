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

import MarketHomePage from "../(market)/page";
import { CURATED_REVIEWS } from "@/lib/reviews/curated";

const SITE = {
  url: "https://carhub.test",
  identity: {
    name: "Car Hub",
    dealerDescription: "Usados y 0 km en Ramos Mejía",
    address: {
      street: "Av. Rivadavia 12345",
      locality: "Ramos Mejía",
      region: "Buenos Aires",
      country: "AR",
      display: "Av. Rivadavia 12345, Ramos Mejía",
    },
    contact: {
      phoneDisplay: "11 4444-5555",
      phoneRaw: "+541144445555",
    },
    hoursDisplay: ["Lunes a viernes de 9 a 19", "Sábados de 9 a 13"],
    mapsUrl: "https://maps.google.com/?q=car+hub",
    geo: { latitude: -34.64, longitude: -58.56 },
  },
  whatsapp: {
    digits: "5491144445555",
    href: "https://wa.me/5491144445555",
    telHref: "tel:+541144445555",
  },
};

const BRANDS = [
  { id: "brand-toyota", name: "Toyota" },
  { id: "brand-vw", name: "Volkswagen" },
  { id: "brand-ford", name: "Ford" },
];

function mockCounts(total: number, zeroKm: number) {
  state.getPublicCarsCount.mockImplementation(async (filters: unknown) =>
    filters && typeof filters === "object" && "maxKm" in filters
      ? zeroKm
      : total,
  );
}

async function renderPage() {
  render(await MarketHomePage());
  return screen.getByRole("main");
}

describe("market landing", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.getSiteDefinition.mockResolvedValue(SITE);
    state.getStockBrands.mockResolvedValue(BRANDS);
    state.getPublishedReviewSummary.mockResolvedValue(null);
    mockCounts(18, 3);
  });

  it("opens with the two doors and the phone the buyer actually uses", async () => {
    await renderPage();
    const header = screen.getByRole("banner");
    const doors = within(header).getByRole("navigation", { name: "Puertas" });
    expect(
      within(doors)
        .getAllByRole("link")
        .map((link) => link.textContent),
    ).toEqual(["Comprar", "Vendé tu auto"]);
    expect(
      within(header)
        .getByRole("link", { name: SITE.identity.contact.phoneDisplay })
        .getAttribute("href"),
    ).toBe(SITE.whatsapp.telHref);
    expect(
      within(header)
        .getByRole("link", { name: "WhatsApp" })
        .getAttribute("href"),
    ).toBe(SITE.whatsapp.href);
  });

  it("searches the real catalogue from the fold, with the count in the button", async () => {
    const main = await renderPage();
    const form = within(main).getByRole("search");
    expect(form.getAttribute("method")).toBe("get");
    expect(form.getAttribute("action")).toBe("/catalogo");
    expect(
      within(form)
        .getAllByRole("searchbox")
        .map((field) => field.getAttribute("name")),
    ).toEqual(["q"]);
    expect(
      within(form)
        .getAllByRole("combobox")
        .map((field) => field.getAttribute("name")),
    ).toEqual(["brand", "maxKm"]);
    expect(
      within(form).getByRole("button", { name: "Buscar entre 18 unidades" }),
    ).toBeTruthy();
    expect(
      within(form)
        .getByRole("option", { name: "Toyota" })
        .getAttribute("value"),
    ).toBe("brand-toyota");
  });

  it("labels every search field, never a placeholder alone", async () => {
    const main = await renderPage();
    const form = within(main).getByRole("search");
    for (const field of [
      ...within(form).getAllByRole("searchbox"),
      ...within(form).getAllByRole("combobox"),
    ]) {
      const id = field.getAttribute("id");
      expect(id).toBeTruthy();
      expect(
        form.querySelector(`label[for="${id}"]`)?.textContent?.trim(),
      ).not.toBe("");
    }
  });

  it("counts the categories from the stock instead of promising a number", async () => {
    const main = await renderPage();
    const categories = within(main).getByRole("list", { name: "" });
    const cards = within(categories).getAllByRole("listitem");
    expect(cards).toHaveLength(3);
    expect(cards[0].textContent).toContain("3 unidades");
    expect(cards[1].textContent).toContain("15 unidades");
    expect(within(cards[0]).getByRole("link").getAttribute("href")).toBe(
      "/catalogo?maxKm=0",
    );
    expect(within(cards[1]).getByRole("link").getAttribute("href")).toBe(
      "/catalogo",
    );
    expect(within(cards[2]).getByRole("link").getAttribute("href")).toBe(
      "#permuta",
    );
  });

  it("shows the review aggregate and the first quote as the social proof", async () => {
    const main = await renderPage();
    const band = within(main).getByRole("region", {
      name: "Lo que dicen quienes compraron",
    });
    expect(band.textContent).toContain("4,8");
    expect(band.textContent).toContain("6 reseñas");
    expect(band.textContent).toContain(CURATED_REVIEWS[0].authorName);
    const quote = within(band).getByText(
      new RegExp(CURATED_REVIEWS[0].text.slice(0, 40)),
    );
    expect(quote).toBeTruthy();
  });

  it("closes with the address, the phone, the hours and real routes", async () => {
    await renderPage();
    const colophon = screen.getByRole("contentinfo");
    expect(colophon.textContent).toContain(SITE.identity.address.display);
    expect(colophon.textContent).toContain(SITE.identity.contact.phoneDisplay);
    for (const line of SITE.identity.hoursDisplay) {
      expect(colophon.textContent).toContain(line);
    }
    expect(
      within(colophon)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual([
      SITE.whatsapp.telHref,
      SITE.whatsapp.href,
      "/",
      "/catalogo",
      "/catalogo?maxKm=0",
      "#permuta",
      "#preguntas",
    ]);
  });

  it("declares the dealer with the site's own facts and no FAQ until the questions exist", async () => {
    await renderPage();
    const structured = document.querySelectorAll(
      'script[type="application/ld+json"]',
    );
    expect(structured).toHaveLength(1);
    const jsonLd = JSON.parse(structured[0].textContent ?? "{}");
    expect(jsonLd["@type"]).toBe("AutoDealer");
    expect(jsonLd.name).toBe(SITE.identity.name);
    expect(jsonLd.telephone).toBe(SITE.identity.contact.phoneRaw);
    expect(jsonLd.address.streetAddress).toBe(SITE.identity.address.street);
    expect(JSON.stringify(jsonLd)).not.toContain("FAQPage");
  });
});
