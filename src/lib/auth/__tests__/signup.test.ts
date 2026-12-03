// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Public self-registration does not grant access (S9).
 *
 * The endpoint is pinned through the **real** better-auth instance, with the
 * Prisma client replaced by an in-memory store: the endpoint, its input parser
 * and the stored rows are the production ones, so what these cases assert is the
 * rejection a caller actually gets.
 *
 * Why it has to be closed: onboarding is gone (S4), so there is no "pending"
 * account any more. A fresh sign-up used to create an `OWNER` with no tenant and
 * therefore no reach; in the new shape it would be a `COLLABORATOR` inside the
 * catalogue. Accounts are provisioned by an administrator (`POST /api/users`,
 * which writes through Prisma and never reaches this endpoint), and the seed
 * creates the first one.
 *
 * Sign-in, the verification mail and the inactive-account rule are asserted too:
 * closing the door must not take the rest of auth with it.
 */

type Row = Record<string, unknown>;

const state = vi.hoisted(() => {
  process.env.BETTER_AUTH_SECRET = "test-secret-for-the-signup-suite";
  process.env.BETTER_AUTH_URL = "http://localhost:3000";

  const rows: Record<"user" | "account" | "session" | "verification", Row[]> = {
    user: [],
    account: [],
    session: [],
    verification: [],
  };

  /**
   * Just enough of Prisma's where syntax for the queries these endpoints make:
   * equality, `AND`/`OR` clauses and nested `{ equals }` / `{ not }`.
   */
  function matches(row: Row, where?: Record<string, unknown>): boolean {
    if (!where) return true;

    return Object.entries(where).every(([key, expected]) => {
      if (key === "AND") {
        return (expected as Record<string, unknown>[]).every((clause) =>
          matches(row, clause),
        );
      }

      if (key === "OR") {
        return (expected as Record<string, unknown>[]).some((clause) =>
          matches(row, clause),
        );
      }

      const value = row[key];

      if (
        expected &&
        typeof expected === "object" &&
        !(expected instanceof Date)
      ) {
        const filter = expected as Record<string, unknown>;
        if ("equals" in filter) return value === filter.equals;
        if ("not" in filter) return value !== filter.not;
        if ("in" in filter)
          return (filter.in as unknown[]).includes(value as unknown);
        return true;
      }

      return value === expected;
    });
  }

  function model(rowsForModel: Row[]) {
    return {
      create: async ({ data }: { data: Row }) => {
        const row: Row = { id: crypto.randomUUID(), ...data };
        rowsForModel.push(row);
        return row;
      },
      findFirst: async ({ where }: { where?: Record<string, unknown> } = {}) =>
        rowsForModel.find((row) => matches(row, where)) ?? null,
      findUnique: async ({ where }: { where?: Record<string, unknown> } = {}) =>
        rowsForModel.find((row) => matches(row, where)) ?? null,
      findMany: async ({ where }: { where?: Record<string, unknown> } = {}) =>
        rowsForModel.filter((row) => matches(row, where)),
      update: async ({
        where,
        data,
      }: {
        where?: Record<string, unknown>;
        data: Row;
      }) => {
        const row = rowsForModel.find((candidate) => matches(candidate, where));
        if (!row) return null;
        Object.assign(row, data);
        return row;
      },
      updateMany: async ({
        where,
        data,
      }: {
        where?: Record<string, unknown>;
        data: Row;
      }) => {
        const hits = rowsForModel.filter((row) => matches(row, where));
        for (const row of hits) Object.assign(row, data);
        return { count: hits.length };
      },
      delete: async () => ({}),
      deleteMany: async ({
        where,
      }: { where?: Record<string, unknown> } = {}) => {
        const keep = rowsForModel.filter((row) => !matches(row, where));
        const count = rowsForModel.length - keep.length;
        rowsForModel.length = 0;
        rowsForModel.push(...keep);
        return { count };
      },
      count: async ({ where }: { where?: Record<string, unknown> } = {}) =>
        rowsForModel.filter((row) => matches(row, where)).length,
    };
  }

  type EmailInput = {
    to: string;
    subject: string;
    html: string;
    text: string;
  };

  return {
    rows,
    sendEmail: vi.fn<(input: EmailInput) => Promise<{ ok: true; id: string }>>(
      async () => ({ ok: true, id: "email-1" }),
    ),
    prisma: {
      user: model(rows.user),
      account: model(rows.account),
      session: model(rows.session),
      verification: model(rows.verification),
    },
  };
});

vi.mock("@/lib/db", () => ({ prisma: state.prisma }));

vi.mock("@/lib/email/send", () => ({
  sendEmail: state.sendEmail,
  isEmailConfigured: () => true,
}));

// `after()` only exists inside a request scope. Running the task immediately
// keeps any deferred mail observable in this suite.
vi.mock("next/server", () => ({
  after: (task: () => unknown) => {
    void task();
  },
}));

import { auth } from "@/lib/auth/server";

function signUp(overrides: Record<string, unknown> = {}) {
  return auth.api.signUpEmail({
    body: {
      name: "Concesionaria Nueva",
      email: "duenio@ejemplo.com",
      password: "secreto1234",
      ...overrides,
    } as never,
  });
}

beforeEach(() => {
  for (const rows of Object.values(state.rows)) rows.length = 0;
  state.sendEmail.mockClear();
});

describe("public sign-up", () => {
  it("rejects POST /api/auth/sign-up/email", async () => {
    await expect(signUp()).rejects.toMatchObject({
      statusCode: 400,
      body: {
        code: "EMAIL_PASSWORD_SIGN_UP_DISABLED",
        message: "Email and password sign up is not enabled",
      },
    });
  });

  it("stores no user and no credential for the attempt", async () => {
    await expect(signUp()).rejects.toThrow();

    expect(state.rows.user).toEqual([]);
    expect(state.rows.account).toEqual([]);
  });

  it("sends no mail, so an unknown address learns nothing", async () => {
    await expect(signUp()).rejects.toThrow();

    expect(state.sendEmail).not.toHaveBeenCalled();
  });

  it("stays closed even for a payload that asks for an admin", async () => {
    await expect(
      signUp({ role: "ADMIN", isActive: true }),
    ).rejects.toMatchObject({ statusCode: 400 });

    expect(state.rows.user).toEqual([]);
  });

  it("closes the door in the configuration, not in a route wrapper", () => {
    // A wrapper around one endpoint would leave every other entry point open;
    // the switch is read by the endpoint itself.
    expect(auth.options.emailAndPassword?.disableSignUp).toBe(true);
  });
});

describe("sign-in keeps working", () => {
  it("serves email + password sign-in", () => {
    expect(auth.options.emailAndPassword?.enabled).toBe(true);
  });

  it("keeps the verification mail configured for the panel's request path", () => {
    expect(auth.options.emailVerification?.sendOnSignUp).toBe(true);
    expect(auth.options.emailVerification?.sendVerificationEmail).toBeTypeOf(
      "function",
    );
  });

  it("does not gate sign-in on a verified address", () => {
    // Enforced at sign-in for every account, and the seeded admin plus every
    // account that predates this feature are unverified. The key is not part of
    // the inferred literal type because it is absent from the config, which is
    // the default (`false`); the cast reads it as better-auth does.
    const emailAndPassword = auth.options.emailAndPassword as {
      requireEmailVerification?: boolean;
    };

    expect(emailAndPassword.requireEmailVerification).not.toBe(true);
  });

  it("still refuses to open a session for an inactive account", async () => {
    const hook = auth.options.databaseHooks?.session?.create?.before;
    expect(hook).toBeTypeOf("function");

    state.rows.user.push({ id: "user-off", isActive: false });
    state.rows.user.push({ id: "user-on", isActive: true });

    await expect(
      hook!({ userId: "user-off", token: "tok" } as never),
    ).resolves.toBe(false);
    await expect(
      hook!({ userId: "user-on", token: "tok" } as never),
    ).resolves.toMatchObject({ data: { userId: "user-on" } });
  });

  it("keeps the two-factor plugin installed", () => {
    const ids = (auth.options.plugins ?? []).map((plugin) => plugin.id);

    expect(ids).toContain("two-factor");
  });
});
