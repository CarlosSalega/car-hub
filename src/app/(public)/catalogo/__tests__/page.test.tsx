// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  getSiteDefinition: vi.fn(),
  getPublicCarsList: vi.fn(async (): Promise<unknown[]> => []),
  getPublicCarsCount: vi.fn(async () => 0),
  getBrandsWithModels: vi.fn(async (): Promise<unknown[]> => []),
  getSession: vi.fn(async () => null),
}));

vi.mock("@/lib/site/current", () => ({
  getSiteDefinition: state.getSiteDefinition,
}));
vi.mock("@/lib/queries/cars", () => ({
  getPublicCarsList: state.getPublicCarsList,
  getPublicCarsCount: state.getPublicCarsCount,
}));
vi.mock("@/lib/queries/brands", () => ({
  getBrandsWithModels: state.getBrandsWithModels,
}));
vi.mock("@/lib/auth", () => ({ getSession: state.getSession }));

import CatalogoPage from "../page";
import { toSiteDefinition } from "@/lib/site/site-definition";
import type { CarListFilters } from "@/lib/queries/cars";
import type { SiteDefinition } from "@/site/contract";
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

async function renderPage(query: Record<string, string> = {}) {
  return render(await CatalogoPage({ searchParams: Promise.resolve(query) }));
}

function filtersHandedToTheQueries(): CarListFilters {
  const call = state.getPublicCarsList.mock.calls.at(-1) as
    | [CarListFilters, number, number]
    | undefined;
  if (!call) throw new Error("getPublicCarsList was not called");
  return call[0];
}

beforeEach(() => {
  vi.clearAllMocks();
  state.getSiteDefinition.mockResolvedValue(site satisfies SiteDefinition);
  state.getPublicCarsList.mockResolvedValue([]);
  state.getPublicCarsCount.mockResolvedValue(0);
  state.getBrandsWithModels.mockResolvedValue([]);
});

describe("the catalogue page's maxKm parser", () => {
  it("reads maxKm=0 as a real bound instead of an empty value", async () => {
    await renderPage({ maxKm: "0" });

    expect(filtersHandedToTheQueries()).toEqual({ maxKm: 0 });
    expect(state.getPublicCarsCount).toHaveBeenCalledWith({ maxKm: 0 });
  });

  it("keeps the other ranges next to it", async () => {
    await renderPage({ maxKm: "0", minYear: "2020", type: "SUV" });

    expect(filtersHandedToTheQueries()).toEqual({
      type: "SUV",
      minYear: 2020,
      maxKm: 0,
    });
  });

  it("filters nothing when maxKm is absent", async () => {
    await renderPage();

    expect(filtersHandedToTheQueries()).toEqual({});
  });

  it("filters nothing when maxKm is empty", async () => {
    await renderPage({ maxKm: "" });

    expect(filtersHandedToTheQueries()).toEqual({});
  });

  it("ignores a maxKm that is not a finite number", async () => {
    await renderPage({ maxKm: "sin-limite" });

    expect(filtersHandedToTheQueries()).toEqual({});
  });

  it("hands the parsed maxKm to the filter bar as a current option", async () => {
    const { container } = await renderPage({ maxKm: "0", type: "SUV" });

    const chip = [...container.querySelectorAll("a")].find(
      (anchor) => anchor.textContent === "0 km",
    );

    expect(chip?.getAttribute("aria-pressed")).toBe("true");
    expect(chip?.getAttribute("href")).toBe("/catalogo?type=SUV");
  });
});

describe("the catalogue's public footer", () => {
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
