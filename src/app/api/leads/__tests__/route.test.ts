// @vitest-environment node
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The public lead POST (S1/S5/S7).
 *
 * It is the only unauthenticated writer in the app, and with one site it resolves
 * nothing about the site: there is no slug to name and no tenant to find, so the
 * car the visitor was looking at is found by its own address (`carSlug`), which
 * is unique in the catalogue.
 *
 * What is pinned:
 *
 * 1. **A lead is filed for the car in the payload** — and the car decides the
 *    seller who should answer, so the client claims neither.
 * 2. **No site input.** A payload that names one is stored without it, because
 *    there is no column and no second site for it to change.
 * 3. **The referer is display-only.** `Lead.source` is a claim the browser
 *    makes; nothing security-relevant reads it.
 * 4. **A car removed between page load and submit is not an error**: the
 *    inquiry is still worth keeping, it just loses its subject.
 */
const state = vi.hoisted(() => {
  const leadCreate = vi.fn<
    (args: { data: Record<string, unknown> }) => Promise<{ id: string }>
  >(async () => ({ id: "lead-1" }));
  const carFindUnique = vi.fn<(args: unknown) => Promise<unknown>>(
    async () => null,
  );

  return {
    leadCreate,
    carFindUnique,
    prisma: {
      lead: { create: leadCreate },
      car: { findUnique: carFindUnique },
    },
    notifyNewLead: vi.fn(async () => ({ sent: true })),
  };
});

vi.mock("@/lib/db", () => ({ prisma: state.prisma }));
vi.mock("@/lib/leads/notify", () => ({
  notifyNewLead: state.notifyNewLead,
}));

import { POST } from "../route";

let ip = 0;

function post(body: Record<string, unknown>, referer?: string) {
  ip += 1;
  const headers: Record<string, string> = {
    "content-type": "application/json",
    "x-forwarded-for": `203.0.113.${ip}`,
  };
  if (referer) headers.referer = referer;
  return POST(
    new NextRequest("http://localhost/api/leads", {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    }),
  );
}

const visitor = {
  name: "Ana Perez",
  phone: "+54 342 555 1234",
  email: "ana@example.com",
  message: "Hola",
  consent: true,
};

const storedCar = {
  id: "car-1",
  title: "Peugeot 208 Allure 2021",
  sellerId: "seller-1",
  deletedAt: null,
};

beforeEach(() => {
  vi.clearAllMocks();
  state.carFindUnique.mockResolvedValue(storedCar);
});

describe("POST /api/leads", () => {
  it("files the lead for the car named in the payload", async () => {
    const response = await post({ ...visitor, carSlug: "peugeot-208" });

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ ok: true, id: "lead-1" });

    // The slug is the car's own address, so one lookup by slug is the whole
    // resolution: no tenant half, no composite key.
    expect(state.carFindUnique).toHaveBeenCalledWith({
      where: { slug: "peugeot-208" },
      select: { id: true, title: true, sellerId: true, deletedAt: true },
    });

    expect(state.leadCreate).toHaveBeenCalledWith({
      data: expect.objectContaining({
        name: "Ana Perez",
        carId: "car-1",
        sellerId: "seller-1",
        consentAt: expect.any(Date),
      }),
      select: { id: true },
    });
  });

  it("stores no site input, even when the payload names one", async () => {
    const response = await post({
      ...visitor,
      tenantSlug: "autos-a",
      siteId: "site-1",
      carSlug: "peugeot-208",
    });

    expect(response.status).toBe(201);

    const data = state.leadCreate.mock.calls[0][0].data;
    expect(data).not.toHaveProperty("tenantId");
    expect(data).not.toHaveProperty("siteId");
    expect(data).not.toHaveProperty("tenantSlug");
  });

  it("keeps the inquiry when the car was removed, and files it without a subject", async () => {
    state.carFindUnique.mockResolvedValue({
      ...storedCar,
      deletedAt: new Date("2026-02-01T00:00:00.000Z"),
    });

    const response = await post({ ...visitor, carSlug: "peugeot-208" });

    expect(response.status).toBe(201);

    const data = state.leadCreate.mock.calls[0][0].data;
    expect(data.carId).toBeUndefined();
    expect(data.sellerId).toBeUndefined();
  });

  it("records the referer as display-only source, origin and path only", async () => {
    await post(
      { ...visitor, carSlug: "peugeot-208" },
      "http://localhost/catalogo?utm_source=instagram",
    );

    const data = state.leadCreate.mock.calls[0][0].data;
    // The query string is tracking data, and the column is a short display
    // string; the campaign itself travels in its own fields.
    expect(data.source).toBe("http://localhost/catalogo");
  });

  it("keeps the first-touch attribution the browser sent", async () => {
    await post({
      ...visitor,
      attribution: {
        utmSource: "instagram",
        utmMedium: "social",
        utmCampaign: "verano",
        referrer: "https://instagram.com/",
      },
    });

    expect(state.leadCreate).toHaveBeenCalledWith({
      data: expect.objectContaining({
        utmSource: "instagram",
        utmMedium: "social",
        utmCampaign: "verano",
        referrer: "https://instagram.com/",
      }),
      select: { id: true },
    });
  });

  it("answers 400 without consent, and writes nothing", async () => {
    const response = await post({ ...visitor, consent: false });

    expect(response.status).toBe(400);
    expect(state.leadCreate).not.toHaveBeenCalled();
  });

  it("answers 400 without a name, and writes nothing", async () => {
    const { name: _omitted, ...nameless } = visitor;

    const response = await post(nameless);

    expect(response.status).toBe(400);
    expect(state.leadCreate).not.toHaveBeenCalled();
  });

  it("files a search with its text and no car at all", async () => {
    const { message: _ignored, ...searcher } = visitor;

    const response = await post({
      ...searcher,
      message: "SUV automática 2022",
    });

    expect(response.status).toBe(201);

    const data = state.leadCreate.mock.calls[0][0].data;
    expect(data.carId).toBeUndefined();
    expect(data.sellerId).toBeUndefined();
    expect(data.message).toBe("SUV automática 2022");
  });

  it("files a financing question against the chosen unit, message intact", async () => {
    const response = await post({
      ...visitor,
      carSlug: "peugeot-208",
      message: "Financiación: ¿el prendario pide recibo de sueldo?",
    });

    expect(response.status).toBe(201);

    const data = state.leadCreate.mock.calls[0][0].data;
    expect(data.carId).toBe("car-1");
    expect(data.sellerId).toBe("seller-1");
    expect(data.message).toBe(
      "Financiación: ¿el prendario pide recibo de sueldo?",
    );
  });

  it("files a financing question with no car when no unit is chosen", async () => {
    const { message: _ignored, ...asker } = visitor;

    const response = await post({
      ...asker,
      message: "Financiación: ¿qué necesito para un prendario?",
    });

    expect(response.status).toBe(201);

    const data = state.leadCreate.mock.calls[0][0].data;
    expect(data.carId).toBeUndefined();
    expect(data.message).toBe("Financiación: ¿qué necesito para un prendario?");
  });
});
