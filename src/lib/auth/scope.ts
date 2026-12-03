import type { Role } from "@generated/prisma/client";

import { getSession, type AuthSession, type SessionUser } from "./session";

/**
 * Who is calling, and what their role lets them reach.
 *
 * This replaces the tenant scope helper. There is one site, so no read or write
 * is filtered by a tenant id: a scope that only ever returned "the site" would
 * be ceremony, and ceremony is what a later change copies by accident. What is
 * still a real question is the **role**.
 *
 * The permission contract is the one `src/data/admin-navigation.ts` encodes, and
 * it is preserved exactly:
 *
 * - `ADMIN` reaches every panel area: Panel, Vehículos, Consultas, Reseñas,
 *   Usuarios, Configuración and Seguridad.
 * - `COLLABORATOR` reaches Panel, Vehículos and Seguridad, and nothing else. The
 *   four areas that are more than catalogue work — inquiries from the public
 *   (personal data), testimonials signed by a customer, other people's accounts,
 *   and the site's own configuration — answer `403`, not an empty list. Being
 *   allowed to see nothing and being refused are different answers, and only one
 *   of them is true.
 *
 * Results are a discriminated union instead of a thrown error, because the two
 * callers need different responses: an API route answers `NextResponse.json({
 * error }, { status })`, and a page redirects. Both read the same `status` and
 * the same Spanish message, so a route cannot invent a 401 where the panel's
 * guard says 403.
 *
 * The role comes from the session's user row, which better-auth re-reads on every
 * request: a demoted account loses the panel on its next navigation instead of
 * when its cookie expires.
 */

/** Anonymous: no session, or a session whose account was deactivated. */
export const UNAUTHENTICATED_MESSAGE = "No autorizado";

/** Signed in, but the area belongs to the administrator. */
export const ADMIN_REQUIRED_MESSAGE =
  "Acceso denegado. Se requiere rol de administrador";

export type AuthFailure = {
  readonly ok: false;
  /** `401` for an anonymous caller, `403` for a collaborator. */
  readonly status: 401 | 403;
  readonly error: string;
};

export type AuthSuccess = {
  readonly ok: true;
  readonly session: AuthSession;
};

export type AuthResult = AuthSuccess | AuthFailure;

const unauthenticated: AuthFailure = {
  ok: false,
  status: 401,
  error: UNAUTHENTICATED_MESSAGE,
};

const adminRequired: AuthFailure = {
  ok: false,
  status: 403,
  error: ADMIN_REQUIRED_MESSAGE,
};

/**
 * The signed-in user, or `null`.
 *
 * `getSession()` already answers `null` for no cookie, for an expired session
 * and for a deactivated account, so this is not a second opinion about the
 * session — it is the shape a page wants when "anonymous" is a renderable state
 * (the public site, a profile menu).
 */
export async function currentUser(): Promise<SessionUser | null> {
  const session = await getSession();
  return session?.user ?? null;
}

/** The session, or a `401` for the caller to turn into a response. */
export async function requireSession(): Promise<AuthResult> {
  const session = await getSession();

  return session ? { ok: true, session } : unauthenticated;
}

/**
 * The session of an administrator, or the failure to return.
 *
 * This is the guard for the areas a collaborator may not reach. It is
 * deliberately not called `requireAdminSession`: the name matches the deleted
 * scope helper's shape, and call sites read `const auth = await requireAdmin()`.
 */
export async function requireAdmin(): Promise<AuthResult> {
  const session = await getSession();

  if (!session) return unauthenticated;
  if (!isAdmin(session.user.role)) return adminRequired;

  return { ok: true, session };
}

/**
 * Whether this role reaches the administrator's areas.
 *
 * A named predicate instead of `role === "ADMIN"` at each call site: the rule is
 * one place, so a third role cannot be added by widening a `!==` comparison
 * somewhere else.
 */
export function isAdmin(role: Role): boolean {
  return role === "ADMIN";
}
