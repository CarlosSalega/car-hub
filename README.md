# Car Hub

A **public website with a private admin panel**. One site per deployment: visitors read `/`,
`/catalogo` and the vehicle pages; staff sign in to `/admin` and manage what the site publishes.
Access is controlled by role.

## What it is

- **Public site** at the root: catalogue with filters by make, model, year, price and fuel, a
  vehicle page with a gallery, `AutoDealer` structured data, and WhatsApp lead capture.
- **Private panel** at `/admin`: vehicles, brands and models, sellers, inquiries with channel
  attribution, reviews, links, users and site configuration.
- **Accounts are provisioned, not registered.** `/signup` does not exist and better-auth's
  sign-up endpoint is disabled: the seed creates the first administrator, and an administrator
  creates the rest from `/admin/users`.
- **Image pipeline**: uploads with identity, validation and ownership guards, behind a provider
  port (`src/modules/image-uploads/`), and the orphan-sweep logic that plans deletions.
- **MercadoLibre publishing**: a durable job queue, encrypted tokens, and handlers to publish,
  update price, pause and close.

## Stack

|           |                                                |
| --------- | ---------------------------------------------- |
| Framework | Next.js 16 (App Router, RSC, Turbopack, proxy) |
| Data      | PostgreSQL + Prisma 7                          |
| Auth      | better-auth (sessions, roles, 2FA)             |
| UI        | React 19, Tailwind CSS 4, Base UI              |
| Images    | Cloudinary, behind a port of its own           |
| Email     | Resend                                         |
| Tests     | Vitest                                         |

## Roles

| Role           | Sees                                                        |
| -------------- | ----------------------------------------------------------- |
| `ADMIN`        | Everything: inquiries, reviews, users and configuration too |
| `COLLABORATOR` | Panel, vehicles and its own security                        |

The rule lives in one table, `src/data/admin-navigation.ts`, and the API enforces the same split:
`requireAdmin()` for inquiries, reviews, users and configuration; `requireSession()` for the
catalogue.

## Running it

You need PostgreSQL, a Cloudinary account, and a filled-in environment file. `.env.example`
documents every variable; copy it to `.env` and fill in the values.

```bash
pnpm install
pnpm db:push     # apply the schema (no migration history: the schema is pushed)
pnpm db:seed     # creates the Site row: catalogue, one administrator, no reviews
pnpm dev
```

Then sign in at `/admin` with `admin@example.com` / `admin1234`. **That credential is for
development only**: a real deployment changes it and creates its own staff.

### Configuration that matters

| Variable                                                                           | Why                                                                                                                                                                                                                                                                                                                               |
| ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                                                                     | Postgres connection                                                                                                                                                                                                                                                                                                               |
| `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`                                            | Session signing and the absolute URL in verification links                                                                                                                                                                                                                                                                        |
| `NEXT_PUBLIC_SITE_URL`                                                             | Public origin: canonical tags, sitemap, JSON-LD                                                                                                                                                                                                                                                                                   |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Image provider                                                                                                                                                                                                                                                                                                                    |
| `CLOUDINARY_FOLDER`                                                                | Folder new uploads land in. Defaults to `car-hub`, and surrounding slashes are stripped, so a value of `/` falls back to the default. **Set it before switching folders on an account that already holds assets**: the sweep compares against the configured folder, and a different one makes every earlier asset look deletable |
| `RESEND_API_KEY`, `RESEND_FROM_EMAIL`                                              | Transactional email; when absent, sending is skipped instead of failing                                                                                                                                                                                                                                                           |

`IMAGE_PROVIDER` selects the image backend (`cloudinary` by default); `NEXT_PUBLIC_IMAGE_CDN`
and `S3_PUBLIC_BASE_URL` are read by the image route. There is no site selector: the site is the
`Site` row.

## Commands

| Command                           | What it does                                       |
| --------------------------------- | -------------------------------------------------- |
| `pnpm dev` / `pnpm build`         | Development server / production build              |
| `pnpm test` / `pnpm test:changed` | The full suite / only what recent changes affect   |
| `pnpm lint` / `pnpm check`        | ESLint / format check plus lint                    |
| `pnpm db:push` / `pnpm db:seed`   | Apply the schema / load the demo dataset           |
| `pnpm db:studio`                  | Prisma Studio                                      |
| `pnpm test:contract`              | Live Cloudinary contract suite (needs credentials) |

The `scripts/` folder referenced by several `package.json` entries (`sweep:orphans`, `publications`,
`drain:jobs`, `rotate:tokens`, `sync:deployment`, `remove-comments`) **is not in this copy yet**;
those scripts do not run today. The library code behind them does, and its tests cover it.

## How it is built

**The site is one row, read once per request.** `src/lib/site/current.ts` reads the single `Site`
row and caches it for the request; identity, contact details, colours and assets come from that
row, and `src/site/` supplies only the contract, the theme and the assets that ship with the code.
There is no tenant, no slug and no per-URL resolution: a page cannot render somebody else's name
because there is nobody else.

**Paths are root-relative and generated by one module.** `src/site/paths.ts` returns `""` as the
base and prefixes everything else, so a canonical tag, a JSON-LD `url` or a card link cannot
disagree about where the site lives.

**Accounts are provisioned.** Public sign-up is disabled in `src/lib/auth/server.ts`; the seed
creates the first administrator and `/admin/users` creates the rest. The panel is private by
construction, not by an onboarding gate.

**Modules are not packaged too early.** Extract inside the repository while there is one consumer,
and promote to a package the day a second project imports it. `src/modules/image-uploads/` is the
worked example: a three-method port, pure guards, thin adapters, and a test that fails if it ever
imports the application. Its own `AGENTS.md` lists the invariants.

## Where to read

| File                                  | What is in it                                                          |
| ------------------------------------- | ---------------------------------------------------------------------- |
| `odd/tasks/`                          | A record per decision: specs, discarded alternatives, and why          |
| `src/modules/image-uploads/AGENTS.md` | The image module's invariants and where it may be used                 |
| `src/site/`                           | The identity contract, the theme and the paths every URL is built from |

## Known gaps in this copy

- **No history.** A `.git` directory exists but has zero commits (created by environment tooling,
  not by a decision to version this work), so there is no branch and no diff to review against.
- **The schema has no migration history.** `prisma/migrations/` is empty and the schema is pushed
  with `db:push`. The single-tenant schema replaced the multi-tenant one, so a database created
  before that change has to be reset and reseeded.
- `.env` still carries the previous project's deployment values (site URL, social handle, upload
  preset). They are the owner's to replace, and nothing in the code depends on them.
- The demo photos under `public/autos/` are **not versioned**: they are stock
  images the seed reads from disk (`prisma/seed.ts`) to upload to Cloudinary, so a
  fresh clone seeds placeholders until that folder is restored.
- Five pre-existing `no-explicit-any` lint errors remain in untouched files
  (`src/components/form/form-field.tsx`, `src/components/login-form.tsx`,
  `src/components/models-config.tsx`, `src/components/users/user-form-dialog.tsx`,
  `src/lib/cache/cache-key.ts`).

## License

MIT — see [`LICENSE`](LICENSE). The images under `public/autos/` are stock photographs and are
**not** covered by this license: they keep the terms they came with.
