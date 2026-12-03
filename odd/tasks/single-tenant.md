# Convert the base to single tenant

The product is one website with a private admin panel: one site per deployment, access by
role. The code inherited a multi-tenant SaaS (many dealerships, public site at `/{slug}`,
every write scoped to the caller's tenant row). This feature removes the multi-tenant
machinery instead of leaving it dormant.

## Specs

- **S1 — One site, at the root.** The public site is `/`, with the catalogue at `/catalogo` and
  a vehicle at `/autos/[slug]`. `/{slug}` stops existing; no prefix stands in for a tenant.
- **S2 — `Tenant` survives as configuration, one row.** The table, its columns and its seed
  stay; the row is the site's identity (name, contact, address, colours, logo). It is resolved
  once, not per URL segment.
- **S3 — Two roles, no platform tier.** `ADMIN` is the site administrator with full access;
  `COLLABORATOR` is the restricted role. `OWNER` disappears, and with it the idea of staff that
  sees every tenant.
- **S4 — Onboarding is gone.** No `/onboarding` route, no wizard, no onboarding API, no
  "create your dealership" flow. The site exists; an admin edits it from the panel.
- **S5 — No tenant resolution by URL.** No `[tenant]` segment, no slug lookup, no
  "404 for an unknown slug" rule, no per-tenant `generateStaticParams`, no tenant prefix in
  any generated link, email, canonical URL or admin href.
- **S6 — `SITE_SLUG` is no longer a build input.** The site does not choose among packages by
  environment variable; whatever `src/site/` still holds must be justified by the single site.
- **S7 — Behaviour that is not tenancy survives.** Catalogue filters, vehicle pages, leads,
  reviews, images, MercadoLibre, 2FA and the admin's other screens keep working, and their
  tests keep passing or are rewritten to the new shape without losing what they asserted.
- **S8 — The gate stays green** for what this change touches: `format:check`, `tsc --noEmit`
  (after `next typegen`), and the suite, with only the pre-existing lint errors left.
- **S9 — Public self-registration does not grant access.** With onboarding gone there is no
  "pending" state left: before this change a fresh sign-up created an `OWNER` with no tenant and
  therefore no reach, and the new shape would have made every sign-up a `COLLABORATOR` who can
  edit the catalogue. The panel is private, so accounts are created by an administrator (and the
  seed creates the first one); `/signup` stops existing.

## Tasks

| ID  | Specs     | Route  | Commit            |
| --- | --------- | ------ | ----------------- |
| T1  | S2, S6    | writer | n/a — no git (L3) |
| T2  | S1, S3-S5 | writer | n/a — no git (L3) |
| T3  | S9        | writer | n/a — no git (L3) |
| T4  | S7        | writer | n/a — no git (L3) |
| T5  | S8        | parent | n/a — no git (L3) |

- **T1 — Foundation.** `prisma/schema.prisma`, `prisma/seed*.ts`, `prisma/seed/**`, the new
  `src/lib/site/**`, the reduced `src/site/**`, the new `src/lib/auth/scope.ts`, and deletion of
  the tenant modules. Spec: `odd/tasks/single-tenant.md`, T1, S2 and S6.
- **T2 — Apply the seam.** Every call site: public routes, admin pages, API routes, onboarding
  removal, sitemap, links. Spec: `odd/tasks/single-tenant.md`, T2, S1 and S3-S5.
- **T3 — Close the sign-up hole.** Spec: `odd/tasks/single-tenant.md`, T3, S9.
- **T4 — Tests.** Rewrite the tenant-pinned suite to the new shape without losing what it
  asserted. Spec: `odd/tasks/single-tenant.md`, T4, S7.
- **T5 — Gate.** `format:check`, `tsc --noEmit` after `next typegen`, the whole suite, lint.

Dependencies are real, not stylistic: T2 cannot compile before T1 defines the seam, and T3
asserts the shape T2 produces. They run in order, one writer at a time.

## Target shape

This is the contract every task implements. It is written before the first edit because the
whole change is judged against it.

### Data model

- `model Site` replaces `model Tenant`. It keeps every identity/config column (`name`,
  `description`, `phone`, `whatsappPhone`, `email`, `addressStreet`, `addressCity`, `geoLat`,
  `geoLng`, `mapsUrl`, `instagramUrl`, `reviewUrl`, `hours`, `brand`, `brandForeground`,
  `logoPath`, `heroPath`, timestamps) and its `id`. It **drops** `slug`, `status` and the back
  relations: nothing points at it with a foreign key, because there is only one row.
- The `TenantStatus` enum disappears.
- `Role` becomes `ADMIN | COLLABORATOR`. `OWNER` disappears: with one site, the person who owns
  it is the administrator.
- `tenantId` and its relation/index disappear from `Brand`, `Model`, `Seller`, `Car`,
  `ImageUpload`, `Log`, `Visit`, `LinkTreeLink`, `Lead`, `ChannelAccount`, `Publication`,
  `Review`, and from `User`.
- Composite uniques collapse to what is unique in one catalogue:
  `Brand.name`, `Model @@unique([name, brandId])`, `Seller.phone`, `Seller @@unique([email])`,
  `Car.slug`, `Car.patent`, `LinkTreeLink @@unique([category, sortOrder])`,
  `ChannelAccount @@unique([channel, remoteUserId])`.
- The data effect is a reset: the schema is applied with `db:push` and reloaded with `db:seed`.
  **Nobody runs a destructive database command without the owner asking for it**; the migration
  is documented, not executed by this feature.

### Site seam

- `src/lib/site/current.ts`: `getSite()` reads the single row (`findFirst`) and is cached per
  request; `getSiteDefinition()` returns the `SiteDefinition` the renderers already consume.
- `src/lib/tenants/tenant-site.ts` becomes `src/lib/site/site-definition.ts` (mapper renamed
  `toSiteDefinition`); `brand-palette.ts` moves with it.
- Deleted: `src/lib/tenants/public-tenant.ts`, `onboarding.ts`, `slug.ts`, `context.ts`,
  `src/lib/auth/tenant-scope.ts`, `src/site/active.ts`, `src/site/registry.ts`.
- `src/site/paths.ts`: the base path is empty, so `siteBasePath()` returns `""` and
  `sitePath(p)` returns `"/" + p`. Every generated URL, canonical tag, JSON-LD `url` and
  admin href goes through it — no `/{slug}` anywhere.
- `src/site/compose.ts` composes the row with the environment overrides; `SITE_SLUG` and the
  `next.config.mjs` inlining are removed. `src/site/demo/` keeps what is genuinely asset and
  theme (CSS, files, seed pack); the build-time `activeSite` identity reads are replaced by the
  row.

### Authorization

- `src/lib/auth/scope.ts` replaces the scope helper. Exports `requireSession()` (401 when
  anonymous), `requireAdmin()` (403 for `COLLABORATOR`), and `currentUser()`.
- The permission contract is preserved exactly as `src/data/admin-navigation.ts` encodes it:
  **`ADMIN` sees everything**; **`COLLABORATOR` sees Panel, Vehículos and Seguridad**, and
  cannot reach leads, reviews, users or configuration.
- No filter is scoped by a tenant id because there is no second one to filter out. Reads and
  writes touch the tables directly; writes stop stamping a tenant id.

### Routes

- `src/app/[tenant]/page.tsx` becomes the public landing at `src/app/(public)/page.tsx`;
  `catalogo/page.tsx` and `autos/[slug]/page.tsx` move with it. `[tenant]/layout.tsx`'s brand
  variables move to the root layout, and `data-tenant` becomes `data-site`.
- Deleted: `src/app/page.tsx` (the product landing), `src/app/(landing)/**`,
  `src/components/product/**`, `src/app/onboarding/**`, `src/app/api/onboarding/**`,
  `src/components/onboarding/**`.
- `sitemap.ts` lists `/`, `/catalogo` and every `/autos/{slug}`.
- `leads/route.ts` stays the one public writer: it resolves the car by `slug` and files the
  lead without any tenant resolution.
- `proxy.ts` needs no change beyond what the moved public paths imply.

## Log

- **L1** (user, verbatim) — «ahora en el codigo, eliminemos lo que sea multi tenant y dejemos en
  single tenant ya que esta base traia el multi tenant»
- **L2** — Decisions taken with the user before planning:
  - Public site at the root (`/`, `/catalogo`, `/autos/[slug]`); the product landing at `/`
    disappears with the tenant prefix.
  - The `Tenant` table stays as configuration with a single row; the slug resolver dies, the row
    does not.
  - Roles collapse to `ADMIN` and `COLLABORATOR`; the platform tier (`ADMIN` as staff over every
    tenant) and `OWNER` disappear.
  - `/onboarding` and its wizard are removed: there is nothing to register.
- **L3** — Constraint from the previous feature: the repository has an unborn `.git` (zero
  commits), so native review cannot take a candidate and no work-unit commits are possible. The
  ODD record is the only trail; the change must therefore be kept reviewable by decomposition,
  not only by diff. A full snapshot of the tree was taken before the first edit:
  `/tmp/car-hub-before-single-tenant-123041.tgz`.
- **L4** — User chose the deep option: no `tenantId` on any model, composite uniques collapsed to
  simple ones, `Tenant` renamed `Site`. The consequence is a schema reset (`db:push` + `db:seed`),
  documented and never executed by the agent: the database is the owner's.
- **L5** — T1 (foundation, writer): `Site` model, `Role = ADMIN | COLLABORATOR`, `tenantId` gone
  from 13 models, `src/lib/site/current.ts` (`getSite` cached, `getSiteDefinition`),
  `src/lib/auth/scope.ts`, `SITE_SLUG` plumbing deleted, seed creates the one `Site` row.
  `prisma validate` clean; `tsc` left 202 errors at the call sites, by design.
- **L6** — T2 (apply the seam, writer): public site moved to `src/app/(public)/**` with the theme
  in the root layout, onboarding and the product landing deleted, panel reads the `Site` row,
  every API route moved to `requireAdmin()`/`requireSession()`, sitemap root-relative, leads
  resolves its car by `slug`. `tsc` errors outside test files: 0.
- **L7** — T3 (security, writer): the conversion introduced a privilege hole that the contract did
  not name. Removing onboarding removed the "pends until a tenant exists" state, so public
  `/signup` produced a `COLLABORATOR` able to edit the catalogue of a private panel. Sign-up is
  now disabled at better-auth (`emailAndPassword.disableSignUp`), the route and form are deleted,
  and the seed plus `/admin/users` are the only account paths. Recorded as S9.
- **L8** — T4 (tests, writer): 23 compile-broken and ~15 runtime-broken files repaired, subjects
  that no longer exist deleted with their reason, tenancy assertions re-aimed onto what survives,
  and the new rules pinned (site seam, role contract through a real route, root paths, lead with
  no site input, closed sign-up). `pnpm test`: 110 files, 971 passed, 2 skipped; `tsc` 0 errors.
- **L9** — T5 gate: `pnpm format:check` passes, `pnpm exec tsc --noEmit` exits 0, `pnpm test`
  110 files / 971 passed / 2 skipped, `pnpm lint` shows only the five pre-existing
  `no-explicit-any` errors in untouched files. README rewritten for the single-tenant product
  (root routes, two roles, provisioned accounts, no `SITE_SLUG`, the schema-reset requirement).
- **L10** — Independent verifier returned every spec as pass and one medium finding, now fixed:
  `SITE_MISSING_MESSAGE` pointed an operator at `pnpm db:seed` without saying that the seed runs
  `resetDatabase` first, so on a populated database the offered remedy would empty it. The message
  now names the reset and asks for a backup; the guard still keeps the seed out of production.
- **L11 — Residue, closed.** The `basePath` parameter is gone from `CarCard`, `CarGrid`,
  `FilterChip`, `CatalogFilterBar` and `CarJsonLdOptions`, and from both page callers; every URL
  is built by `sitePath()` from `@/site/paths`, so one module still owns the path shape.
  `inTenant()` is deleted (six call sites call `sitePath` directly). `dealershipPhoneSchema` and
  the helpers that existed only for it are gone, and the file — brand colours only — is renamed
  `validations/site.ts`. `lib/deploy/sync-deployment.ts` and its test are deleted: it planned
  per-dealership deployments and had no consumer. Six stale tenancy comments rewritten to the
  single site. `src/proxy.ts` no longer lists the route-less `/autos` (the `/autos/` prefix
  stays). RED was observed before the change (20 failing assertions on the removed shape) and
  GREEN after (21 passing).
- **L12** — Final gate after closing the residue: `pnpm format:check` passes,
  `pnpm exec tsc --noEmit` exits 0, `pnpm test` reports 110 files / **952 passed / 2 skipped**
  (the delta from 971 is explained: −19 for the deleted deploy suite, −3 for the phone-rule cases
  that no longer have a subject, +2 and +1 for the new filter-bar and grid URL assertions), and
  `pnpm lint` still shows only the five pre-existing `no-explicit-any` errors in untouched files.
- **L13** — Applying the schema to the owner's database, after the conversion. `prisma generate`
  rebuilt the client but the database still held the multi-tenant schema, so every page failed with
  "The table `public.Site` does not exist". Two outcomes:
  - Code: `getSite` now recognises the missing-table failure (`P2021`, or the driver's "does not
    exist in the current database") and throws `SITE_SCHEMA_MISSING_MESSAGE`, which names
    `pnpm db:push`; any other database error is rethrown untouched. Two tests pin both halves.
  - Database: `prisma db push --force-reset` is refused for AI agents unless
    `PRISMA_USER_CONSENT_FOR_DANGEROUS_AI_ACTION` carries the owner's exact consent text. The
    owner consented explicitly after being told the datasource is a hosted Prisma Postgres
    (`pooled.db.prisma.io`, database `postgres`), that the command destroys every table, and that
    it is development-only. Reset and `pnpm db:seed` then reported 1 user, 22 brands, 223 models,
    18/18 vehicles and 313 demo inquiries.
  - Verified end to end on a dev server at port 3100 (the owner's 3000 was left alone): `/` 200,
    `/admin/login` 200, zero Prisma errors in the server log, and the HTML carries the `Site`
    row's identity ("Autos Demo").
- **L14 — The login page that redirected to itself.** The owner reported an endless
  `GET /admin/login 200` in the dev log. Cause: `src/app/admin/layout.tsx` guarded every `/admin`
  path, recognised the login page by reading the `x-pathname` header the proxy injects, and
  redirected anything without a session to `/admin/login` — while the login page was a _child_ of
  that same layout, so "no session" meant "redirect to the page you are on". The repeated 200s are
  the RSC responses carrying the redirect, which is why no 307 appeared in the log.
  - Fix, structural: the gate and the shell moved to `src/app/admin/(panel)/layout.tsx`; `login/`
    is a sibling, so the page that asks for the session can never be wrapped by the check that
    requires one. `src/app/admin/layout.tsx` keeps the metadata and stays unable to redirect.
    Guard: `src/app/admin/__tests__/login-route-gate.test.ts` fails if the gate moves back up, if
    the panel layout stops guarding, or if a `login` route appears inside `(panel)`.
  - Verified on a clean build: `/admin` without a cookie → one 307 to the login; with a session →
    200 and the shell; `/admin/login` 200 with four requests in total, all of them the probe's.
  - Observed and not fixed, deliberately: with a session, `/admin/login` still renders the form
    instead of redirecting to the panel, even though the page calls `redirect("/admin")`. The
    awaited `headers()` in the segment layout did not change it, so the cause is not the one first
    suspected and no explanation is claimed here. It is cosmetic, it is not a loop, and inventing a
    mechanism in a comment would be worse than the gap.
- **L15** — Gate after L14: `format:check` passes, `tsc --noEmit` exits 0, `pnpm test` reports
  **111 files / 957 passed / 2 skipped**.

## The palette is the only source of colour (S10)

Owner's decision, verbatim: «no agregues variables de --brand, --primary de globals.css es el que
manda».

- **Palette.** Every accent token derives from `oklch(0.1884 0.0302 265.88)`: `:root` keeps that
  value as `--primary`, and the darker/lighter variants carry the same hue `265.88` (ring, accent,
  sidebar, charts). `--chart-3/4/5` stopped being red, yellow and cyan and became steps of the same
  ramp, bounded by contrast: the light ramp tops out at `0.62` (at `0.68` it drops to 2.90:1 on
  white) and the dark one bottoms out at `0.58` on the card at `0.2795`.
- **The per-deployment colour is gone.** `--brand` used to arrive in an inline style from the `Site`
  row, `demo/theme.css` shipped it, `@theme inline` mapped it, and 61 classes painted with it. The
  mapping had disappeared, so those classes generated nothing at all (measured: `bg-brand` computed
  `rgba(0, 0, 0, 0)`) and every accent was silently invisible. Now: 67 class usages rewritten to
  `primary`, `src/site/theme.css` and `src/site/demo/theme.css` deleted, the layout no longer
  injects colour, `SiteTheme` removed from the contract, `brand-palette.ts` and its validation
  deleted, and the `Site.brand` / `Site.brandForeground` columns dropped after an explicit consent
  (`prisma db push --accept-data-loss`, two columns, one row).
- **Semantic tokens completed.** `--success`, `--success-foreground`, `--success-muted`, `--info`,
  `--info-foreground`, `--warning`, `--warning-foreground` and `--destructive` had usages but no
  declaration in the active palette and no `@theme inline` mapping, so `bg-success`, `bg-info`,
  `bg-warning` and the foregrounds compiled to nothing. They now live in `:root` at a lightness that
  serves both jobs those classes do — as text on white and as a fill with white text: success 4.55:1,
  info 5.54:1, warning 4.91:1, destructive 5.35:1. `.dark` keeps the lighter versions with dark ink
  for the future toggle.
- **Guards.** `src/__tests__/palette-source.test.ts`: every `--chart-*` uses hue `265.88`, every
  semantic token is declared _and_ mapped, no `--brand` exists, no component paints with a
  `*-brand` utility, and no per-deployment stylesheet exists. Comments are stripped before matching
  so the file may explain the trap it guards.

## Remaining, declared

- `siteBasePath()` still exists in `src/site/paths.ts` and is still tested; with the residue gone
  it has no production consumer. It is the companion of `sitePath` and its test pins the empty
  base, so it stays until something decides otherwise.
- `package.json`'s `sync:deployment` entry now points at a CLI that does not exist and a library
  that was deleted. The whole `scripts/` tree is absent from this copy; the README documents it.
