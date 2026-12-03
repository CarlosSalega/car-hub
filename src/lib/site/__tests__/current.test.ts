// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The one site, read from its row (S1/S2).
 *
 * There is no slug, no segment and no registry: the row *is* the site. So the
 * behaviour worth pinning is exactly two answers — the row when the table has
 * one, and a named failure when it has none — because an empty table after
 * `db:push` is the normal state of a fresh database and a page that rendered
 * "nobody's" identity instead would look like a code bug.
 */
const state = vi.hoisted(() => ({
  findFirst: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  prisma: { site: { findFirst: state.findFirst } },
}));

const row = {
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
  hours: [],
  brand: "#ff5500",
  brandForeground: "#101010",
  logoPath: null,
  heroPath: null,
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
};

/**
 * `getSite` is wrapped in React's `cache`, which memoizes the first answer for
 * the life of the module. A fresh registry per case is how each one asks the
 * question itself instead of reading the previous answer.
 */
async function load() {
  vi.resetModules();
  return import("../current");
}

beforeEach(() => {
  state.findFirst.mockReset();
});

describe("getSite", () => {
  it("returns the row the database holds", async () => {
    state.findFirst.mockResolvedValue(row);
    const { getSite } = await load();

    await expect(getSite()).resolves.toBe(row);
  });

  it("reads the row by itself, with no slug or site input", async () => {
    state.findFirst.mockResolvedValue(row);
    const { getSite } = await load();

    await getSite();

    expect(state.findFirst).toHaveBeenCalledWith({
      orderBy: { createdAt: "asc" },
    });
  });

  it("fails by name when the table is empty, instead of returning nothing", async () => {
    state.findFirst.mockResolvedValue(null);
    const { getSite, SITE_MISSING_MESSAGE } = await load();

    await expect(getSite()).rejects.toThrow(SITE_MISSING_MESSAGE);
  });

  it("names the seed in the failure, because that is the fix", async () => {
    state.findFirst.mockResolvedValue(null);
    const { SITE_MISSING_MESSAGE } = await import("../current");

    expect(SITE_MISSING_MESSAGE).toContain("pnpm db:seed");
    expect(SITE_MISSING_MESSAGE).toContain("Site");
  });

  it("explains an unapplied schema instead of passing the driver error through", async () => {
    // What the driver says when `prisma generate` ran but the database never got
    // the new schema: the client knows `Site`, the database does not.
    state.findFirst.mockRejectedValue(
      Object.assign(
        new Error(
          "The table `public.Site` does not exist in the current database.",
        ),
        {
          code: "P2021",
        },
      ),
    );
    const { getSite, SITE_SCHEMA_MISSING_MESSAGE } = await load();

    await expect(getSite()).rejects.toThrow(SITE_SCHEMA_MISSING_MESSAGE);
    expect(SITE_SCHEMA_MISSING_MESSAGE).toContain("pnpm db:push");
  });

  it("leaves any other database failure exactly as it was", async () => {
    const failure = Object.assign(
      new Error("Connection terminated unexpectedly"),
      {
        code: "P1017",
      },
    );
    state.findFirst.mockRejectedValue(failure);
    const { getSite } = await load();

    await expect(getSite()).rejects.toThrow(failure.message);
  });
});
