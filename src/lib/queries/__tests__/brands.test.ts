import { beforeEach, describe, expect, it, vi } from "vitest";

const { brandMocks, cacheKeys, cacheOptions } = vi.hoisted(() => ({
  brandMocks: {
    findMany: vi.fn(),
  },
  cacheKeys: [] as string[][],
  cacheOptions: [] as unknown[],
}));

vi.mock("next/cache", () => ({
  unstable_cache: (
    callback: (...args: unknown[]) => unknown,
    key: string[],
    options?: unknown,
  ) => {
    cacheKeys.push(key);
    cacheOptions.push(options);
    return callback;
  },
}));

vi.mock("@/lib/db", () => ({
  prisma: { brand: brandMocks },
}));

import { getBrandsWithModels, getStockBrands } from "@/lib/queries/brands";
import { buildWhere } from "@/lib/queries/cars";

/**
 * The catalog's facet list (`/catalogo`).
 *
 * There is one catalogue and `Brand.name` is unique on its own now, so the read
 * takes no scope and applies no `where`: the filter bar shows every brand the
 * site sells, which is exactly what the site publishes.
 *
 * What is still worth pinning is the order — alphabetical, models included — and
 * that the cache key does not depend on a site input that no longer exists.
 */
function lastCacheKey(): string[] {
  const key = cacheKeys.at(-1);
  if (!key) throw new Error("unstable_cache was not called");
  return key;
}

describe("getBrandsWithModels", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    cacheKeys.length = 0;
    brandMocks.findMany.mockResolvedValue([]);
  });

  it("reads the catalogue's brands with no scope filter", async () => {
    await getBrandsWithModels();

    expect(brandMocks.findMany).toHaveBeenCalledWith({
      orderBy: { name: "asc" },
      include: { models: { orderBy: { name: "asc" } } },
    });

    const args = brandMocks.findMany.mock.calls[0][0] as Record<
      string,
      unknown
    >;
    expect(args).not.toHaveProperty("where");
  });

  it("keeps the alphabetical order of brands and their models", async () => {
    await getBrandsWithModels();

    expect(brandMocks.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: { name: "asc" },
        include: { models: { orderBy: { name: "asc" } } },
      }),
    );
  });

  it("keys the cache once for the one site, not per slug", async () => {
    await getBrandsWithModels();
    const first = lastCacheKey();

    await getBrandsWithModels();

    expect(first).toContain("brands-with-models");
    expect(lastCacheKey()).toEqual(first);
  });
});

describe("getStockBrands", () => {
  const rows = [
    { id: "brand-ford", name: "Ford" },
    { id: "brand-volkswagen", name: "Volkswagen" },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    cacheKeys.length = 0;
    cacheOptions.length = 0;
    brandMocks.findMany.mockResolvedValue(rows);
  });

  it("keeps the brands whose cars the catalogue can show, in name order", async () => {
    await getStockBrands();

    expect(brandMocks.findMany).toHaveBeenCalledWith({
      where: { cars: { some: buildWhere({}) } },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    });
  });

  it("mirrors the catalogue's visibility rule, so no brand links to an empty listing", async () => {
    await getStockBrands();

    expect(brandMocks.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          cars: {
            some: {
              status: { in: ["AVAILABLE", "BY_APPOINTMENT"] },
              deletedAt: null,
            },
          },
        },
      }),
    );
  });

  it("returns the band's items and nothing else", async () => {
    await expect(getStockBrands()).resolves.toEqual(rows);
  });

  it("hangs its cache off the cars tag, because stock decides the list", async () => {
    await getStockBrands();

    expect(lastCacheKey()).toEqual(["cars", "stock-brands"]);
    expect(cacheOptions.at(-1)).toEqual({
      tags: ["cars"],
      revalidate: 300,
    });
  });

  it("resolves to an empty band when the read fails", async () => {
    brandMocks.findMany.mockRejectedValue(new Error("El salón no responde"));

    await expect(getStockBrands()).resolves.toEqual([]);
  });
});
