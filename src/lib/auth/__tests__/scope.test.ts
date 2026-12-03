// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Who may reach what (S3).
 *
 * The tenant scope helper is gone: there is one site, so no read or write is
 * filtered by a tenant id and the only real question left is the **role**. These
 * cases pin the contract `src/data/admin-navigation.ts` encodes — `ADMIN` reaches
 * everything, `COLLABORATOR` does not reach the administrator's areas — as the
 * two answers a caller has to turn into a response: `401` for anonymous and
 * `403` for a collaborator.
 *
 * `getSession` is the seam mocked here, not `requireAdmin`: the guard under test
 * is the real one, which is what makes the status and the message the route
 * returns the ones the panel's guard reports.
 */
const state = vi.hoisted(() => ({
  session: null as null | {
    sessionToken: string;
    userId: string;
    expires: Date;
    user: { id: string; role: "ADMIN" | "COLLABORATOR" };
  },
}));

vi.mock("@/lib/auth/session", () => ({
  getSession: async () => state.session,
}));

import {
  ADMIN_REQUIRED_MESSAGE,
  UNAUTHENTICATED_MESSAGE,
  currentUser,
  isAdmin,
  requireAdmin,
  requireSession,
} from "../scope";

function sessionFor(id: string, role: "ADMIN" | "COLLABORATOR") {
  return {
    sessionToken: `tok-${id}`,
    userId: id,
    expires: new Date(Date.now() + 60_000),
    user: { id, role },
  };
}

beforeEach(() => {
  state.session = null;
});

describe("requireSession", () => {
  it("refuses an anonymous caller with 401", async () => {
    await expect(requireSession()).resolves.toEqual({
      ok: false,
      status: 401,
      error: UNAUTHENTICATED_MESSAGE,
    });
  });

  it("admits any signed-in account, collaborator included", async () => {
    const session = sessionFor("collab-1", "COLLABORATOR");
    state.session = session;

    await expect(requireSession()).resolves.toEqual({ ok: true, session });
  });
});

describe("requireAdmin", () => {
  it("refuses an anonymous caller with 401", async () => {
    await expect(requireAdmin()).resolves.toEqual({
      ok: false,
      status: 401,
      error: UNAUTHENTICATED_MESSAGE,
    });
  });

  it("refuses a COLLABORATOR with 403 and the administrator's message", async () => {
    state.session = sessionFor("collab-1", "COLLABORATOR");

    await expect(requireAdmin()).resolves.toEqual({
      ok: false,
      status: 403,
      error: ADMIN_REQUIRED_MESSAGE,
    });
  });

  it("admits an ADMIN with their session", async () => {
    const session = sessionFor("admin-1", "ADMIN");
    state.session = session;

    await expect(requireAdmin()).resolves.toEqual({ ok: true, session });
  });
});

describe("currentUser", () => {
  it("is null for an anonymous caller", async () => {
    await expect(currentUser()).resolves.toBeNull();
  });

  it("is the signed-in user otherwise", async () => {
    state.session = sessionFor("collab-1", "COLLABORATOR");

    await expect(currentUser()).resolves.toMatchObject({
      id: "collab-1",
      role: "COLLABORATOR",
    });
  });
});

describe("isAdmin", () => {
  it("is true for ADMIN and false for COLLABORATOR", () => {
    expect(isAdmin("ADMIN")).toBe(true);
    expect(isAdmin("COLLABORATOR")).toBe(false);
  });
});
