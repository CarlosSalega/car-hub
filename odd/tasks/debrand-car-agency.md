# De-brand the `car-agency` base as Car Hub

This repository is a copy of a parallel project (`car-agency`). The target product is a
public website with a private admin panel, single tenant, role-based access. This feature
removes every trace of the previous project's identity; the single-tenant refactor is a
later feature.

## Specs

- **S1 — No trace of the previous identity.** No occurrence of `car-agency`, `car agency`,
  `caragency` or `Car Agency App` may remain in source, tests, configuration, package metadata
  or documentation. The one exception is this record, which quotes the request and has to name
  what was removed. User: «primero quitemos toda evidencia de car agency».
- **S2 — The product is called Car Hub.** Every place that names the product says
  `Car Hub`: document metadata (`PRODUCT.name`), transactional email header (`BRAND`),
  and the TOTP issuer shown by authenticator apps.
- **S3 — No git repository yet.** User: «todavia no vamos a inicializar un proyecto de
  git». No branch, no commit; the written record in this file is the only trail.
- **S4 — The Cloudinary folder is configuration, not a literal.** It is read from
  `CLOUDINARY_FOLDER` with a neutral default (`car-hub`), so an environment that already
  holds assets under another folder sets the variable instead of editing code. The
  orphan sweep stays dry-run by default. User: «Hacerla configurable por env con default
  neutral».
- **S5 — The README describes this project.** Public site plus private admin panel,
  single tenant with roles; no multi-tenant SaaS positioning, no links to files that do
  not exist. User: «Reescribir README para el proyecto nuevo».
- **S6 — Tests stay green** and the suite gains a guard that fails if the previous
  identity comes back.

## Tasks

| ID  | Specs | Route  | Commit                        |
| --- | ----- | ------ | ----------------------------- |
| T1  | S1-S2 | inline | n/a — no git (S3)             |
| T2  | S4    | inline | n/a — no git (S3), test-first |
| T3  | S1    | inline | n/a — no git (S3)             |
| T4  | S1    | inline | n/a — no git (S3)             |
| T5  | S5    | inline | n/a — no git (S3)             |
| T6  | S6    | inline | n/a — no git (S3)             |
| T7  | S1-S6 | inline | n/a — no git (S3)             |

- **T1** — Replace the product identity: `src/site/product.ts` (`PRODUCT.name`,
  description), `src/lib/email/templates.ts` (`BRAND`), `src/lib/auth/server.ts` (TOTP
  issuer), `package.json` (`name`).
- **T2** — `src/lib/images/cloudinary-config.ts`: folder from `CLOUDINARY_FOLDER`,
  default `car-hub`, surrounding slashes stripped so `/` never means the account root; update the
  `orphan-sweep.ts` comments that used the old literal. Test first: env set wins, empty and
  slash-only fall back to the default.
- **T3** — Neutralise fixtures: `@caragency.com` → `@example.com`, and the
  `car-agency-app/...` storage keys → `car-hub/...`.
- **T4** — Drop the "extracted from `car-agency-app`" provenance lines in
  `src/modules/image-uploads/AGENTS.md` and `docs/architecture.md`.
- **T5** — Rewrite `README.md` for Car Hub.
- **T6** — Add the regression guard (S6) sweeping the repository for the old identity.
- **T7** — Verify: `pnpm test`, `pnpm lint`, `pnpm format:check`, `pnpm exec tsc --noEmit`.

## Log

- **L1** (user, verbatim) — «este proyecto será una pagina web pública con panel de
  administracion privado, la idea es que sea single tenant con acceso por roles,
  actualmente es una base de otro proyecto en paralelo que tengo llamado car-agency,
  primero quitemos toda evidencia de car agency. Lee el proyecto para que tengas mas
  contexto»
- **L2** — Decisions taken with the user: identity is `Car Hub`; no git repository for
  now; the Cloudinary folder becomes env-configurable with a neutral default; the README
  is rewritten for the new project.
- **L3** — `.env` and `.env.example` are outside this change: the environment file holds
  the deployment's own identity (`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_INSTAGRAM_URL`,
  `CLOUDINARY_UPLOAD_PRESET`) and only the owner can decide those values. The code change
  does not require editing them because the folder default is neutral.
- **L4** — Shipped: T1-T6. Evidence: `src/lib/images/__tests__/cloudinary-config.test.ts`
  observed RED (folder still `car-agency-app`) then GREEN 4/4; the guard
  `src/__tests__/previous-identity.test.ts` passes 3/3 and proves its own matcher; the
  repository sweep reports only this record. T7 gate result recorded below.
- **L5** — The `scripts/` tree that `package.json` names (orphan sweep CLI, publications, job
  drain, token rotation) is absent from this copy. Not branding: left untouched and stated as
  a gap in the README.
- **L6** — T7 evidence. `pnpm format:check` passes. `pnpm test`: 115 files, 1021 passed,
  2 skipped. `pnpm exec tsc --noEmit` passes **after** `pnpm exec next typegen`: without it,
  `next-env.d.ts` imports `.next/dev/types/*` and every route file fails on the generated
  `PageProps`/`LayoutProps` globals — an environment gap, not a code error. `pnpm lint` fails on
  5 `@typescript-eslint/no-explicit-any` errors in files this change never opened
  (`src/components/form/form-field.tsx:10`, `src/components/login-form.tsx:45`,
  `src/components/models-config.tsx:183`, `src/components/users/user-form-dialog.tsx:140`,
  `src/lib/cache/cache-key.ts:1`), plus 25 warnings. Left as found: fixing them would widen this
  change into unrelated components. Two lint errors that were mine (a local named `module` in
  the new Cloudinary test) were renamed to `loaded`.
- **L7** — Incidental: `src/modules/image-uploads/README.md` already failed `format:check` on a
  trailing space in a heading. Formatted; whitespace only.
- **L8** — Independent verifier (`Risk: item 1`) returned findings; all of them are fixed or
  stated:
  - **Fixed:** a folder of `/` (or a value with a leading slash) passed straight through to the
    SDK, which is the account-root hazard item 1 names. `resolveUploadFolder` now strips
    surrounding slashes and falls back to the default when nothing is left; two tests pin it
    (`folderWith("/")` and `folderWith("/mi-cuenta/")`).
  - **Fixed:** the guard skipped any directory _named_ `odd` or `generated`, so a future
    `src/lib/odd/` would have been invisible. Skips are now exact paths, and the extension
    allowlist covers `.svg`, `.sql`, `.sh`, `.bash`, `.toml`, `.xml`, `.csv`, `.graphql`, `.npmrc`.
  - **Fixed:** three false README claims. There _is_ a `.git` directory (zero commits, `master`
    unborn, no reflog — created by environment tooling, not by a decision to version this work);
    the orphan sweep has no CLI in this copy; and the missing-`scripts` list omitted
    `sync:deployment` and `remove-comments`.
  - **Stated, not fixed:** `prisma/migrations/` is empty. That is consistent with the documented
    `db:push` flow, and reconstructing the previous project's migration history is the owner's
    call, not part of removing a name.
- **L9** — Native review cannot take this candidate: `gentle_review` assess returned
  `changedPaths: 0` with `untracked files require an explicit declaration`, because the workspace
  has an unborn repository and no tracked baseline. It is recorded as unavailable, not as a pass;
  the independent verifier ran instead, as the risk plan required.
- **L10** — T7 final gate, after the verifier's fixes: `pnpm format:check` passes;
  `pnpm exec tsc --noEmit` passes (after `next typegen`); `pnpm test` reports 115 files,
  **1023 passed, 2 skipped** (the two extra tests are the slash-normalisation cases); `pnpm lint`
  reports **5 errors and 25 warnings, all in files this change never opened** (the five
  `no-explicit-any` sites listed in L6). Two lint errors that were mine are gone. Nothing in the
  change is left unverified: the item-1 hazard is pinned by a test now, not by a comment.
