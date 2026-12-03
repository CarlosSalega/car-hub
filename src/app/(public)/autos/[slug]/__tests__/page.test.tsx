// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * One car of the catalogue, at `/autos/{slug}` (S1/S5/S7).
 *
 * Two things this page owes a visitor, both of which used to be phrased as
 * tenancy rules:
 *
 * 1. **An unknown slug is a 404**, not a fallback. There is no tenant to resolve
 *    first any more — the slug is the whole address — so a miss stops the page
 *    before it renders anything.
 * 2. **The page renders the site's own data**: the car the slug names and the
 *    `Site` row's identity, never the build-time demo pack.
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

// The gallery and the inquiry form are their own subjects: this file is about
// what the page resolves and hands down, not about how a photo carousel renders.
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

  it("renders the site's header next to the car it names", async () => {
    await renderPage();

    // The header is the site's, read from the row: the same page cannot show one
    // business's menu over another business's car.
    expect(screen.getByAltText("Autos del Sur")).toBeTruthy();
    expect(screen.getByTestId("gallery")).toBeTruthy();
    expect(screen.getByTestId("lead-form")).toBeTruthy();
    expect(screen.queryByText(demo.identity.name)).toBeNull();
  });
});
