import { describe, expect, it } from "vitest";

import { loginSchema, resetPasswordSchema } from "@/lib/validations/auth";

/**
 * The auth payloads the panel still has (S9).
 *
 * The sign-up schema is gone with `/signup`: the panel is private and accounts
 * are provisioned by an administrator, so the only public auth payloads left are
 * sign-in and password reset. Both are `.strict()` on purpose — an extra key is a
 * validation error here instead of something that silently travels to better-auth
 * and gets dropped there.
 */

function loginInput() {
  return {
    email: "Admin@Ejemplo.com",
    password: "secreto1234",
  };
}

function resetInput() {
  return {
    password: "secreto1234",
    confirmPassword: "secreto1234",
  };
}

describe("loginSchema", () => {
  it("normalizes the email and accepts a complete payload", () => {
    const result = loginSchema.safeParse(loginInput());

    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({ email: "admin@ejemplo.com" });
  });

  it("rejects an extra key, so a protected field cannot travel", () => {
    expect(
      loginSchema.safeParse({ ...loginInput(), role: "ADMIN" }).success,
    ).toBe(false);
  });

  it("rejects a malformed email", () => {
    expect(
      loginSchema.safeParse({ ...loginInput(), email: "no-es-un-email" })
        .success,
    ).toBe(false);
  });

  it("rejects a missing password rather than sending an empty one", () => {
    expect(
      loginSchema.safeParse({ ...loginInput(), password: "  " }).success,
    ).toBe(false);
  });
});

describe("resetPasswordSchema", () => {
  it("accepts a password and its matching confirmation", () => {
    expect(resetPasswordSchema.safeParse(resetInput()).success).toBe(true);
  });

  it("requires the 8 characters better-auth enforces anyway", () => {
    expect(
      resetPasswordSchema.safeParse({
        ...resetInput(),
        password: "corta",
        confirmPassword: "corta",
      }).success,
    ).toBe(false);
  });

  it("rejects a mismatched confirmation on the confirmation field", () => {
    const result = resetPasswordSchema.safeParse({
      ...resetInput(),
      confirmPassword: "secreto1235",
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]).toMatchObject({
      path: ["confirmPassword"],
      message: "Las contraseñas no coinciden",
    });
  });
});
