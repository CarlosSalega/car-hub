// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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

import MarketHomePage from "../(market)/page";
import { FAQS } from "@/lib/faqs/curated";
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
  { id: "brand-fiat", name: "Fiat" },
  { id: "brand-chevrolet", name: "Chevrolet" },
  { id: "brand-peugeot", name: "Peugeot" },
  { id: "brand-renault", name: "Renault" },
  { id: "brand-nissan", name: "Nissan" },
];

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
    state.getPublicLatestCars.mockResolvedValue(LATEST_CARS);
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
    expect(structured).toHaveLength(2);
    const jsonLd = JSON.parse(structured[0].textContent ?? "{}");
    expect(jsonLd["@type"]).toBe("AutoDealer");
    expect(jsonLd.name).toBe(SITE.identity.name);
    expect(jsonLd.telephone).toBe(SITE.identity.contact.phoneRaw);
    expect(jsonLd.address.streetAddress).toBe(SITE.identity.address.street);
    expect(JSON.stringify(jsonLd)).not.toContain("FAQPage");
  });

  it("lists one card per row with its link and its price", async () => {
    const main = await renderPage();
    const stock = within(main).getByRole("region", {
      name: "El stock publicado",
    });
    const cards = within(stock).getAllByRole("listitem");
    expect(cards).toHaveLength(LATEST_CARS.length);
    for (const car of LATEST_CARS) {
      const card = cards.find((item) => item.textContent?.includes(car.title));
      expect(card).toBeTruthy();
      const link = within(card as HTMLElement).getByRole("link");
      expect(link.getAttribute("href")).toBe(`/autos/${car.slug}`);
      expect(link.textContent).toContain("$");
    }
    const flat = stock.textContent?.replace(/\u00a0/g, " ");
    expect(flat).toContain("$ 39.500.000");
    expect(flat).toContain("$ 23.000.000");
  });

  it("filters the stock between 0 km and all of it", async () => {
    const user = userEvent.setup();
    const main = await renderPage();
    const stock = within(main).getByRole("region", {
      name: "El stock publicado",
    });
    await user.click(within(stock).getByRole("button", { name: "0 km (1)" }));
    expect(stock.textContent).toContain("Fiat Cronos");
    expect(stock.textContent).not.toContain("Volkswagen Gol");
    await user.click(
      within(stock).getByRole("button", { name: /Todas \(3\)/ }),
    );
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

  it("orders every section heading the way the page promises", async () => {
    const main = await renderPage();
    expect(
      within(main)
        .getAllByRole("heading", { level: 2 })
        .map((heading) => heading.textContent),
    ).toEqual([
      "Por dónde empezar",
      "Lo que dicen quienes compraron",
      "El stock publicado",
      "Tu usado como parte de pago",
      "¿No encontrás el tuyo?",
      "Cómo trabajamos",
      "Las seis reseñas",
      "Las marcas del stock",
      "La sede",
      "Preguntas frecuentes",
    ]);
  });

  it("names how the dealership works in three steps, without new promises", async () => {
    const main = await renderPage();
    const how = within(main).getByRole("region", {
      name: "Cómo trabajamos",
    });
    expect(within(how).getAllByRole("listitem")).toHaveLength(3);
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
      expect(how.textContent).toContain(claim);
    }
  });

  it("prints the six curated reviews as rows, beside the trust strip sample", async () => {
    const main = await renderPage();
    const reviews = within(main).getByRole("region", {
      name: "Las seis reseñas",
    });
    expect(reviews.textContent).toContain("4,8");
    expect(reviews.textContent).toContain("6 reseñas");
    expect(within(reviews).getAllByRole("figure")).toHaveLength(6);
    for (const review of CURATED_REVIEWS) {
      expect(reviews.textContent).toContain(review.authorName);
      expect(reviews.textContent).toContain(review.text.slice(0, 48));
    }
    const snippet = CURATED_REVIEWS[0].text.slice(0, 48);
    const blocks = within(main).getAllByText(
      (_, element) =>
        element?.tagName === "BLOCKQUOTE" &&
        (element.textContent ?? "").includes(snippet),
    );
    expect(blocks).toHaveLength(2);
  });

  it("rules the eight stock brands in type, with nothing drawn", async () => {
    const main = await renderPage();
    const brands = within(main).getByRole("region", {
      name: "Las marcas del stock",
    });
    expect(BRANDS).toHaveLength(8);
    for (const brand of BRANDS) {
      expect(brands.textContent).toContain(brand.name);
    }
    expect(brands.querySelector("img, svg")).toBeNull();
  });

  it("prints the seat with its address, phone, hours and ways out", async () => {
    const main = await renderPage();
    const visit = within(main).getByRole("region", { name: "La sede" });
    expect(visit.textContent).toContain(SITE.identity.address.street);
    expect(visit.textContent).toContain(SITE.identity.address.locality);
    for (const line of SITE.identity.hoursDisplay) {
      expect(visit.textContent).toContain(line);
    }
    const phone = within(visit).getByRole("link", {
      name: SITE.identity.contact.phoneDisplay,
    });
    expect(phone.getAttribute("href")).toBe(SITE.whatsapp.telHref);
    expect(
      within(visit)
        .getByRole("link", { name: "WhatsApp" })
        .getAttribute("href"),
    ).toBe(SITE.whatsapp.href);
    expect(
      within(visit)
        .getByRole("link", { name: "Cómo llegar" })
        .getAttribute("href"),
    ).toBe(SITE.identity.mapsUrl);
  });

  it("requests no map before the visitor asks, then loads one embed from the address", async () => {
    const user = userEvent.setup();
    state.getSiteDefinition.mockResolvedValue({
      ...SITE,
      identity: {
        ...SITE.identity,
        geo: { latitude: 0, longitude: 0 },
      },
    });
    const main = await renderPage();
    const visit = within(main).getByRole("region", { name: "La sede" });
    expect(visit.querySelector("iframe")).toBeNull();
    await user.click(
      within(visit).getByRole("button", { name: "Ver el mapa" }),
    );
    const frames = visit.querySelectorAll("iframe");
    expect(frames).toHaveLength(1);
    const src = frames[0].getAttribute("src") ?? "";
    expect(src).toContain("https://maps.google.com/maps");
    expect(src).not.toContain("0,0");
    expect(src).toContain(encodeURIComponent(SITE.identity.address.display));
    expect(frames[0].getAttribute("title")).toMatch(/Ubicación de/);
    expect(document.activeElement).toBe(frames[0]);
    expect(
      within(visit).queryByRole("button", { name: "Ver el mapa" }),
    ).toBeNull();
  });

  it("answers the same six questions its structured data names", async () => {
    const main = await renderPage();
    const faq = within(main).getByRole("region", {
      name: "Preguntas frecuentes",
    });
    const summaries = faq.querySelectorAll("summary");
    expect(summaries).toHaveLength(FAQS.length);
    const scripts = document.querySelectorAll(
      'script[type="application/ld+json"]',
    );
    expect(scripts).toHaveLength(2);
    const payload = [...scripts]
      .map((element) => JSON.parse(element.textContent ?? "{}"))
      .find((entry) => entry["@type"] === "FAQPage");
    expect(payload).toBeTruthy();
    const entities = payload["mainEntity"] as Array<Record<string, unknown>>;
    expect(entities.map((entity) => entity["name"])).toEqual(
      FAQS.map((item) => item.question),
    );
    for (const [index, entity] of entities.entries()) {
      expect(
        (entity["acceptedAnswer"] as Record<string, unknown>)["text"],
      ).toBe(FAQS[index].answer);
      expect(summaries[index].textContent).toContain(FAQS[index].question);
    }
  });

  it("opens each question natively", async () => {
    const user = userEvent.setup();
    const main = await renderPage();
    const faq = within(main).getByRole("region", {
      name: "Preguntas frecuentes",
    });
    const summaries = faq.querySelectorAll("summary");
    expect(summaries).toHaveLength(6);
    const first = summaries[0].closest("details") as HTMLDetailsElement;
    expect(first.open).toBe(false);
    await user.click(summaries[0]);
    expect(first.open).toBe(true);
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
});
