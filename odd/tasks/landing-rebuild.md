# Landing rebuild — fresh start

Branch `feat/landing-rebuild`, cut from `main` at `ef64a89`. Three earlier attempts are kept only as
tags, not as branches: `archive/landing-art-direction-v1` (chaptered editorial, rejected),
`archive/landing-redesign-v2` (graphite and cobalt, rejected), `archive/landing-redesign-v3` (hallmark
Halftone, two sections done before the reset). Nothing from them is on this branch.

## The one requirement that is fixed

The page's structure, in this order, with these jobs:

1. Header — logo, links, search bar.
2. Hero — sells.
3. Últimos ingresos — a slide.
4. A simple form — good UX — inviting the visitor to leave their data to reserve a car, to ask for a car
   they cannot see, or to ask about financing.
5. How we work.
6. Google reviews.
7. Reels with our clients.
8. Our location, with a map.
9. Social networks.
10. FAQs.
11. Footer.

## What the owner lifted (2026-12-04, verbatim)

«eliminemos mis restricciones explicitas que dije en el prompt, globals.css solo contiene variables de
entorno de shadcn ui que solo se utilizaran en el path /admin, lo demas lo dejamos libre para utilizar el
criterio de los skills».

So: no token-only rule, no single-hue palette, no "components must come from `src/components/ui`", no
one-accent rule, no ban on bespoke radius, shadows, colour fields or typography. The landing's visual
system is whatever the chosen skill's direction says it is. Two things from the old plan that are
superseded and must not be treated as binding: S8 of `odd/tasks/landing.md` (tokens only) and the hue
265.88 palette discipline.

## What still binds

- **The structure above.** It is the newest explicit requirement.
- **No invented facts**: no invented price, quote, review, logo or business claim. Real stock data comes
  from the database.
- **No comments in code** (a separate standing rule, never revoked). If it should also be lifted, say so
  in the log first.
- **The owner's dev server on :3000 is never restarted, stopped or competed with.** Verify over HTTP.

## Task 1 — split the stylesheets (do this first, nothing else will be clean without it)

`src/app/globals.css` must hold only the shadcn variables that `/admin` uses. Today `src/app/layout.tsx`
imports it for the whole app, so every public route inherits it. Steps:

1. Move the import out of the root layout and into the admin surface's layout, so the shadcn palette
   reaches `/admin/**` and nothing else.
2. Give the public routes their own stylesheet (the landing's), imported by the public layout or the
   landing page. This is where the new design's variables, faces and rules live, and it is free.
3. Update `src/__tests__/palette-source.test.ts`: it asserts `globals.css` is the only source of colour,
   and that no second stylesheet exists. Keep its real intent (a mapped colour must not silently compile
   to nothing) and drop the assertions the split invalidates.
4. Keep `/catalogo` and `/autos/<slug>` rendering correctly through whichever stylesheet they end up on,
   and run their page tests.

## The rest of the tasks

| ID  | Section          | Notes                                                                               |
| --- | ---------------- | ----------------------------------------------------------------------------------- |
| T2  | Header           | logo, links, search; the surfaces it shares with the catalogue and the vehicle page |
| T3  | Hero             | sells; `public/hero.jpg` with `public/placeholder.webp` as the always-fallback      |
| T4  | Últimos ingresos | a slide of the newest units, with their real prices                                 |
| T5  | The form         | one simple form, three intents; it files a `Lead` through `/api/leads`              |
| T6  | How we work      | the trade-in, the financing, the paperwork                                          |
| T7  | Google reviews   | curated quotes, aggregate from the published rows                                   |
| T8  | Client reels     | vertical frames; there is no client footage in the repo                             |
| T9  | Location         | address, hours, map on request                                                      |
| T10 | Networks         | only the profiles the site carries                                                  |
| T11 | FAQs             | native disclosure, and the `FAQPage` data                                           |
| T12 | Footer           | the close                                                                           |

## Choosing the design authority

The owner asked for the skills' own criteria, so pick one authority and let it decide the look; do not
average three. Available and compatible with a landing page:

- `hallmark` — deals a theme from its library, has a Floor and a `slop-lint` that fails a build. It says
  it is for new pages and for `redesign <path>` only when named: this rebuild counts as a new page, but
  record the reading in the log.
- `design-taste-frontend` — deals three directions from a 247-site study, with `inspect.mjs` as a meter.
- `scroll-craft` — cinematic, layer-heavy, needs footage it does not have here.
- `impeccable` — `init`/`document`/`critique`/`polish`/`audit`; best as the gate after the look is set.

**The trap found in rounds one to three**: `design-taste-frontend` only penalises ornament and never
rewards substance, so optimising its meter produces a thin page — its own text warns about exactly that.
Whatever authority is chosen, the substance has to be added deliberately: scale, colour fields, and real
pictures beyond the fold.

## Material that exists

- `public/hero.jpg` (1920×1080, a photograph of the showroom interior), `public/hero.webp`,
  `public/placeholder.webp` (the fallback).
- 18 units in the seed, each with a Cloudinary image key; 8 brands.
- No footage, no client photography, no `KIE_AI_API_KEY` (so no generated imagery).
- Six curated review quotes in `src/lib/reviews/curated.ts`; six FAQs in `src/lib/faqs/curated.ts`.

## How to verify

- Tests and types: focused `pnpm vitest run <files>`, `pnpm exec tsc --noEmit`, `pnpm format:check`.
- The running site: `http://localhost:3000` (the owner's). Never start, stop or kill it.
- `playwright-cli` writes its logs into the current directory: run it from `/tmp` with
  `/home/charly06arg/Desktop/Dev/work/car-hub/node_modules/.bin/playwright-cli` so `next dev` does not
  rebuild on every write.
- A dev-server caveat learned the hard way: when the CLI writes inside the repo, the recompile reloads
  the page, which writes the next log, and the inspector then measures a page that never hydrates.

## Log

- **L1** (user, verbatim) — «no me agrada, probemos rediseñar utilizando otros skills, podemos comenzar
  desde cero en cuanto a UX/UI y paleta de colores, lo importante es que la estructura sea la siguiente:
  Header con logo, enlaces y barra de busqueda + Hero Section que venda + Ultimos Ingresos en slide +
  seccion con Form sencillo para una buena UX invitando a que el visitante deje sus datos por si quiere
  reservar un auto o esta buscando otro auto que no ve o consulta por financiacion, etc + Seccion que
  muestra como trabajamos + sección de Reseñas de Google + sección de reels con nuestros clientes +
  sección Nuestra Ubicación con mapa + sección de Redes Sociales + sección de Faqs + sección Footer».
- **L2** (user, verbatim) — «creemos una una rama y eliminemos v2 y v3 del redesign, eliminemos mis
  restricciones explicitas que dije en el prompt, globals.css solo contiene variables de entorno de
  shadcn ui que solo se utilizaran en el path /admin, lo demas lo dejamos libre para utilizar el criterio
  de los skills. Prepara todo para que iniciemos en otra sesion con un nuevo contexto».
