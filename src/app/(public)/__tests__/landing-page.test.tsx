// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  getPublicCarsCount: vi.fn(async (_filters: unknown): Promise<number> => 0),
  getPublicLatestCars: vi.fn(async (_take: number): Promise<unknown[]> => []),
  getSiteDefinition: vi.fn(),
  getPublishedReviewSummary: vi.fn(async (): Promise<unknown> => null),
  getStockBrands: vi.fn(async (): Promise<unknown[]> => []),
}));

vi.mock("@/lib/queries/cars", () => ({
  getPublicCarsCount: state.getPublicCarsCount,
  getPublicLatestCars: state.getPublicLatestCars,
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

import FachadaHomePage from "../(fachada)/page";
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
      email: "ventas@carhub.test",
    },
    hoursDisplay: ["Lunes a viernes de 9 a 19", "Sábados de 9 a 13"],
    mapsUrl: "https://maps.google.com/?q=car+hub",
    geo: { latitude: -34.64, longitude: -58.56 },
    social: {
      instagram: "https://instagram.com/carhub",
      facebook: "https://facebook.com/carhub",
    },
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
  { id: "brand-fiat", name: "Fiat" },
  { id: "brand-chevrolet", name: "Chevrolet" },
  { id: "brand-peugeot", name: "Peugeot" },
  { id: "brand-renault", name: "Renault" },
  { id: "brand-nissan", name: "Nissan" },
];

function mockCounts(total: number, zeroKm: number) {
  state.getPublicCarsCount.mockImplementation(async (filters: unknown) =>
    filters && typeof filters === "object" && "maxKm" in filters
      ? zeroKm
      : total,
  );
}

async function renderPage() {
  render(await FachadaHomePage());
  return screen.getByRole("main");
}

describe("fachada landing", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.getSiteDefinition.mockResolvedValue(SITE);
    state.getStockBrands.mockResolvedValue(BRANDS);
    state.getPublishedReviewSummary.mockResolvedValue(null);
    state.getPublicLatestCars.mockResolvedValue([]);
    mockCounts(18, 3);
  });

  it("opens with the sign, the phone and every contact the site exposes", async () => {
    await renderPage();
    const header = screen.getByRole("banner");
    expect(
      within(header)
        .getByRole("link", { name: "Car Hub" })
        .getAttribute("href"),
    ).toBe("/");
    expect(header.textContent).toContain("DT");
    expect(header.textContent).toMatch(/automotores/i);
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
    expect(
      within(header)
        .getByRole("link", { name: SITE.identity.contact.email })
        .getAttribute("href"),
    ).toBe(`mailto:${SITE.identity.contact.email}`);
    expect(
      within(header)
        .getByRole("link", { name: "Instagram" })
        .getAttribute("href"),
    ).toBe(SITE.identity.social.instagram);
    expect(
      within(header)
        .getByRole("link", { name: "Facebook" })
        .getAttribute("href"),
    ).toBe(SITE.identity.social.facebook);
    for (const brand of BRANDS) {
      expect(header.textContent).toContain(brand.name);
    }
  });

  it("renders only the contact that exists, never an invented handle", async () => {
    state.getSiteDefinition.mockResolvedValue({
      ...SITE,
      identity: {
        ...SITE.identity,
        contact: {
          phoneDisplay: SITE.identity.contact.phoneDisplay,
          phoneRaw: SITE.identity.contact.phoneRaw,
        },
        social: {},
      },
    });
    await renderPage();
    const header = screen.getByRole("banner");
    expect(
      within(header).queryByRole("link", {
        name: SITE.identity.contact.email,
      }),
    ).toBeNull();
    expect(header.querySelector('a[href^="mailto:"]')).toBeNull();
    expect(
      within(header).queryByRole("link", { name: "Instagram" }),
    ).toBeNull();
    expect(within(header).queryByRole("link", { name: "TikTok" })).toBeNull();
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

  it("opens the two doors with the real counts and their routes", async () => {
    const main = await renderPage();
    const doors = within(main).getByRole("navigation", {
      name: "Las dos puertas",
    });
    const links = within(doors).getAllByRole("link");
    expect(links).toHaveLength(2);
    expect(links[0].textContent).toContain("0 KM");
    expect(links[0].textContent).toContain("3");
    expect(links[0].getAttribute("href")).toBe("/catalogo?maxKm=0");
    expect(links[1].textContent).toMatch(/usados seleccionados/i);
    expect(links[1].textContent).toContain("15");
    expect(links[1].getAttribute("href")).toBe("/catalogo");
  });

  it("shows the bay with the showroom photo and the address plate", async () => {
    const main = await renderPage();
    const bay = within(main).getByRole("region", { name: "El vano" });
    const photo = within(bay).getByRole("img");
    expect(photo.getAttribute("src")).toBe("/hero.jpg");
    expect(photo.getAttribute("alt")).toContain("salón");
    expect(bay.textContent).toContain(SITE.identity.address.display);
  });

  it("prints the published count and the first quote as the gold datum", async () => {
    const main = await renderPage();
    const datum = within(main).getByRole("region", {
      name: "Lo que dicen quienes compraron",
    });
    expect(datum.textContent).toContain("18");
    expect(datum.textContent).toContain("4,8");
    expect(datum.textContent).toContain("6 reseñas");
    expect(datum.textContent).toContain(CURATED_REVIEWS[0].authorName);
    const quote = within(datum).getByText(
      new RegExp(CURATED_REVIEWS[0].text.slice(0, 40)),
    );
    expect(quote).toBeTruthy();
  });

  it("closes with the address, the phone, the hours and real routes", async () => {
    await renderPage();
    const colophon = screen.getByRole("contentinfo");
    expect(colophon.textContent).toContain(SITE.identity.name);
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
      "#stock",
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
