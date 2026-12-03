// @vitest-environment node
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Creating a car is the write that matters most in this slice (S7: "publishes a
 * car").
 *
 * What is pinned, and why:
 *
 * 1. **A signed-in account writes; an anonymous one does not.** Inventory is a
 *    shared asset and one catalogue serves it, so any session may add a car —
 *    and nothing reaches the table without one.
 * 2. **The row and its audit entry carry the author, and no tenant.** `tenantId`
 *    is gone from the schema; the audit row still names who made the change.
 * 3. **The brand, the model and the seller are read by id from the one
 *    catalogue**, and a choice that does not exist is a 400 rather than a car
 *    filed against nothing.
 * 4. **The slug is unique in the catalogue**, which is the whole address now:
 *    `/autos/{slug}` has no second segment to disambiguate it.
 */
const state = vi.hoisted(() => {
  const carFindFirst = vi.fn(async () => null);
  const brandFindUnique = vi.fn();
  const modelFindUnique = vi.fn();
  const sellerFindUnique = vi.fn();
  const carCreate = vi.fn(async (args: { data: Record<string, unknown> }) => ({
    id: "car-1",
    ...args.data,
  }));
  const logCreate = vi.fn(async () => ({}));

  return {
    carFindFirst,
    brandFindUnique,
    modelFindUnique,
    sellerFindUnique,
    carCreate,
    logCreate,
    prisma: {
      car: { findFirst: carFindFirst, create: carCreate },
      brand: { findUnique: brandFindUnique },
      model: { findUnique: modelFindUnique },
      seller: { findUnique: sellerFindUnique },
      log: { create: logCreate },
    },
    revalidateCars: vi.fn(),
    revalidateCar: vi.fn(),
    session: null as null | {
      sessionToken: string;
      userId: string;
      expires: Date;
      user: { id: string; role: "ADMIN" | "COLLABORATOR" };
    },
  };
});

vi.mock("@/lib/db", () => ({ prisma: state.prisma }));

vi.mock("@/lib/auth/session", () => ({
  getSession: async () => state.session,
}));

vi.mock("@/lib/cache", () => ({
  revalidateCars: state.revalidateCars,
  revalidateCar: state.revalidateCar,
}));

import { POST } from "../route";

function sessionFor(id: string, role: "ADMIN" | "COLLABORATOR") {
  return {
    sessionToken: `tok-${id}`,
    userId: id,
    expires: new Date(Date.now() + 60_000),
    user: { id, role },
  };
}

const valid = {
  title: "Peugeot 208 Allure 2021",
  brandId: "brand-1",
  modelId: "model-1",
  version: "Allure 1.6",
  color: "Gris",
  price: 18500000,
  year: 2021,
  kilometers: 42000,
  type: "HATCHBACK",
  fuelType: "GASOLINE",
  transmission: "AUTOMATIC",
  currency: "ARS",
  description: "Único dueño, service oficial al día.",
  images: ["car-1/a.webp"],
  paymentMethods: ["CONTADO"],
  status: "AVAILABLE",
};

function post(body: unknown = valid) {
  return POST(
    new NextRequest("http://localhost/api/cars", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    }),
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  state.session = sessionFor("collab-1", "COLLABORATOR");
  state.brandFindUnique.mockResolvedValue({ id: "brand-1", name: "Peugeot" });
  state.modelFindUnique.mockResolvedValue({ id: "model-1", name: "208" });
  state.sellerFindUnique.mockResolvedValue({ id: "seller-1", isActive: true });
  state.carFindFirst.mockResolvedValue(null);
});

describe("POST /api/cars", () => {
  it("rejects an anonymous request", async () => {
    state.session = null;

    const response = await post();

    expect(response.status).toBe(401);
    expect(state.carCreate).not.toHaveBeenCalled();
  });

  it("files the car and its audit row under the author, with no tenant stamp", async () => {
    const response = await post();

    expect(response.status).toBe(200);

    const created = state.carCreate.mock.calls[0][0].data;
    expect(created).toMatchObject({ title: valid.title, userId: "collab-1" });
    expect(created).not.toHaveProperty("tenantId");

    expect(state.logCreate).toHaveBeenCalledWith({
      data: {
        action: "CREATE",
        entity: "Car",
        entityId: "car-1",
        userId: "collab-1",
      },
    });

    expect(state.revalidateCars).toHaveBeenCalledTimes(1);
    expect(state.revalidateCar).toHaveBeenCalledWith("car-1");
  });

  it("reads the brand, the model and the seller by id from the one catalogue", async () => {
    await post({ ...valid, sellerId: "seller-1" });

    expect(state.brandFindUnique).toHaveBeenCalledWith({
      where: { id: "brand-1" },
    });
    expect(state.modelFindUnique).toHaveBeenCalledWith({
      where: { id: "model-1" },
    });
    expect(state.sellerFindUnique).toHaveBeenCalledWith({
      where: { id: "seller-1" },
    });
  });

  it("answers 400 when the brand or the model does not exist", async () => {
    state.brandFindUnique.mockResolvedValue(null);

    const response = await post();

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: "Marca o modelo no encontrados",
    });
    expect(state.carCreate).not.toHaveBeenCalled();
  });

  it("answers 400 when the chosen seller is missing or inactive", async () => {
    state.sellerFindUnique.mockResolvedValue({
      id: "seller-1",
      isActive: false,
    });

    const response = await post({ ...valid, sellerId: "seller-1" });

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: "Vendedor no encontrado",
    });
    expect(state.carCreate).not.toHaveBeenCalled();
  });

  it("generates a slug that is unique in the catalogue", async () => {
    await post();

    expect(state.carFindFirst).toHaveBeenCalledWith({
      where: { slug: expect.any(String) },
    });
  });
});
