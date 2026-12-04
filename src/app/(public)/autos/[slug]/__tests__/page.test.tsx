// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * One car of the catalogue, at `/autos/{slug}` (S1/S5/S7): an unknown slug is a 404,
 * and the page renders the site's own data, never the build-time demo pack.
 */

const state = vi.hoisted(() => ({
  getSiteDefinition: vi.fn(),
  getPublicCarBySlug: vi.fn(),
  getSession: vi.fn(async () => null),
  linkTreeFindFirst: vi.fn(async () => null),
  visitCreate: vi.fn(async () => ({})),
}));

vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    // eslint-disable-next-line @next/next/no-img-element -- the mock stands in for next/image in jsdom
    <img src={typeof src === "string" ? src : ""} alt={alt} />
  ),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/autos/peugeot-208",
  notFound: () => {
    throw new Error("notFound");
  },
}));
vi.mock("@/lib/site/current", () => ({
  getSiteDefinition: state.getSiteDefinition,
}));
vi.mock("@/lib/queries", () => ({
  getPublicCarBySlug: state.getPublicCarBySlug,
  getPublicCarSlugs: vi.fn(async () => []),
}));
vi.mock("@/lib/auth", () => ({ getSession: state.getSession }));
vi.mock("@/lib/db", () => ({
  prisma: {
    linkTreeLink: { findFirst: state.linkTreeFindFirst },
    visit: { create: state.visitCreate },
  },
}));

// The gallery and the inquiry form are their own subjects: this file is about what
// the page resolves and hands down.
vi.mock("@/components/cars", () => ({
  CarDetailGallery: () => <div data-testid="gallery" />,
  CarDetailSpecs: () => <div data-testid="specs" />,
}));
vi.mock("@/components/leads", () => ({
  LeadForm: () => <div data-testid="lead-form" />,
}));
vi.mock("@/components/ui/meta-pixel-view-content", () => ({
  MetaPixelViewContent: () => null,
}));

import CarDetailPage from "../page";
import { toSiteDefinition } from "@/lib/site/site-definition";
import { demo } from "@/site/demo";
import type { Site } from "@generated/prisma/client";

const site = toSiteDefinition({
  id: "site-1",
  name: "Autos del Sur",
  description: "Autos usados seleccionados.",
  phone: "+5491123456789",
  whatsappPhone: null,
  email: null,
  addressStreet: "San Martín 100",
  addressCity: "Santa Fe",
  geoLat: null,
  geoLng: null,
  mapsUrl: null,
  instagramUrl: null,
  reviewUrl: null,
  hours: null,
  brand: null,
  brandForeground: null,
  logoPath: null,
  heroPath: null,
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
} as unknown as Site);

const car = {
  id: "car-1",
  title: "Peugeot 208 Allure 2021",
  slug: "peugeot-208",
  version: "Allure 1.6",
  color: "Gris",
  year: 2021,
  kilometers: 42000,
  type: "HATCHBACK",
  fuelType: "GASOLINE",
  transmission: "AUTOMATIC",
  price: 18500000,
  currency: "ARS",
  description: "Único dueño, service oficial al día.",
  images: [] as string[],
  status: "AVAILABLE",
  deletedAt: null,
  seller: null,
  brand: { name: "Peugeot" },
  model: { name: "208" },
};

async function renderPage(slug = "peugeot-208") {
  return render(await CarDetailPage({ params: Promise.resolve({ slug }) }));
}

function structuredData(): Record<string, unknown> {
  const script = document.querySelector('script[type="application/ld+json"]');
  return JSON.parse(script?.textContent ?? "{}") as Record<string, unknown>;
}

beforeEach(() => {
  vi.clearAllMocks();
  state.getSiteDefinition.mockResolvedValue(site);
  state.getPublicCarBySlug.mockResolvedValue(car);
});

describe("the car page at /autos/{slug}", () => {
  it("answers an unknown slug with a 404, before rendering anything", async () => {
    state.getPublicCarBySlug.mockResolvedValue(null);

    await expect(renderPage("no-existe")).rejects.toThrow("notFound");
  });

  it("answers a soft-deleted car with a 404 too", async () => {
    state.getPublicCarBySlug.mockResolvedValue({
      ...car,
      deletedAt: new Date("2026-02-01T00:00:00.000Z"),
    });

    await expect(renderPage()).rejects.toThrow("notFound");
  });

  it("resolves the car by its slug alone, with no second segment", async () => {
    await renderPage();

    expect(state.getPublicCarBySlug).toHaveBeenCalledWith("peugeot-208");
  });

  it("publishes the car and the site's own identity in its structured data", async () => {
    await renderPage();

    const jsonLd = structuredData();
    const serialized = JSON.stringify(jsonLd);

    expect(serialized).toContain("Peugeot 208 Allure 2021");
    expect(serialized).toContain("Autos del Sur");
    // The address is the site's own route, with no slug prefix.
    expect(serialized).toContain(`${site.url}/autos/peugeot-208`);
    expect(serialized).not.toContain(demo.identity.name);
  });

  it("leaves its controls the corners the design system gives them", async () => {
    const { container } = await renderPage();

    const shell = container.querySelector(".container");

    // The page used to square off every descendant; the catalogue pass is what
    // each control now follows instead.
    expect(shell?.className ?? "").not.toContain("rounded-none");
  });

  it("sends the WhatsApp inquiry through a design-system button", async () => {
    await renderPage();

    const whatsapp = screen.getByRole("button", {
      name: /Consultar por WhatsApp/,
    });

    // The shared `Button` draws the anchor and keeps `role="button"` on it: the
    // href is the assertion that matters.
    expect(whatsapp.getAttribute("data-slot")).toBe("button");
    expect(whatsapp.getAttribute("href")).toContain("https://wa.me/");
  });

  it("wears the same masthead the home wears", async () => {
    await renderPage();

    const masthead = within(screen.getByRole("banner"));

    // One masthead for the whole public surface: the landing's, here too. The nav
    // is the landing's own list, in its own order.
    const nav = masthead.getByRole("navigation", { name: "Principal" });
    expect(
      within(nav)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual(["/", "#ingresos", "/catalogo"]);

    // The wordmark names this site, and the field searches its catalogue.
    expect(
      masthead
        .getByRole("link", { name: "Autos del Sur" })
        .getAttribute("href"),
    ).toBe("/");
    expect(masthead.getByRole("search").getAttribute("action")).toBe(
      "/catalogo",
    );

    // And the page under it is still the car's own.
    expect(screen.getByTestId("gallery")).toBeTruthy();
    expect(screen.getByTestId("lead-form")).toBeTruthy();
    expect(screen.queryByText(demo.identity.name)).toBeNull();
  });
});

describe("the car page's public footer", () => {
  it("closes the page with the one public footer", async () => {
    await renderPage();

    const footer = screen.getByRole("contentinfo");

    expect(footer.tagName).toBe("FOOTER");
    expect(
      within(footer).getByRole("navigation", { name: "Sitio" }),
    ).toBeTruthy();
    expect(
      within(footer)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toContain("/catalogo?maxKm=0");
  });

  it("leaves no anchor behind that has no owner", async () => {
    await renderPage();

    const hrefs = within(screen.getByRole("contentinfo"))
      .getAllByRole("link")
      .map((link) => link.getAttribute("href") ?? "");

    expect(hrefs.filter((href) => /#(porque|pago)/.test(href))).toEqual([]);
  });
});
