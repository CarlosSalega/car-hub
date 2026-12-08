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
import { FAQS } from "@/lib/faqs/curated";
import userEvent from "@testing-library/user-event";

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

const LATEST_CARS = [
  {
    id: "car-hilux",
    slug: "hilux-2022",
    title: "Toyota Hilux",
    version: "SRV 2.8",
    year: 2022,
    kilometers: 45000,
    fuelType: "DIESEL",
    price: 39500000,
    currency: "ARS",
    images: [],
    status: "AVAILABLE",
  },
  {
    id: "car-gol",
    slug: "gol-2020",
    title: "Volkswagen Gol",
    version: null,
    year: 2020,
    kilometers: 80000,
    fuelType: "GASOLINE",
    price: 12000000,
    currency: "ARS",
    images: [],
    status: "AVAILABLE",
  },
  {
    id: "car-cronos",
    slug: "cronos-0km",
    title: "Fiat Cronos",
    version: "Drive 1.3",
    year: 2025,
    kilometers: 0,
    fuelType: "GASOLINE",
    price: 23000000,
    currency: "ARS",
    images: [],
    status: "AVAILABLE",
  },
];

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
    state.getPublicLatestCars.mockResolvedValue(LATEST_CARS);
    mockCounts(18, 3);
  });

  it("opens with the panel header, its nav and the pill action", async () => {
    await renderPage();
    const header = screen.getByRole("banner");
    expect(
      within(header)
        .getByRole("link", { name: "Car Hub" })
        .getAttribute("href"),
    ).toBe("/");
    expect(header.textContent).toContain("DT");
    expect(header.textContent).toMatch(/automotores/i);
    const nav = within(header).getByRole("navigation", {
      name: "Secciones",
    });
    expect(
      within(nav)
        .getAllByRole("link")
        .map((link) => [link.textContent, link.getAttribute("href")]),
    ).toEqual([
      ["Stock", "#stock"],
      ["0 km", "/catalogo?maxKm=0"],
      ["Permuta", "#permuta"],
      ["Preguntas", "#preguntas"],
    ]);
    expect(
      within(header)
        .getByRole("link", { name: SITE.identity.contact.phoneDisplay })
        .getAttribute("href"),
    ).toBe(SITE.whatsapp.telHref);
    expect(
      within(header)
        .getByRole("link", { name: "Ver el stock" })
        .getAttribute("href"),
    ).toBe("#stock");
    expect(header.textContent).not.toContain(SITE.identity.contact.email);
    expect(header.querySelector('a[href^="mailto:"]')).toBeNull();
    for (const brand of BRANDS) {
      expect(header.textContent).not.toContain(brand.name);
    }
  });

  it("wraps the header and the hero in the rounded panel", async () => {
    const main = await renderPage();
    const panel = main.querySelector(".dt-panel");
    expect(panel).toBeTruthy();
    const root = panel as HTMLElement;
    expect(within(root).getByRole("banner")).toBeTruthy();
    expect(
      within(root).getByRole("heading", { level: 1 }).textContent,
    ).toContain("llevate tu auto hoy");
    expect(within(root).getByRole("region", { name: "El vano" })).toBeTruthy();
    expect(
      within(root).getByRole("region", { name: "Las marcas del stock" }),
    ).toBeTruthy();
    const nav = within(within(root).getByRole("banner")).getByRole(
      "navigation",
      { name: "Secciones" },
    );
    expect(
      within(nav)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual(["#stock", "/catalogo?maxKm=0", "#permuta", "#preguntas"]);
  });

  it("lists the stock brands in the strip under the hero, never as logos", async () => {
    const main = await renderPage();
    const strip = within(main).getByRole("region", {
      name: "Las marcas del stock",
    });
    for (const brand of BRANDS) {
      expect(strip.textContent).toContain(brand.name);
    }
    expect(strip.querySelector("img")).toBeNull();
  });

  it("renders no strip when the stock carries no brand", async () => {
    state.getStockBrands.mockResolvedValue([]);
    const main = await renderPage();
    expect(
      within(main).queryByRole("region", {
        name: "Las marcas del stock",
      }),
    ).toBeNull();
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
    const footer = screen.getByRole("contentinfo");
    expect(footer.querySelector('a[href^="mailto:"]')).toBeNull();
    expect(
      within(footer).queryByRole("link", { name: "Instagram" }),
    ).toBeNull();
    expect(within(footer).queryByRole("link", { name: "TikTok" })).toBeNull();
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
      `mailto:${SITE.identity.contact.email}`,
      SITE.identity.social.instagram,
      SITE.identity.social.facebook,
      "/",
      "/catalogo",
      "/catalogo?maxKm=0",
      "#stock",
      "#permuta",
      "#preguntas",
    ]);
  });

  it("lists one card per row with its link, its version and its price", async () => {
    const main = await renderPage();
    const stock = within(main).getByRole("region", { name: "El stock" });
    const cards = within(stock).getAllByRole("listitem");
    expect(cards).toHaveLength(LATEST_CARS.length);
    for (const car of LATEST_CARS) {
      const card = cards.find((item) => item.textContent?.includes(car.title));
      expect(card).toBeTruthy();
      const link = within(card as HTMLElement).getByRole("link");
      expect(link.getAttribute("href")).toBe(`/autos/${car.slug}`);
      expect(link.textContent).toContain("$");
    }
    expect(cards[0].textContent).toContain("SRV 2.8");
    expect(cards[0].textContent).toContain("2022");
    expect(cards[0].textContent).toContain("Diesel");
    const flat = stock.textContent?.replace(/\u00a0/g, " ");
    expect(flat).toContain("$ 39.500.000");
    expect(flat).toContain("$ 23.000.000");
  });

  it("filters the stock between the two doors and all of it", async () => {
    const user = userEvent.setup();
    const main = await renderPage();
    const stock = within(main).getByRole("region", { name: "El stock" });
    await user.click(within(stock).getByRole("button", { name: "0 KM (1)" }));
    expect(stock.textContent).toContain("Fiat Cronos");
    expect(stock.textContent).not.toContain("Volkswagen Gol");
    await user.click(
      within(stock).getByRole("button", {
        name: "USADOS SELECCIONADOS (2)",
      }),
    );
    expect(stock.textContent).toContain("Volkswagen Gol");
    expect(stock.textContent).not.toContain("Fiat Cronos");
    await user.click(within(stock).getByRole("button", { name: /Todo \(3\)/ }));
    expect(stock.textContent).toContain("Volkswagen Gol");
    expect(stock.textContent).toContain("Fiat Cronos");
  });

  it("reads what is left after the trade-in value", async () => {
    const user = userEvent.setup();
    const main = await renderPage();
    const trade = within(main).getByRole("region", {
      name: "Tu usado como parte de pago",
    });
    const unit = within(trade).getByRole("combobox", {
      name: "La unidad que te interesa",
    });
    const value = within(trade).getByLabelText("Cuánto vale tu usado");
    await user.selectOptions(unit, "hilux-2022");
    await user.clear(value);
    await user.type(value, "30000000");
    expect(trade.textContent?.replace(/\u00a0/g, " ")).toContain(
      "Te quedan $ 9.500.000",
    );
    await user.clear(value);
    await user.type(value, "100000000");
    expect(trade.textContent).toContain("Cubrís el precio final");
  });

  it("asks for the enquiry with visible labels and a required consent", async () => {
    const main = await renderPage();
    const enquiry = within(main).getByRole("region", {
      name: "¿No encontrás el tuyo?",
    });
    for (const field of [
      within(enquiry).getByRole("textbox", { name: "Tu nombre" }),
      within(enquiry).getByRole("textbox", { name: "Tu teléfono" }),
      within(enquiry).getByRole("textbox", { name: "Qué estás buscando" }),
    ]) {
      const id = field.getAttribute("id");
      expect(id).toBeTruthy();
      expect(
        enquiry.querySelector(`label[for="${id}"]`)?.textContent?.trim(),
      ).not.toBe("");
    }
    const consent = within(enquiry).getByRole("checkbox", {
      name: "Acepto que Car Hub me contacte por esta consulta.",
    });
    expect(consent.getAttribute("required")).not.toBe(null);
    const submit = within(enquiry).getByRole("button", {
      name: "Enviar la consulta",
    }) as HTMLButtonElement;
    expect(submit.disabled).toBe(false);
  });

  it("declares the dealer with the site's own facts and the questions it shows", async () => {
    await renderPage();
    const structured = document.querySelectorAll(
      'script[type="application/ld+json"]',
    );
    expect(structured).toHaveLength(2);
    const jsonLd = JSON.parse(structured[0].textContent ?? "{}");
    expect(jsonLd["@type"]).toBe("AutoDealer");
    expect(jsonLd.name).toBe(SITE.identity.name);
    expect(jsonLd.telephone).toBe(SITE.identity.contact.phoneRaw);
    expect(jsonLd.address.streetAddress).toBe(SITE.identity.address.street);
    expect(JSON.stringify(jsonLd)).not.toContain("FAQPage");
    const faqLd = JSON.parse(structured[1].textContent ?? "{}");
    expect(faqLd["@type"]).toBe("FAQPage");
    expect(
      faqLd.mainEntity.map((entry: { name: string }) => entry.name),
    ).toEqual(FAQS.map((faq) => faq.question));
  });

  it("orders the promised sections after the enquiry", async () => {
    const main = await renderPage();
    const headings = within(main)
      .getAllByRole("heading", { level: 2 })
      .map((heading) => heading.textContent);
    expect(headings).toEqual([
      "El stock",
      "Tu usado como parte de pago",
      "¿No encontrás el tuyo?",
      "Cómo trabajamos",
      "Las reseñas: 4,8 de 5 en 6 reseñas",
      "La sede",
      "Preguntas frecuentes",
    ]);
  });

  it("shows every reviewer with the hero sample opening the six rows", async () => {
    const main = await renderPage();
    const reviews = within(main).getByRole("region", { name: /reseñas/ });
    const rows = within(reviews).getAllByRole("listitem");
    expect(rows).toHaveLength(CURATED_REVIEWS.length);
    for (const review of CURATED_REVIEWS) {
      expect(reviews.textContent).toContain(review.authorName);
      expect(reviews.textContent).toContain(review.text);
    }
    const sample = CURATED_REVIEWS[0].text;
    const occurrences = (main.textContent?.split(sample).length ?? 1) - 1;
    expect(occurrences).toBe(2);
  });

  it("loads the map only when asked, from the encoded address", async () => {
    const user = userEvent.setup();
    const main = await renderPage();
    const visit = within(main).getByRole("region", { name: "La sede" });
    expect(visit.textContent).toContain(SITE.identity.address.display);
    for (const line of SITE.identity.hoursDisplay) {
      expect(visit.textContent).toContain(line);
    }
    expect(
      within(visit)
        .getByRole("link", {
          name: SITE.identity.contact.phoneDisplay,
        })
        .getAttribute("href"),
    ).toBe(SITE.whatsapp.telHref);
    expect(
      within(visit)
        .getByRole("link", { name: "Cómo llegar" })
        .getAttribute("href"),
    ).toBe(SITE.identity.mapsUrl);
    expect(visit.querySelector("iframe")).toBeNull();
    await user.click(
      within(visit).getByRole("button", { name: "Ver el mapa" }),
    );
    const frames = visit.querySelectorAll("iframe");
    expect(frames).toHaveLength(1);
    const src = frames[0].getAttribute("src") ?? "";
    expect(src).toContain(encodeURIComponent(SITE.identity.address.display));
    expect(src).not.toContain("0,0");
    expect(document.activeElement).toBe(frames[0]);
  });

  it("answers the six questions with native details and matching structured data", async () => {
    const main = await renderPage();
    const faq = within(main).getByRole("region", {
      name: "Preguntas frecuentes",
    });
    const items = faq.querySelectorAll("details");
    expect(items).toHaveLength(FAQS.length);
    const shown = Array.from(faq.querySelectorAll("summary")).map(
      (summary) => summary.textContent,
    );
    expect(shown).toEqual(FAQS.map((entry) => entry.question));
    const structured = document.querySelectorAll(
      'script[type="application/ld+json"]',
    );
    expect(structured).toHaveLength(2);
    const faqLd = JSON.parse(structured[1].textContent ?? "{}");
    expect(
      faqLd.mainEntity.map((entry: { name: string }) => entry.name),
    ).toEqual(shown);
  });

  it("signs the consent with the site name, never a hardcoded product", async () => {
    state.getSiteDefinition.mockResolvedValue({
      ...SITE,
      identity: { ...SITE.identity, name: "DT Automotores" },
    });
    const main = await renderPage();
    const enquiry = within(main).getByRole("region", {
      name: "¿No encontrás el tuyo?",
    });
    expect(
      within(enquiry).getByRole("checkbox", {
        name: "Acepto que DT Automotores me contacte por esta consulta.",
      }),
    ).toBeTruthy();
    expect(enquiry.textContent).not.toContain("Car Hub");
  });
});
