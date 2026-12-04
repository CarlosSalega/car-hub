import { beforeEach, describe, expect, it, vi } from "vitest";

const { carMocks, logMocks, visitMocks, cacheKeys } = vi.hoisted(() => ({
  carMocks: {
    findFirst: vi.fn(),
    findMany: vi.fn(),
    findUnique: vi.fn(),
    count: vi.fn(),
  },
  logMocks: {
    findMany: vi.fn(),
  },
  visitMocks: {
    count: vi.fn(),
  },
  /**
   * The key of every `unstable_cache` call, captured as it is built.
   *
   * The cache key is still asserted, for what it still distinguishes: a slug for
   * the detail read, the filters and the page for the list, the window size for
   * the column. The tenant that used to be part of every key is gone with the
   * second catalogue.
   */
  cacheKeys: [] as string[][],
}));

vi.mock("next/cache", () => ({
  unstable_cache: (
    callback: (...args: unknown[]) => unknown,
    key: string[],
  ) => {
    cacheKeys.push(key);
    return callback;
  },
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    car: carMocks,
    log: logMocks,
    visit: visitMocks,
  },
}));

import {
  buildWhere,
  getAdminCarForEdit,
  getAdminCarStats,
  getAdminCarsCount,
  getAdminCarsList,
  getPublicCarBySlug,
  getPublicCarSlugs,
  getPublicCarsCount,
  getPublicCarsList,
  getPublicLatestCars,
  getPublicStockFloor,
  getPublicStockUnits,
} from "@/lib/queries/cars";

const publicWhere = {
  status: { in: ["AVAILABLE", "BY_APPOINTMENT"] },
  deletedAt: null,
};

function lastCacheKey(): string[] {
  const key = cacheKeys.at(-1);
  if (!key) throw new Error("unstable_cache was not called");
  return key;
}

/**
 * A relation request as Prisma receives it: `true` means "every column",
 * `{ select: { ... } }` is an explicit field selection.
 */
type RelationRequest = true | { select: Record<string, boolean> };

/** A stored `User` row, password hash included, as it exists in the database. */
const storedUserRow: Record<string, unknown> = {
  id: "user-1",
  name: "Ada Lovelace",
  email: "ada@example.com",
  emailVerified: null,
  image: null,
  role: "ADMIN",
  isActive: true,
  hashedPassword: "$2b$10$fictionalhashfictionalhashfictionalhas",
  createdAt: new Date("2024-01-01T00:00:00.000Z"),
  updatedAt: new Date("2024-01-02T00:00:00.000Z"),
};

/**
 * Simulates Prisma's projection: the stored row filtered by the requested
 * `select`, where `true` yields every column. Asserting on the resulting
 * payload is the only way to catch a blanket `user: true`, because a
 * blanket request never mentions `hashedPassword` in the query arguments.
 */
function projectRelation(
  row: Record<string, unknown>,
  request: RelationRequest,
): Record<string, unknown> {
  if (request === true) return { ...row };

  return Object.fromEntries(
    Object.entries(row).filter(([field]) => request.select[field] === true),
  );
}

function lastCarFindManyArgs(): { include?: { user?: RelationRequest } } {
  const call = carMocks.findMany.mock.calls.at(-1)?.[0] as
    | { include?: { user?: RelationRequest } }
    | undefined;
  if (!call) {
    throw new Error("prisma.car.findMany was not called");
  }
  return call;
}

describe("buildWhere", () => {
  it("always includes the public visibility predicate", () => {
    expect(buildWhere({})).toEqual(publicWhere);
  });

  it("combines filters with the public visibility predicate", () => {
    expect(
      buildWhere({
        brandId: "brand-1",
        modelId: "model-1",
        type: "SEDAN",
        fuelType: "GASOLINE",
        transmission: "AUTOMATIC",
        minYear: 2020,
        maxYear: 2024,
        minPrice: 10_000,
        maxPrice: 20_000,
        search: "sport",
      }),
    ).toEqual({
      ...publicWhere,
      brandId: "brand-1",
      modelId: "model-1",
      type: "SEDAN",
      fuelType: "GASOLINE",
      transmission: "AUTOMATIC",
      year: { gte: 2020, lte: 2024 },
      price: { gte: 10_000, lte: 20_000 },
      OR: [
        { title: { contains: "sport", mode: "insensitive" } },
        { description: { contains: "sport", mode: "insensitive" } },
        { brand: { name: { contains: "sport", mode: "insensitive" } } },
        { model: { name: { contains: "sport", mode: "insensitive" } } },
      ],
    });
  });

  it("bounds the kilometres when a maximum is asked for", () => {
    expect(buildWhere({ maxKm: 0 })).toEqual({
      ...publicWhere,
      kilometers: { lte: 0 },
    });
  });

  it("leaves the kilometres unbounded when no maximum is asked for", () => {
    expect(buildWhere({ maxKm: undefined })).toEqual(publicWhere);
  });
});

describe("public car queries", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    cacheKeys.length = 0;
  });

  it("queries a public car by the slug that is its whole address", async () => {
    carMocks.findFirst.mockResolvedValue({ slug: "car-1" });

    await getPublicCarBySlug("car-1");

    // `Car.slug` is unique in the catalogue, so `/autos/{slug}` resolves in one
    // query and there is no tenant half to resolve with it.
    expect(carMocks.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { slug: "car-1", ...publicWhere },
      }),
    );
  });

  it("keys the car-detail cache by slug", async () => {
    carMocks.findFirst.mockResolvedValue({ slug: "car-1" });

    await getPublicCarBySlug("car-1");
    const first = lastCacheKey();

    await getPublicCarBySlug("car-2");

    expect(first).toContain("car-1");
    expect(lastCacheKey()).toContain("car-2");
    expect(lastCacheKey()).not.toEqual(first);
  });

  it("lists the catalogue with the visitor's filters and no site scope", async () => {
    carMocks.findMany.mockResolvedValue([]);

    await getPublicCarsList({ brandId: "brand-1" }, 0, 12);

    expect(carMocks.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { ...publicWhere, brandId: "brand-1" },
        skip: 0,
        take: 12,
      }),
    );
  });

  it("keys the car-list cache by filters, page and window", async () => {
    carMocks.findMany.mockResolvedValue([]);

    await getPublicCarsList({ brandId: "brand-1" }, 0, 12);
    const first = lastCacheKey();

    await getPublicCarsList({ brandId: "brand-2" }, 0, 12);

    expect(first).toContain("cars-list");
    expect(lastCacheKey()).not.toEqual(first);
  });

  it("counts the catalogue with the same filters", async () => {
    carMocks.count.mockResolvedValue(7);

    await getPublicCarsCount({ brandId: "brand-1" });

    expect(carMocks.count).toHaveBeenCalledWith({
      where: { ...publicWhere, brandId: "brand-1" },
    });
  });

  it("keys the car-count cache by filters", async () => {
    carMocks.count.mockResolvedValue(0);

    await getPublicCarsCount({ brandId: "brand-1" });
    const first = lastCacheKey();

    await getPublicCarsCount({ brandId: "brand-2" });

    expect(first).toContain("cars-count");
    expect(lastCacheKey()).not.toEqual(first);
  });

  it("queries the latest cars from the whole catalogue", async () => {
    carMocks.findMany.mockResolvedValue([]);

    await getPublicLatestCars(4);

    expect(carMocks.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: publicWhere,
        take: 4,
      }),
    );
  });

  it("keys the latest-cars cache by the window size", async () => {
    carMocks.findMany.mockResolvedValue([]);

    await getPublicLatestCars(4);
    const first = lastCacheKey();

    await getPublicLatestCars(9);

    expect(first).toContain("latest-cars");
    expect(lastCacheKey()).not.toEqual(first);
  });

  it("reads the stock's floor with the catalogue's visibility rule", async () => {
    carMocks.count.mockResolvedValue(7);
    carMocks.findFirst.mockResolvedValue({ price: 24000000, currency: "ARS" });

    await expect(getPublicStockFloor()).resolves.toEqual({
      count: 7,
      lowestPrice: 24000000,
      currency: "ARS",
    });

    expect(carMocks.count).toHaveBeenCalledWith({ where: publicWhere });
    expect(carMocks.findFirst).toHaveBeenCalledWith({
      where: publicWhere,
      orderBy: [{ price: "asc" }, { createdAt: "desc" }],
      select: { price: true, currency: true },
    });
  });

  it("returns no price when the stock is empty", async () => {
    carMocks.count.mockResolvedValue(0);
    carMocks.findFirst.mockResolvedValue(null);

    await expect(getPublicStockFloor()).resolves.toEqual({
      count: 0,
      lowestPrice: null,
      currency: null,
    });
  });

  it("keys the stock-floor cache by its own key", async () => {
    carMocks.count.mockResolvedValue(0);
    carMocks.findFirst.mockResolvedValue(null);

    await getPublicStockFloor();

    expect(lastCacheKey()).toContain("stock-floor");
  });

  it("reads every purchasable unit, cheapest first, with the fields the band prints", async () => {
    carMocks.findMany.mockResolvedValue([]);

    await getPublicStockUnits();

    expect(carMocks.findMany).toHaveBeenCalledWith({
      where: publicWhere,
      orderBy: [{ price: "asc" }, { createdAt: "desc" }],
      select: {
        id: true,
        slug: true,
        title: true,
        year: true,
        kilometers: true,
        price: true,
        currency: true,
      },
    });
  });

  it("hands back the rows the read found, in the read's own order", async () => {
    const rows = [
      {
        id: "car-focus",
        slug: "ford-focus-2018",
        title: "Ford Focus 2018",
        year: 2018,
        kilometers: 96000,
        price: 24000000,
        currency: "ARS",
      },
      {
        id: "car-ranger",
        slug: "ford-ranger-2021",
        title: "Ford Ranger 2021",
        year: 2021,
        kilometers: 78000,
        price: 38000000,
        currency: "ARS",
      },
    ];
    carMocks.findMany.mockResolvedValue(rows);

    await expect(getPublicStockUnits()).resolves.toEqual(rows);
  });

  it("returns an empty ladder when the stock is empty", async () => {
    carMocks.findMany.mockResolvedValue([]);

    await expect(getPublicStockUnits()).resolves.toEqual([]);
  });

  it("keys the stock-units cache by its own key", async () => {
    carMocks.findMany.mockResolvedValue([]);

    await getPublicStockUnits();

    expect(lastCacheKey()).toContain("stock-units");
  });

  it("queries every published car's slug, for the sitemap", async () => {
    carMocks.findMany.mockResolvedValue([]);

    await getPublicCarSlugs();

    expect(carMocks.findMany).toHaveBeenCalledWith({
      where: publicWhere,
      // `updatedAt` is each car's sitemap `lastModified`. A single shared
      // timestamp for every URL is what teaches a crawler to ignore the field.
      //
      // No `tenant` selection: the URL is `/autos/{slug}` (S1/S5), so the slug
      // alone builds it and there is no second segment to carry.
      select: {
        slug: true,
        updatedAt: true,
      },
    });
  });
});

describe("admin car queries", () => {
  /**
   * One catalogue, so the panel has one listing: no scope parameter and no
   * tenant filter. The filter that is still asserted is `deletedAt: null` — a
   * soft-deleted car must not reappear in the panel.
   */
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("queries the admin car list with pagination and relations", async () => {
    carMocks.findMany.mockResolvedValue([]);

    await getAdminCarsList(12, 12);

    expect(carMocks.findMany).toHaveBeenCalledWith({
      where: { deletedAt: null },
      include: {
        brand: true,
        model: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: 12,
      take: 12,
    });
  });

  it("applies no tenant filter anywhere in the admin listing", async () => {
    carMocks.findMany.mockResolvedValue([]);

    await getAdminCarsList(0, 12);

    const call = lastCarFindManyArgs() as Record<string, unknown>;
    expect(call).not.toHaveProperty("tenantId");

    const where = (call as { where: Record<string, unknown> }).where;
    expect(where).toEqual({ deletedAt: null });
  });

  it("does not request the full user record in the admin car list", async () => {
    carMocks.findMany.mockResolvedValue([]);

    await getAdminCarsList(0, 12);

    const request = lastCarFindManyArgs().include?.user;
    expect(request).toBeDefined();
    expect(request).not.toBe(true);
    expect(request).toHaveProperty("select");

    const selected = (request as { select: object }).select;
    expect(Object.keys(selected)).not.toHaveLength(0);
  });

  it("projects no hashedPassword into the admin car list payload", async () => {
    carMocks.findMany.mockResolvedValue([]);

    await getAdminCarsList(0, 12);

    const request = lastCarFindManyArgs().include?.user as RelationRequest;
    const payload = projectRelation(storedUserRow, request);

    expect(payload).toEqual({
      id: "user-1",
      name: "Ada Lovelace",
      email: "ada@example.com",
      role: "ADMIN",
    });
    expect(Object.keys(payload)).not.toContain("hashedPassword");
  });

  it("counts every non-deleted car in the catalogue", async () => {
    carMocks.count.mockResolvedValue(7);

    await expect(getAdminCarsCount()).resolves.toBe(7);

    expect(carMocks.count).toHaveBeenCalledWith({
      where: { deletedAt: null },
    });
  });

  it("reads the admin edit query by id, with no scope filter", async () => {
    const car = { id: "car-1" };
    carMocks.findFirst.mockResolvedValue(car);

    await expect(getAdminCarForEdit("car-1")).resolves.toBe(car);

    expect(carMocks.findFirst).toHaveBeenCalledWith({
      where: { id: "car-1" },
      include: {
        brand: true,
        model: true,
      },
    });
  });

  it("does not include the seller relation in the admin edit query", async () => {
    carMocks.findFirst.mockResolvedValue({ id: "car-1" });

    await getAdminCarForEdit("car-1");

    const call = carMocks.findFirst.mock.calls.at(-1)?.[0] as
      | { include?: Record<string, unknown> }
      | undefined;
    if (!call) {
      throw new Error("prisma.car.findFirst was not called");
    }

    expect(call.include).toBeDefined();
    expect(Object.keys(call.include as object)).not.toContain("seller");
    expect(Object.keys(call.include as object).sort()).toEqual([
      "brand",
      "model",
    ]);
  });

  it("returns the existing admin dashboard counts", async () => {
    carMocks.count
      .mockResolvedValueOnce(30)
      .mockResolvedValueOnce(10)
      .mockResolvedValueOnce(5)
      .mockResolvedValueOnce(7)
      .mockResolvedValueOnce(8);
    visitMocks.count.mockResolvedValue(100);

    await expect(getAdminCarStats()).resolves.toEqual({
      totalCars: 30,
      availableCars: 10,
      byAppointmentCars: 5,
      reservedCars: 7,
      soldCars: 8,
      totalVisits: 100,
    });

    expect(carMocks.count).toHaveBeenNthCalledWith(1, {
      where: { deletedAt: null },
    });
    expect(carMocks.count).toHaveBeenNthCalledWith(2, {
      where: { status: "AVAILABLE", deletedAt: null },
    });
    expect(carMocks.count).toHaveBeenNthCalledWith(3, {
      where: { status: "BY_APPOINTMENT", deletedAt: null },
    });
    expect(carMocks.count).toHaveBeenNthCalledWith(4, {
      where: { status: "RESERVED", deletedAt: null },
    });
    expect(carMocks.count).toHaveBeenNthCalledWith(5, {
      where: { status: "SOLD", deletedAt: null },
    });
    // `Visit` is one row per visit now: the tenant column is gone, so there is
    // nothing to filter the traffic by.
    expect(visitMocks.count).toHaveBeenCalledWith();
  });

  it("performs no log query in the admin dashboard stats", async () => {
    carMocks.count.mockResolvedValue(0);
    visitMocks.count.mockResolvedValue(0);

    await getAdminCarStats();

    expect(logMocks.findMany).not.toHaveBeenCalled();
  });

  it("returns no recentLogs key in the admin dashboard stats", async () => {
    carMocks.count.mockResolvedValue(0);
    visitMocks.count.mockResolvedValue(0);

    const stats = await getAdminCarStats();

    expect(Object.keys(stats)).not.toContain("recentLogs");
  });
});
