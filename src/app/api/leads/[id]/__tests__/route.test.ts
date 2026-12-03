// @vitest-environment node
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Pins the staff-side lead update: who may call it, what it persists, and that
 * a status change is always audited.
 *
 * The audit row is the whole point of S5 ("every status change is written to
 * `Log`"), so it is asserted as part of the same transaction the status is
 * written in, not as a side effect that could be skipped.
 *
 * The permission contract is exercised **through the route**, not against the
 * helper: the session is the only seam mocked, so `requireAdmin()` runs for real
 * and a `COLLABORATOR` gets the 403 the panel's guard produces while an `ADMIN`
 * gets the edit. A lead carries a visitor's personal data, and that is the area
 * a collaborator may not reach.
 */

const state = vi.hoisted(() => {
  const leadFindUnique = vi.fn(
    async (): Promise<{ id: string } | null> => ({ id: "lead-1" }),
  );
  const leadUpdate = vi.fn(async () => ({
    id: "lead-1",
    status: "WON",
    notes: "Llamar mañana",
    updatedAt: new Date("2026-02-01T10:00:00.000Z"),
  }));
  const logCreate = vi.fn(async () => ({}));

  const tx = {
    lead: { findUnique: leadFindUnique, update: leadUpdate },
    log: { create: logCreate },
  };

  const prisma = {
    $transaction: vi.fn(async (fn: (client: typeof tx) => unknown) => fn(tx)),
  };

  return {
    leadFindUnique,
    leadUpdate,
    logCreate,
    prisma,
    session: {
      value: null as null | {
        sessionToken: string;
        userId: string;
        expires: Date;
        user: { id: string; role: "ADMIN" | "COLLABORATOR" };
      },
    },
  };
});

vi.mock("@/lib/db", () => ({ prisma: state.prisma }));

vi.mock("@/lib/auth/session", () => ({
  getSession: async () => state.session.value,
}));

import { PATCH } from "../route";

function patchRequest(id: string, body: unknown) {
  return new NextRequest(`http://localhost:3000/api/leads/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

const params = (id: string) => ({ params: Promise.resolve({ id }) });

function sessionFor(id: string, role: "ADMIN" | "COLLABORATOR") {
  return {
    sessionToken: `tok-${id}`,
    userId: id,
    expires: new Date(Date.now() + 60_000),
    user: { id, role },
  };
}

beforeEach(() => {
  state.session.value = sessionFor("admin-1", "ADMIN");

  state.leadFindUnique.mockReset();
  state.leadFindUnique.mockImplementation(async () => ({ id: "lead-1" }));

  state.leadUpdate.mockReset();
  state.leadUpdate.mockImplementation(async () => ({
    id: "lead-1",
    status: "WON",
    notes: "Llamar mañana",
    updatedAt: new Date("2026-02-01T10:00:00.000Z"),
  }));

  state.logCreate.mockReset();
  state.logCreate.mockImplementation(async () => ({}));
});

describe("PATCH /api/leads/[id]", () => {
  it("answers 401 without a session and writes nothing", async () => {
    state.session.value = null;

    const response = await PATCH(patchRequest("lead-1", { status: "WON" }), {
      params: Promise.resolve({ id: "lead-1" }),
    });

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: "No autorizado" });
    expect(state.leadUpdate).not.toHaveBeenCalled();
    expect(state.logCreate).not.toHaveBeenCalled();
  });

  it("answers 403 for a signed-in collaborator, before it even reads the lead", async () => {
    state.session.value = sessionFor("collab-1", "COLLABORATOR");

    const response = await PATCH(patchRequest("lead-1", { status: "WON" }), {
      params: Promise.resolve({ id: "lead-1" }),
    });

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({
      error: "Acceso denegado. Se requiere rol de administrador",
    });
    // Being refused and being allowed to see nothing are different answers, and
    // only one of them is true: the row is never even read.
    expect(state.leadFindUnique).not.toHaveBeenCalled();
    expect(state.leadUpdate).not.toHaveBeenCalled();
    expect(state.logCreate).not.toHaveBeenCalled();
  });
  it("answers 404 for an unknown lead and writes nothing", async () => {
    state.leadFindUnique.mockImplementation(async () => null);

    const response = await PATCH(patchRequest("nope", { status: "WON" }), {
      params: Promise.resolve({ id: "nope" }),
    });

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({
      error: "Consulta no encontrada",
    });
    expect(state.leadUpdate).not.toHaveBeenCalled();
    expect(state.logCreate).not.toHaveBeenCalled();
  });

  it("answers 400 with the zod errors for a status outside the enum", async () => {
    const response = await PATCH(
      patchRequest("lead-1", { status: "DONE", notes: "algo" }),
      params("lead-1"),
    );

    expect(response.status).toBe(400);

    const body = await response.json();
    expect(body.error.fieldErrors.status).toBeDefined();
    expect(state.leadUpdate).not.toHaveBeenCalled();
    expect(state.logCreate).not.toHaveBeenCalled();
  });

  it("persists the new status and writes exactly one audit row", async () => {
    const response = await PATCH(
      patchRequest("lead-1", { status: "WON", notes: "  Llamar mañana  " }),
      params("lead-1"),
    );

    expect(response.status).toBe(200);

    const body = await response.json();
    expect(body.success).toBe(true);
    expect(body.lead).toMatchObject({ id: "lead-1", status: "WON" });

    expect(state.leadUpdate).toHaveBeenCalledOnce();
    expect(state.leadUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "lead-1" },
        data: { status: "WON", notes: "Llamar mañana" },
      }),
    );

    expect(state.logCreate).toHaveBeenCalledOnce();
    expect(state.logCreate).toHaveBeenCalledWith({
      data: {
        action: "UPDATE",
        entity: "Lead",
        entityId: "lead-1",
        userId: "admin-1",
      },
    });
  });

  it("stores an empty note as null instead of an empty string", async () => {
    await PATCH(
      patchRequest("lead-1", { status: "CONTACTED", notes: "   " }),
      params("lead-1"),
    );

    expect(state.leadUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { status: "CONTACTED", notes: null },
      }),
    );
    expect(state.logCreate).toHaveBeenCalledOnce();
  });
});
