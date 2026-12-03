// @vitest-environment node
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * One car, through the panel's own endpoints (S3/S7).
 *
 * With one catalogue, "another dealership's car" is not a case any more — a car
 * has no tenant to belong to. What still exists is the **row-level** rule, and it
 * is the one this file exists for: an administrator manages any car, a
 * collaborator only the ones they created. A car created by nobody
 * (`userId: null`) is the administrator's, so a collaborator is refused with 403
 * before anything is written.
 *
 * Reading is not gated that way: inventory is a shared asset, so any signed-in
 * account reads a car by id, and an unknown id is a 404.
 */
const state = vi.hoisted(() => {
  const carFindFirst = vi.fn();
  const brandFindUnique = vi.fn();
  const modelFindUnique = vi.fn();
  const sellerFindUnique = vi.fn();
  const carUpdate = vi.fn(async (args: { data: Record<string, unknown> }) => ({
    id: "car-1",
    ...args.data,
  }));
  const logCreate = vi.fn(async () => ({}));

  return {
    carFindFirst,
    brandFindUnique,
    modelFindUnique,
    sellerFindUnique,
    carUpdate,
    logCreate,
    prisma: {
      car: { findFirst: carFindFirst, update: carUpdate },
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

vi.mock("@/lib/images/image-service", () => ({
  ImageService: { delete: vi.fn(async () => undefined) },
}));

import { DELETE, GET, PUT } from "../route";

function sessionFor(id: string, role: "ADMIN" | "COLLABORATOR") {
  return {
    sessionToken: `tok-${id}`,
    userId: id,
    expires: new Date(Date.now() + 60_000),
    user: { id, role },
  };
}

const params = { params: Promise.resolve({ id: "car-1" }) };

const storedCar = {
  id: "car-1",
  userId: "collab-1",
  deletedAt: null,
  images: [],
};

const updateBody = {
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

function request(method: string, body?: unknown) {
  return new NextRequest("http://localhost/api/cars/car-1", {
    method,
    headers: { "content-type": "application/json" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  state.session = sessionFor("collab-1", "COLLABORATOR");
  state.carFindFirst.mockResolvedValue(storedCar);
  state.brandFindUnique.mockResolvedValue({ id: "brand-1", name: "Peugeot" });
  state.modelFindUnique.mockResolvedValue({ id: "model-1", name: "208" });
});

describe("GET /api/cars/[id]", () => {
  it("rejects an anonymous request", async () => {
    state.session = null;

    const response = await GET(request("GET"), params);

    expect(response.status).toBe(401);
    expect(state.carFindFirst).not.toHaveBeenCalled();
  });

  it("reads a car by id, with no tenant filter in the lookup", async () => {
    state.carFindFirst.mockResolvedValue({
      ...storedCar,
      brand: {},
      model: {},
    });

    const response = await GET(request("GET"), params);

    expect(response.status).toBe(200);
    expect(state.carFindFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "car-1", deletedAt: null },
      }),
    );
  });

  it("answers 404 for an unknown or deleted id", async () => {
    state.carFindFirst.mockResolvedValue(null);

    const response = await GET(request("GET"), params);

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: "Auto no encontrado" });
  });

  it("lets an ADMIN read the same car a collaborator reads", async () => {
    state.session = sessionFor("admin-1", "ADMIN");
    state.carFindFirst.mockResolvedValue({
      ...storedCar,
      userId: null,
      brand: {},
      model: {},
    });

    const response = await GET(request("GET"), params);

    expect(response.status).toBe(200);
    expect(state.carFindFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: "car-1", deletedAt: null } }),
    );
  });
});

describe("PUT /api/cars/[id]", () => {
  it("refuses a COLLABORATOR editing a car they did not create", async () => {
    state.carFindFirst.mockResolvedValue({ ...storedCar, userId: "otro-1" });

    const response = await PUT(request("PUT", updateBody), params);

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({
      error: "No tienes permiso para editar este vehículo",
    });
    expect(state.carUpdate).not.toHaveBeenCalled();
    expect(state.logCreate).not.toHaveBeenCalled();
  });

  it("updates the collaborator's own car and audits it", async () => {
    const response = await PUT(request("PUT", updateBody), params);

    expect(response.status).toBe(200);
    expect(state.carFindFirst).toHaveBeenCalledWith({
      where: { id: "car-1" },
    });
    expect(state.logCreate).toHaveBeenCalledWith({
      data: {
        action: "UPDATE",
        entity: "Car",
        entityId: "car-1",
        userId: "collab-1",
      },
    });
  });

  it("lets an ADMIN edit a car created by nobody", async () => {
    state.session = sessionFor("admin-1", "ADMIN");
    state.carFindFirst.mockResolvedValue({ ...storedCar, userId: null });

    const response = await PUT(request("PUT", updateBody), params);

    expect(response.status).toBe(200);
    expect(state.carUpdate).toHaveBeenCalledOnce();
  });

  it("answers 404 for an unknown id", async () => {
    state.carFindFirst.mockResolvedValue(null);

    const response = await PUT(request("PUT", updateBody), params);

    expect(response.status).toBe(404);
    expect(state.carUpdate).not.toHaveBeenCalled();
  });

  it("answers 400 when the brand or the model does not exist", async () => {
    state.brandFindUnique.mockResolvedValue(null);

    const response = await PUT(request("PUT", updateBody), params);

    expect(response.status).toBe(400);
    expect(state.brandFindUnique).toHaveBeenCalledWith({
      where: { id: "brand-1" },
    });
    expect(state.carUpdate).not.toHaveBeenCalled();
  });
});

describe("DELETE /api/cars/[id]", () => {
  it("refuses a COLLABORATOR deleting a car they did not create", async () => {
    state.carFindFirst.mockResolvedValue({ ...storedCar, userId: "otro-1" });

    const response = await DELETE(request("DELETE"), params);

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({
      error: "No tienes permiso para eliminar este vehículo",
    });
    expect(state.carUpdate).not.toHaveBeenCalled();
  });

  it("answers 404 for an unknown id", async () => {
    state.carFindFirst.mockResolvedValue(null);

    const response = await DELETE(request("DELETE"), params);

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({
      error: "Vehículo no encontrado",
    });
    expect(state.carUpdate).not.toHaveBeenCalled();
  });

  it("soft-deletes the collaborator's own car and audits it", async () => {
    const response = await DELETE(request("DELETE"), params);

    expect(response.status).toBe(200);
    expect(state.carFindFirst).toHaveBeenCalledWith({
      where: { id: "car-1" },
    });
    expect(state.logCreate).toHaveBeenCalledWith({
      data: {
        action: "DELETE",
        entity: "Car",
        entityId: "car-1",
        userId: "collab-1",
      },
    });
  });

  it("lets an ADMIN delete a car created by somebody else", async () => {
    state.session = sessionFor("admin-1", "ADMIN");
    state.carFindFirst.mockResolvedValue({ ...storedCar, userId: "otro-1" });

    const response = await DELETE(request("DELETE"), params);

    expect(response.status).toBe(200);
    expect(state.logCreate).toHaveBeenCalledWith({
      data: expect.objectContaining({ userId: "admin-1" }),
    });
  });
});
