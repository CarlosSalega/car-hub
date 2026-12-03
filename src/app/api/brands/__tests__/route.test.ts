// @vitest-environment node
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The brands endpoint is the car form's picker (S7).
 *
 * Two rules survive the single-tenant conversion:
 *
 * 1. **Reading needs a session.** It used to be public and unfiltered; an
 *    anonymous caller could enumerate the catalogue's brands.
 * 2. **Writing is the administrator's**, because a brand is catalogue
 *    configuration.
 *
 * What is gone is the scope: one catalogue, one set of brands, and `Brand.name`
 * is unique on its own now, so the list is the same for every signed-in account
 * and carries no tenant filter at all.
 */
const state = vi.hoisted(() => {
  const brandFindMany = vi.fn<
    (args: Record<string, unknown>) => Promise<unknown[]>
  >(async () => []);
  const brandFindUnique = vi.fn<
    (args: { where: { name: string } }) => Promise<{
      id: string;
      name: string;
    } | null>
  >(async () => null);
  const brandCreate = vi.fn(
    async (args: { data: Record<string, unknown> }) => ({
      id: "brand-1",
      ...args.data,
    }),
  );
  const logCreate = vi.fn(async () => ({}));

  return {
    brandFindMany,
    brandFindUnique,
    brandCreate,
    logCreate,
    prisma: {
      brand: {
        findMany: brandFindMany,
        findUnique: brandFindUnique,
        create: brandCreate,
      },
      log: { create: logCreate },
    },
    session: null as null | {
      sessionToken: string;
      userId: string;
      expires: Date;
      user: { id: string; role: "ADMIN" | "COLLABORATOR" };
    },
  };
});

vi.mock("@/lib/db", () => ({ prisma: state.prisma }));

// The session is the seam; `requireSession`/`requireAdmin` are the real guards,
// so the status each case asserts is the one the panel's own guard reports.
vi.mock("@/lib/auth/session", () => ({
  getSession: async () => state.session,
}));

vi.mock("@/lib/cache", () => ({ revalidateBrands: vi.fn() }));

import { GET, POST } from "../route";

function sessionFor(id: string, role: "ADMIN" | "COLLABORATOR") {
  return {
    sessionToken: `tok-${id}`,
    userId: id,
    expires: new Date(Date.now() + 60_000),
    user: { id, role },
  };
}

function post(name: unknown) {
  return POST(
    new NextRequest("http://localhost/api/brands", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name }),
    }),
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  state.session = sessionFor("admin-1", "ADMIN");
  state.brandFindMany.mockResolvedValue([]);
  state.brandFindUnique.mockResolvedValue(null);
});

describe("GET /api/brands", () => {
  it("rejects an anonymous request", async () => {
    state.session = null;

    const response = await GET();

    expect(response.status).toBe(401);
    expect(state.brandFindMany).not.toHaveBeenCalled();
  });

  it("lists the whole catalogue for a COLLABORATOR, who needs it for the car form", async () => {
    state.session = sessionFor("collab-1", "COLLABORATOR");

    const response = await GET();

    expect(response.status).toBe(200);
    expect(state.brandFindMany).toHaveBeenCalledWith({
      orderBy: { name: "asc" },
      include: { models: { orderBy: { name: "asc" } } },
    });
  });

  it("applies no tenant filter: there is one catalogue to list", async () => {
    await GET();

    const args = state.brandFindMany.mock.calls[0][0];
    expect(args).not.toHaveProperty("where");
  });
});

describe("POST /api/brands", () => {
  it("refuses a COLLABORATOR: a brand is catalogue configuration", async () => {
    state.session = sessionFor("collab-1", "COLLABORATOR");

    const response = await post("Peugeot");

    expect(response.status).toBe(403);
    expect(state.brandCreate).not.toHaveBeenCalled();
    expect(state.logCreate).not.toHaveBeenCalled();
  });

  it("creates the brand and audits it for an ADMIN", async () => {
    const response = await post("  Peugeot  ");

    expect(response.status).toBe(200);
    expect(state.brandCreate).toHaveBeenCalledWith({
      data: { name: "Peugeot", createdById: "admin-1" },
      include: { models: { orderBy: { name: "asc" } } },
    });
    expect(state.logCreate).toHaveBeenCalledWith({
      data: {
        action: "CREATE",
        entity: "Brand",
        entityId: "brand-1",
        userId: "admin-1",
      },
    });
  });

  it("accepts the name only once, because it is unique in the catalogue", async () => {
    state.brandFindUnique.mockResolvedValue({ id: "brand-1", name: "Peugeot" });

    const response = await post("Peugeot");

    expect(response.status).toBe(409);
    expect(state.brandFindUnique).toHaveBeenCalledWith({
      where: { name: "Peugeot" },
    });
    expect(state.brandCreate).not.toHaveBeenCalled();
  });
});
