import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { twoFactor } from "better-auth/plugins";
import { after } from "next/server";

import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email/send";
import { resetPasswordEmail, verifyEmailTemplate } from "@/lib/email/templates";

/**
 * The single better-auth instance.
 *
 * Deliberate choices worth naming:
 *
 * 1. `session.expiresIn` is one hour, matching the hand-rolled session it
 *    replaces. The 56 call sites read `session.expires` and assume that window.
 * 2. Inactive accounts are blocked in a `databaseHooks.session.create.before`
 *    hook instead of at the login endpoint. better-auth has no notion of
 *    `isActive`, so without this an admin-disabled user could still obtain a
 *    session; aborting session creation keeps the old guarantee that a
 *    deactivated account cannot stay signed in.
 * 3. `backgroundTasks.handler` routes better-auth's deferred work through
 *    Next's `after()`. By default better-auth *awaits* the reset email inside
 *    the request, which would make a known address answer measurably slower
 *    than an unknown one -- the timing oracle `request-password-reset` works
 *    hard to avoid elsewhere.
 * 4. `revokeSessionsOnPasswordReset` is on because a password change has to
 *    invalidate whatever session an attacker may already hold.
 * 5. Sign-up is closed (S9). The panel is private and there is no "pending"
 *    account any more (S4 removed onboarding), so no visitor may create one:
 *    `emailAndPassword.disableSignUp` below is what turns
 *    `POST /api/auth/sign-up/email` into a rejection. Accounts are provisioned
 *    by an administrator from the panel (`POST /api/users`), which writes
 *    through Prisma and is the one place a role is chosen — the seed creates a
 *    deployment's first administrator.
 */
export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  emailAndPassword: {
    enabled: true,
    // The hole S9 closes. Without this, better-auth serves
    // `POST /api/auth/sign-up/email` and whoever finds it gets an account; with
    // onboarding gone (S4) that account is no longer a harmless owner-less one
    // but a `COLLABORATOR` inside the catalogue. The panel's creation path
    // (`POST /api/users`) writes through Prisma and never reaches this
    // endpoint, so closing it does not change how an administrator adds the
    // next account.
    disableSignUp: true,
    // Sign-in is NOT gated on a verified address: `requireEmailVerification`
    // here is checked at **sign-in** for every account (better-auth's
    // `api/routes/sign-in.mjs`), so turning it on would lock out every account
    // that exists today -- starting with the seeded admin,
    // `emailVerified: false`. The verification mail is requested from the panel
    // instead (`POST /api/users/[id]/verify-email`), which is the only place a
    // new address enters the system now, so a mistyped one is still caught
    // before a password reset has to reach it.
    //
    // `admin1234` is 9 characters, so a minimum of 10 would make the seeded
    // admin uncreatable. 8 is better-auth's default and still stricter than
    // the 6 the project enforced before.
    minPasswordLength: 8,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      await sendEmail({
        to: user.email,
        ...resetPasswordEmail({ name: user.name, url }),
      });
    },
  },
  session: {
    expiresIn: 60 * 60,
    updateAge: 60 * 5,
  },
  emailVerification: {
    // Inert while sign-up is closed above: nothing creates a user through
    // better-auth any more, so this switch has no event to fire on. The
    // verification mail is requested from the panel instead
    // (`POST /api/users/[id]/verify-email`, which calls
    // `auth.api.sendVerificationEmail`), on this same template. Keeping the key
    // and the handler below is what leaves email verification working instead
    // of silently dropping it.
    sendOnSignUp: true,
    // Kept explicit at `false` as the recorded decision, with one caveat worth
    // knowing: for email + password, better-auth reads this key only for OAuth
    // providers. The switch that actually gates a password sign-in is
    // `emailAndPassword.requireEmailVerification` (see above), also off.
    requireEmailVerification: false,
    sendVerificationEmail: async ({ user, url }) => {
      await sendEmail({
        to: user.email,
        ...verifyEmailTemplate({ name: user.name, url }),
      });
    },
  },
  user: {
    additionalFields: {
      // Server-owned: `input: false` keeps a client from setting its own role
      // or reactivating itself through a request body. No endpoint here accepts
      // either field; the panel writes them through Prisma.
      role: {
        type: "string",
        required: false,
        defaultValue: "COLLABORATOR",
        input: false,
      },
      isActive: {
        type: "boolean",
        required: false,
        defaultValue: true,
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async () => {
          // Not a feature any more, and deliberately kept. Sign-up is disabled
          // above, so no reachable path creates a user through better-auth
          // today, and the admin-provisioned flow (`POST /api/users`) writes
          // through Prisma without ever reaching this hook.
          //
          // What it still buys: an account created here can only be the
          // restricted one. If a future flow opens a creation path, it cannot
          // hand out `ADMIN` — not from the payload (`input: false` above throws
          // a supplied `role`/`isActive` away, because better-auth would
          // otherwise reject them as not allowed) and not from a default, since
          // this hook replaces the default they fall back to. Escalation stays a
          // panel decision, and the panel sits behind `requireAdmin()`.
          return { data: { role: "COLLABORATOR", isActive: true } };
        },
      },
    },
    session: {
      create: {
        before: async (session) => {
          const user = await prisma.user.findUnique({
            where: { id: session.userId },
            select: { isActive: true },
          });

          if (!user?.isActive) return false;

          return { data: session };
        },
      },
    },
  },
  plugins: [
    // TOTP only. The plugin also supports email/SMS OTP, which would need a
    // `sendOTP` handler and a channel; TOTP needs neither.
    twoFactor({
      issuer: "Car Hub",
    }),
  ],
  advanced: {
    backgroundTasks: {
      handler: (promise) => {
        // Attach the rejection handler now: `after()` only defers the await,
        // it does not stop an unhandled rejection from surfacing.
        const settled = promise.catch((error) => {
          console.error("[AUTH] Background task failed:", error);
        });

        try {
          after(() => settled);
        } catch {
          // No request scope (a script or a test): run it detached instead.
          void settled;
        }
      },
    },
    database: {
      // The schema declares `@default(uuid())`; let better-auth produce the
      // same shape instead of its shorter default identifier.
      generateId: () => crypto.randomUUID(),
    },
  },
});
