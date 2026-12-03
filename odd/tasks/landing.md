# Landing page at `/`

Structure taken from marketcars.com.ar; **design does not come from it**. Everything is built
with the tokens in `globals.css` and the shadcn/base-ui components the panel already uses.

## Specs

- **S1 — The landing lives at `/`.** It replaces the current showroom composition and is the
  arrival page. `/catalogo`, `/catalogo/[slug]` (the vehicle page) and `/admin/**` keep working
  unchanged; the landing never renders a second catalogue that could disagree with them.
- **S2 — Sections, in this order.** Header · Hero · Últimos autos ingresados · ¿No ves el vehículo
  que buscás? · Reservar vehículo · ¿Cómo funciona? · ¿Buscás 0km? · Herramientas de referencia ·
  Vendé tu auto con nosotros · Reseñas de Google · Testimonios de clientes en Reels · Nuestra
  ubicación · Nuestras redes sociales · FAQs · CTA final · Footer.
- **S3 — "Reservar" is a lead.** User: «Reservar es Lead, no se computa como reserva real o venta».
  It files a `Lead` through the existing public endpoint and the `LeadStatus` flow; it adds no
  reservation state, no expiry and no concurrency handling, and nothing counts it as a sale.
- **S4 — Google reviews are hardcoded for now.** User: «Las reseñas de Google las consumiremos por
  API o demas, pero de momento serán hardcodeadas». The section renders curated data from the repo;
  no Places key, no network call, no quota. The shape must be the one an API would return later, so
  the swap is a data source change and not a redesign.
- **S5 — Reels are placeholders for now.** User: «Haremos embed de Instagram a futuro conectando la
  cuenta pero de momento simularemos reels o dejaremos los espacios como videos para la primer
  version». No third-party script and no cookies in v1: the section reserves the slots with a static
  poster and links out to the profile.
- **S6 — Avatars come from an image API.** User: «las fotos seran avatares que podemos consumir de
  alguna API». Reviewer avatars are generated from the name (initial + palette colour) instead of
  shipping stock portraits, so no external request and no licence question.
- **S7 — One catalogue source.** "Últimos autos ingresados" and "¿Buscás 0km?" are queries against
  the same data `/catalogo` reads, and their CTAs are links with filters, not inline listings that
  can drift.
- **S8 — Tokens only.** No colour outside `globals.css`: `--primary`, `--muted`, `--card`, `--border`,
  `--accent`, the semantic pairs. No bespoke shadows. Components come from `src/components/ui`.
- **S9 — One `h1`.** The hero owns it; every section uses `section` + `aria-labelledby`, and the FAQs
  ship `FAQPage` structured data. `AutoDealer` remains on the landing only.
- **S10 — Mobile first.** Every section is verified at 320 px before it is considered done: no
  horizontal overflow, targets of at least 36 px, and text that truncates instead of wrapping the
  layout.

## Tasks

| ID  | Specs  | What                                                       |
| --- | ------ | ---------------------------------------------------------- |
| T1  | S1, S9 | Landing shell: route, metadata, section order, JSON-LD     |
| T2  | S2, S7 | Hero + Últimos autos ingresados (reuses `LatestArrivals`)  |
| T3  | S2, S7 | ¿No ves el vehículo? + Reservar (lead) + ¿Buscás 0km?      |
| T4  | S2, S6 | Vendé tu auto + ¿Cómo funciona?                            |
| T5  | S3, S4 | Reseñas hardcodeadas con avatares generados                |
| T6  | S5     | Reels: slots con poster y link al perfil                   |
| T7  | S2     | Ubicación, redes, FAQs, CTA final                          |
| T8  | S8-S10 | Tokens, un solo `h1`, 320 px y structured data verificados |

## Log

- **L1** (user, verbatim) — «revisa esta web para tomarla como referencia en cuanto a su estructura
  pero no en cuanto al diseño: https://marketcars.com.ar/ , la idea es usar los tokens de
  globals.css y componentes de shadcn ui que venimos utilizando. Irá en el path "/" la cual seria
  la pagina de arribo».
- **L2** (user, verbatim, las tres definiciones) — «Reservar es Lead, no se computa como reserva
  real o venta. Las reseñas de Google las consumiremos por API o demas, pero de momento serán
  hardcodeadas y las fotos seran avantares que podemos consumir de alguna API. Haremos enbed de
  Instagram a futuro conectando la cuenta pero de momento simularemos reels o dejaremos los espacios
  como videos para la primer version».
- **L3** — Decision taken with the user before planning: the 17-section list is kept as the target,
  with "Testimonios en Reels" nested under the reviews block and "Nuestras redes sociales" resolved
  inside the footer if the layout starts repeating itself.
- **L4** — The repository now exists (`github.com/CarlosSalega/car-hub`, public, `main`), so this
  feature is the first one with real history and reviewable slices.
