// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The catalog at `/catalogo` (S1/S5).
 *
 * Every read on this page used to describe one dealership: the cars, the count
 * that feeds the pagination and the brands in the filter bar, all scoped by the
 * slug of the URL. With one site and one catalogue there is nothing to scope,
 * so what is pinned here is that the reads happen once, carry the visitor's
 * filters, and are not handed a site argument they would ignore.
 */

const state = vi.hoisted(() => ({
  getPublicCarsList: vi.fn(async () => []),
  getPublicCarsCount: vi.fn(async () => 0),
  getBrandsWithModels: vi.fn(async () => []),
  getSession: vi.fn(async () => null),
  getSiteDefinition: vi.fn(),
}));

vi.mock("@/lib/queries/cars", () => ({
  getPublicCarsList: state.getPublicCarsList,
  getPublicCarsCount: state.getPublicCarsCount,
}));
vi.mock("@/lib/queries/brands", () => ({
  getBrandsWithModels: state.getBrandsWithModels,
}));
vi.mock("@/lib/auth", () => ({ getSession: state.getSession }));
vi.mock("@/lib/site/current", () => ({
  getSiteDefinition: state.getSiteDefinition,
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/catalogo",
  notFound: () => {
    throw new Error("notFound");
  },
}));

import CatalogoPage from "../catalogo/page";
import { toSiteDefinition } from "@/lib/site/site-definition";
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

async function renderCatalog(query: Record<string, string> = {}) {
  const ui = await CatalogoPage({ searchParams: Promise.resolve(query) });
  return render(ui);
}

describe("the catalog at /catalogo", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.getSiteDefinition.mockResolvedValue(site);
  });

  it("reads the one catalogue, with no slug and no page segment", async () => {
    await renderCatalog();

    expect(state.getPublicCarsList).toHaveBeenCalledWith(
      expect.any(Object),
      0,
      12,
    );
    expect(state.getPublicCarsCount).toHaveBeenCalledWith(expect.any(Object));
  });

  it("passes the visitor's filters down", async () => {
    await renderCatalog({ brand: "brand-1", type: "SUV" });

    expect(state.getPublicCarsList).toHaveBeenCalledWith(
      expect.objectContaining({ brandId: "brand-1", type: "SUV" }),
      0,
      12,
    );
    expect(state.getPublicCarsCount).toHaveBeenCalledWith(
      expect.objectContaining({ brandId: "brand-1", type: "SUV" }),
    );
  });

  it("fills the filter bar with the catalogue's own brands", async () => {
    await renderCatalog();

    expect(state.getBrandsWithModels).toHaveBeenCalledWith();
  });
});
