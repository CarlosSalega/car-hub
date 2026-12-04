- **L14** (evidence, slice boundary) — T2 is one commit on `feat/landing-rebuild`: the two scaffolded
  stylesheets, the masthead and its skeleton twin, the shared search form, the layout's fonts and the
  guard, so the slice can be read and reverted as a unit. No part of T3 is in it. Slice boundaries are
  named, never hashed: an amend rewrites the sha and a stale hash in this document has already misled one
  verifier.
- **L13** (open, unchanged) — Still owed: the `--render` tier of sloplint and the HTTP pass, both blocked
  on the owner's dev server, and the 48 FAIL / 9 REFLEX that sloplint reports on the pre-existing palette
  block in `public.css`. Those findings are literal `oklch()` values that `palette-source.test.ts` and L3
  require, so they are a design decision about the old block, not T2 debt.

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

**Status** — done in one slice (both sheets, the public layout, the layout imports, the moved loading
fallback, the 404's scope, and three guards). No part of T2 is in it, and the HTTP pass L5 owes is the
only check still open; the slice boundary is that commit, recorded in L7.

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
- **L3** (decision) — The public palette is declared on `[data-surface="public"]`, not on `:root`.
  Next.js never removes a stylesheet when navigating between routes, so two `:root` palettes would
  fight over the same variable names in an order decided by load time. Scoping each palette to its own
  subtree removes the question: the element carries the values its descendants read.
  `src/app/(public)/layout.tsx` (new) holds the attribute and paints `bg-background text-foreground
tracking-normal`, because `body` sits outside the scope.
  `src/app/globals.css` keeps its content untouched and is now imported by `admin/layout.tsx` and
  `(auth)/layout.tsx`. The auth screens are the product's own surface (they are what the reset and
  verification flows render, and they paint with shadcn tokens), so "the `/admin` path" is read as "the
  product surfaces"; no public route imports it.
- **L4** (decision) — `src/app/loading.tsx` stays in the root segment and imports no stylesheet: the
  sheet of the route being loaded paints it, and moving it into `(public)` would have changed what
  `admin/login` and the auth screens show while loading. `src/app/not-found.tsx` does import
  `public.css`, because an unmatched URL is wrapped by the root layout alone and would otherwise render
  unstyled. Fonts are deliberately not re-declared inside the public scope: next/font publishes hashed
  family names, and a literal `Afacad` there would shadow the real face for the whole subtree.
- **L5** (evidence) — T1: focused vitest green (`palette-source`, `landing-resilience`, the three
  `(public)` page suites, `product-chrome`, `dead-css-classes`, `site/package`), `tsc --noEmit` clean,
  prettier clean on `src` and `odd`. Both sheets were compiled in isolation through
  `@tailwindcss/postcss`: `public.css` emits `[data-surface="public"]` with the oklch palette and every
  probed utility resolves (`bg-primary`, `bg-muted`, `text-warning-foreground`, `shadow-md`,
  `animate-marquee`, `bg-sidebar`); `globals.css` still emits its palette at `:root`. Owed: the owner's
  dev server on `:3000` was down (connection refused) when T1 closed, so the HTTP pass over `/`,
  `/catalogo`, `/autos/<slug>`, `/admin/login` and a 404 has not run. `pnpm lint` cannot run in this
  checkout either — `eslint-plugin-react-hooks` is missing from `eslint-config-next` — which predates
  this task.
- **L6** (evidence, independent verifier) — The verifier rejected two assumptions from L4 and was
  right on both. A root-level `loading.tsx` wraps _nested_ layouts but not the layout of its own
  segment (this Next's `loading.md`), so while the fallback rendered, `(public)/layout.tsx` — the thing
  that carries `data-surface="public"` — had not rendered yet and the skeleton painted with no palette.
  And the 404 renders inside the root layout alone, so importing `public.css` gave it utilities but no
  values: `bg-background`, `text-primary`, `text-muted-foreground` and `bg-primary` computed invalid and
  the way-back button lost its fill. Fixed by moving the fallback to `src/app/(public)/loading.tsx`,
  where the public layout is its parent, and by wrapping the 404's section in `data-surface="public"`.
  `/admin/login` and the auth screens stop flashing a showroom skeleton, which was the wrong shape for
  them anyway; the panel keeps `(panel)/loading.tsx`. Two guards came out of it: any root-segment screen
  that paints with a token and does not declare the scope now fails `palette-source.test.ts`, and the
  `--primary` declaration is read from the light block only, so the unused `.dark` palette can no longer
  satisfy it.
- **L7** (evidence, slice boundary) — T1 is one commit on `feat/landing-rebuild`, cut from `main` at
  `ef64a89`: the palette split plus the verifier's fixes, in one reviewable unit so no bisect can land
  on the half-fixed state. No T2 work is in it.
- **L8** (decision, owner) — Design authority: **hallmark 2.0.0**, chosen by the owner after T1. Genre
  `editorial`, silently mapped (a consumer page, not a tool). `theme.mjs deal` returned Terrazzo,
  Hedgerow and Editorial, with `halftone` cleared because round three had already burned it; the pick is
  **Terrazzo** — `light/geometric-sans/warm`, off-white paper, wide Syne heads over Onest, JetBrains Mono
  for codes, rust as the one signal, hero posture Ledge, sample composition Sample Drawer. Deck:
  `used-car-dealership-argentina-real-057f·b0726825·2026-12-04·r0`.
  Reading of hallmark's own text, as the brief asked: it is for new pages and for `redesign <path>` only
  when named, and this rebuild is counted as a new page.
- **L9** (decision, owner) — The no-comments rule keeps binding everywhere except the Hallmark stamp:
  `src/styles/public.css` may carry the Floor-required stamp and critique line as its first non-empty
  lines, and nothing else in the repo may. Every `.ts`/`.tsx` stays comment-free.
- **L10** (constraint) — The scaffold's tokens and base stay scoped to `[data-surface="public"]`, the way
  L3 left the palette. Hallmark's Floor allows a declared theme block in place of `:root`, and this is
  that block; a `:root` palette would reintroduce the collision L3 removed.
- **L11** (evidence, T2) — The header is built in Terrazzo: tokens and base scaffolded by hallmark into
  `src/styles/tokens.css` and `src/styles/base.css`, scoped to `[data-surface="public"]` per L10, with the
  stamp and critique as the first two lines of `public.css` per L9. The masthead keeps the old geometry
  (wordmark row, then the nav row) so `ShowroomHeaderSkeleton` stays its honest twin: the `Site`'s own
  wordmark or name, a two-pixel ink rule, the three destinations that exist, and a search that submits
  `q` to `/catalogo`, which is what the catalogue already reads.
- **L12** (evidence, independent verifier, two rounds) — The first round blocked the commit on two real
  defects and one dead rule. The scaffold's image-slot rule (`[data-surface="public"] [data-slot]`) was
  unlayered and painted a wash over _every_ `data-slot` in the project — `Container`, `Button`, `Card`,
  `Input`, `Skeleton` — so the masthead interiors, the catalogue's filter buttons and the loading bars
  would have lost their colours on all three surfaces; it is now gated to `[data-slot]:has(> img)`.
  Seven scale keys (`--text-xs/lg/xl/2xl/3xl`, `--ease-out`, `--ease-in-out`) were emitted at `:root` by
  `@theme static` while `globals.css` emits its own values for the same names, which is the load-order
  collision L3 and L10 exist to prevent; they now live in the scoped block and are reached by cascade.
  `html { scroll-padding-top: var(--space-3xl) }` read a variable that only exists inside the scope, so
  it did nothing and is gone. `src/styles/__tests__/surface-scope.test.ts` now pins all three, 24 tests,
  each proved by reverting the fix and watching it fail; the guard also had a vacuous `:root` regex that
  Tailwind's `:root, :host` slipped past, found and fixed in the same round.
- **L15** (evidence, T2) — The rendered page found what no test could: the hero's primary action computed dark ink over its own navy fill, so "Ver los autos" was an empty-looking block. The cause was `src/styles/base.css:29`, `[data-surface="public"] a { color: inherit }`, **unlayered**, and an unlayered rule beats everything in `@layer utilities` — `.text-primary-foreground` was in the served CSS and lost. Third instance of the same class after the `[data-slot]` wash: the scaffold's element defaults fighting Tailwind. Every element default that sets colour, background, border or a text metric now lives in `@layer base`, where a utility wins by design; the surface's own paint stays unlayered as the owner of background and ink, with T1's wrapper classes left as a progressive fallback. Measured at 1280x800 before and after: CTA `color` `lab(7.78 1.59 -14.29)` → `lab(100 0 0)`, fill, header paper, 2px ink rule and `scrollWidth == innerWidth` unchanged. The guard now fails on any unlayered rule in `base.css` that paints, and pins one owner for the surface paint.
- **L16** (evidence, T3) — The hero is the Ledge posture: the showroom photograph spans the field as an inset card on the paper, the head sits under it — `Encontrá tu próximo auto` in Syne 700 at 64px, one sentence of real stock (`18 unidades publicadas: precio final y forma de pago a la vista.`) and one action into the catalogue. The carousel is gone; the newest units belong to T4. Measured in the browser at 1280x800: headline bottom 558, sentence 600, action 676, all under the fold, `scrollWidth == innerWidth`, the photograph `naturalWidth` 1920, the action's label paper on ink at about 17:1. At 375x812 the same three bottoms are 490/551/623 with no sideways scroll.
- **L17** (evidence) — `public/hero.jpg` was **not** in the working tree: the branch reset had dropped it and the material list above had gone stale. It was restored from `f0b4c6b` ("start round two and take the hero photograph"), the owner's own photograph of the showroom, 1920x1080. The fallback is the mechanism the project already had (`FALLBACK_IMAGE`, `/placeholder.webp`, the one `CarImage` uses) triggered on error, and a test now fails if the hero loses it. The image keeps its reserved box at every breakpoint, eager and high priority.
- **L18** (evidence, tests) — The two hero tests changed only where the structure genuinely changed: the LCP invariants (eager, high priority, async decode) are untouched, intrinsic dimensions moved to the photograph's real 1920x1080, the reserved box is now a fixed height per breakpoint instead of an aspect ratio, and a new case pins the fallback. `landing-page.test.tsx` now asserts the house photograph and that the hero reads no stock. sloplint reports one WARN, waived in `.hallmark/log.json` with its reason: it cannot follow the `h1` through `SectionIntro`'s `titleAs` prop, and the landing test pins the real `h1`.
- **L19** (evidence, slice boundary) — T3 is one commit: the hero component, the page's dropped stock read, the restored photograph, the two updated tests and this log. No part of T4 is in it.
- **L20** (evidence, T4) — Últimos ingresos is a Terrazzo slide: a native scroll-snap track (`x mandatory`) whose tiles take 78/46/30 % of the width so the next unit always shows, six tiles because the page's `STOCK_COUNT` is six, each an `ArrivalCard` with a 4:3 plate, the unit's title in Onest, a comma-joined meta (`2025, Nafta, 0 km`) and the real price in Syne through the project's `formatPrice` (`$ 39.500.000 ARS`, the seed row's 39.500.000). Two real `<button>` arrows move a page; they mount only after hydration, so with scripting off the six cards and their prices are in the HTML and the track scrolls natively. Measured at 1280x800: six tiles, `scroll-snap-type` x mandatory, tile 367px wide, two arrows with an accessible name, the hero's fold numbers unchanged (558/676), no sideways scroll, heading and price both computing to Syne.
- **L21** (decision, T4) — The brand marquee became a static band instead of an animation: it carried monospace, tracked capitals and middle-dot-joined names, which Floor 9 and 10 forbid, and the hero carries no brands above it, so removing it would have lost real links to `/catalogo?brand=…`. It now reads `Marcas del catálogo` in Onest, sentence case and untracked, on paper with two-pixel ink rules; `--animate-marquee` and its keyframes were left in `public.css` with no user and are gone.
- **L22** (evidence, slice boundary) — T4 is one commit: the card and the section, the band, the dropped keyframes, the three updated test files and this log. No part of T5 is in it.
- **L23** (evidence, T5) — One form, three intents, no schema change: the intent rides on the `Lead` the model already has — reserve sends `carId` and an empty message, "a car I cannot see" sends no `carId` and the visitor's raw text, financing sends the chosen `carId` and the same text prefixed `Financiación: `. `src/app/api/leads/route.ts` is untouched, so every current caller keeps its exact body and the server-side validation is the one that was already there; only the submission hook took two additive options. Verified in the browser with the keyboard alone: tabbing to the radios, arrows between them, Enter on consent and submit gives the confirmation in focus; an empty submission shows the errors, keeps what was typed and writes nothing. Rows left in the dev database (rebuilt by `db:seed`): one per intent, and none for the rejected attempt.
- **L24** (evidence, slice boundary) — T5 is one commit: the form and its hook, the section, the intent field, the three test files and this log. No part of T6 is in it.
- **L25** (evidence, T6) — How we work is three steps in the theme's voice, each linking to the one form that already exists (`#reserva`) instead of promising a separate flow: the trade-in, the balance financed, the paperwork. The claims were cut back to what the repo already asserted: `+Autos con BNA`, the prendario, the transfer and the three paperwork items were in the previous copy and stay; the old amounts, the "12 a 60 cuotas", the fixed rate and "Llave por llave" went, and a test now fails on a figure in this section. The owner's own text never promised a same-day appraisal, and the paraphrase added one — removed, with the title left as `Tasamos tu usado`.
- **L26** (evidence, slice boundary) — T6 is one commit: the section, the landing test and this log.
- **L27** (evidence, T7) — Google reviews renders the six curated quotes verbatim with their authors and the relative date of their own `reviewedAt`, and the aggregate is the arithmetic over those rows: ratings 5, 5, 4, 5, 5, 5 sum to 29 over 6, so 4.8 — computed in `curated.ts` and preferred from `getPublishedReviewSummary` when the published rows exist (4.4 over 12). Stars are inline SVG announced once per card (Floor 11 forbids an emoji icon), and the section claims no verification, no award and no count beyond the rows.
- **L28** (evidence, slice boundary) — T7 is one commit: the section, the landing test's star assertion and this log.
- **L29** (evidence, T8) — The client-reels section has no footage to show: the repo holds no video, no client photography and no image generator, so the vertical frames the structure asks for carry the real catalogue photographs in 9:16, lazy, each labelled with its unit and `Del catálogo`, and nothing that a visitor could read as playable — no play control, no duration, no client name, no video markup. The copy the worker first wrote announced "aún no hay videos de clientes" on a sales page; it now says what the frames actually hold, and the section is left as the place client footage drops into when the owner has it.
- **L30** (evidence, slice boundary) — T8 is one commit: the section, the page's passing of the six units, its two test files and this log.
- **L31** (evidence, T9) — Location reads the `Site` row and nothing else: the street and city, the phone as a `tel:` link, the hours from the row's JSON through `hoursDisplay`, "cómo llegar" to its `mapsUrl`, and WhatsApp. The map is on request: zero third-party requests in the document until the visitor clicks, one embed after it, focus moved into it, and the section's height identical before and after (581px).
- **L32** (evidence, T9) — The dev row has no geo, and the embed was asking Google for `q=0,0`, which centres the Atlantic. That is faithful to a column and useless to a visitor, so the embed now uses the coordinates only when the row carries a real pair and falls back to its own address otherwise, URL-encoded; `map-embed.test.tsx` pins both branches. `/admin`'s surfaces are untouched.
- **L33** (evidence, slice boundary) — T9 is one commit: the section, the embed and its new test, the landing test's card assertion and this log.
- **L34** (evidence, T10) — The social band renders exactly the four profiles the `Site` row carries — Instagram, Facebook, TikTok and YouTube, each with the row's own href, `target="_blank"` and `rel="noreferrer noopener"`, a drawn icon and an accessible name that says the platform. No handle was typed, no follower count, no promise about what is posted, and the phone and WhatsApp stay in the location section instead of being duplicated here. With no profiles the band does not render, and the landing test keeps both cases.
- **L35** (evidence, slice boundary) — T10 is one commit: the band, the landing test's `rel` and this log.
- **L36** (evidence, T11) — The six curated FAQs stay native `details`/`summary` — no JavaScript, the platform's keyboard and screen-reader behaviour, a drawn +/− marker and the theme's ink rules on paper — and the `FAQPage` structured data is exactly the copy a visitor can read: six visible disclosures against six `mainEntity` entries, each `name` and `acceptedAnswer.text` equal to its `h3` and `p`, which the landing test pins (`publishes the same questions and answers as FAQPage structured data`). None was dropped: the module the structured data reads is the same six.
- **L37** (evidence, slice boundary) — T11 is one commit: the section and this log. The JSON-LD file and the page's use of it are unchanged, because the copy already matched.
- **L38** (evidence, T12) — The footer closes on its own ink-topped surface: the `Site` row's name in Syne, its address and phone as a `tel:`, the hours from its JSON, five links that exist (`/catalogo`, the 0 km filter, `#ingresos`, `#reserva`, `#como-funciona`), WhatsApp and directions, the four profiles as a repeat of the band, and a year computed at render. No CUIT, no legal entity, no `/terminos` or `/privacidad` because those routes do not exist.
- **L39** (evidence, the page) — The eleven sections are on the page in the owner's order with nothing missing, duplicated or moved, and the two extra bands (`Marcas del catálogo`, the 0 km band) sit where the structure puts their content. At 1280x800 the hero's three fold numbers remain 558/600/676 and the page is 6236px tall; at 375x812 they are 490/551/623; no sideways scroll at either width.
- **L40** (evidence, sloplint, final) — `node .agents/skills/hallmark/scripts/sloplint.mjs` over the whole public surface: **67 FAIL, 9 REFLEX, 12 WARN across 40 files**, and the split matters. 48 of the FAIL are gate 48 on `src/styles/public.css`, which is L13's standing decision: the guard and L3 require the literal `oklch()` values that gate 48 forbids. 18 more sit in four files **nothing imports** (`Hero.tsx`, `AppraisalSection.tsx`, `ui/SectionHeading.tsx`, `ui/WhatsAppFloatButton.tsx`) and 1 in `site-nav.tsx`, whose only importer is the dead `MobileHeaderActions`. Nothing that renders fails a gate. Those dead files are unreachable, so deleting them is a separate decision and not a rewrite done in passing.
- **L41** (evidence, WARN dismissal) — WARN 54 on `SocialBand` ("section labelled by `<sectionintro>` with no heading element") is a lint limitation, not a defect: `SectionIntro` takes the heading element by prop, and the rendered section carries `H2 · Seguinos en nuestras redes`. `titleAs="h2"` is now passed anyway, so the source and the DOM agree; the waiver is recorded rather than the finding claimed as fixed.
- **L42** (evidence, slice boundary) — T12 is one commit: the footer, the social section's heading prop and this log. With it the page is complete; the material ask the skill requires is in the report, not the code.
