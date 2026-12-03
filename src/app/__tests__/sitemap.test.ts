// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  getPublicCarSlugs: vi.fn(async () => [] as unknown[]),
}));

vi.mock("@/lib/queries/cars", () => ({
  getPublicCarSlugs: state.getPublicCarSlugs,
}));
vi.mock("@/site/deployment", () => ({
  resolveSiteUrl: () => "https://example.com",
}));

import sitemap from "../sitemap";

/**
 * The sitemap is where S1/S5's URL contract becomes public.
 *
 * Three families and nothing else: the home at `/`, the catalogue at
 * `/catalogo`, and one page per published car at `/autos/{slug}`. No product
 * landing, no per-dealership pair of URLs and no slug prefix — a deployment
 * serves one site and every URL below belongs to it.
 *
 * The car half is asserted because it is the one that can silently rot: each URL
 * has to be built from the car's own slug, with no second segment in front of it.
 */
describe("the sitemap", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.getPublicCarSlugs.mockResolvedValue([]);
  });

  it("lists exactly the home and the catalogue when nothing is published", async () => {
    const entries = await sitemap();

    expect(entries.map((entry) => entry.url)).toEqual([
      "https://example.com/",
      "https://example.com/catalogo",
    ]);
  });

  it("lists every published car under /autos, with no slug prefix", async () => {
    state.getPublicCarSlugs.mockResolvedValue([
      {
        slug: "peugeot-208",
        updatedAt: new Date("2026-05-01T00:00:00.000Z"),
      },
      {
        slug: "volkswagen-taos",
        updatedAt: new Date("2026-06-01T00:00:00.000Z"),
      },
    ]);

    const entries = await sitemap();
    const carEntries = entries.filter((entry) => entry.url.includes("/autos/"));

    // The three families S1 defines, and only those: `/`, `/catalogo`,
    // `/autos/{slug}`. A `/{slug}/autos/...` would be a tenant segment coming
    // back through the sitemap.
    expect(entries.map((entry) => entry.url)).toEqual([
      "https://example.com/",
      "https://example.com/catalogo",
      "https://example.com/autos/peugeot-208",
      "https://example.com/autos/volkswagen-taos",
    ]);
    expect(carEntries.map((entry) => entry.lastModified)).toEqual([
      new Date("2026-05-01T00:00:00.000Z"),
      new Date("2026-06-01T00:00:00.000Z"),
    ]);
  });

  it("gives each car its own lastModified instead of one build timestamp", async () => {
    state.getPublicCarSlugs.mockResolvedValue([
      {
        slug: "peugeot-208",
        updatedAt: new Date("2026-05-01T00:00:00.000Z"),
      },
    ]);

    const entries = await sitemap();
    const home = entries.find((entry) => entry.url === "https://example.com/");
    const car = entries.find((entry) => entry.url.includes("/autos/"));

    expect(car?.lastModified).toEqual(new Date("2026-05-01T00:00:00.000Z"));
    expect(car?.lastModified).not.toEqual(home?.lastModified);
  });
});
