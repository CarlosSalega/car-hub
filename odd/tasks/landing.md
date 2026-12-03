# Landing page at `/`

Structure taken from marketcars.com.ar; **design does not come from it**. Everything is built
with the tokens in `globals.css` and the shadcn/base-ui components the panel already uses.

## Specs

- **S1 — The landing lives at `/`.** It replaces the current showroom composition and is the
  arrival page. `/catalogo`, `/catalogo/[slug]` (the vehicle page) and `/admin/**` keep working
  unchanged; the landing never renders a second catalogue that could disagree with them.
- **S2 — Sections, in this order.** Header · Hero · Últimos autos ingresados · Reservar vehículo (absorbs
  «¿No ves el vehículo que buscás?», L9) · ¿Cómo funciona? · ¿Buscás 0km? · Herramientas de referencia ·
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
- **S11 — The latest arrivals are a track, not a list.** The six newest available cars render as
  `CarCard`s on one horizontal `scroll-snap` track, sized so the next card starts inside the
  viewport: one card plus a sliver at the narrowest width, two from `sm`, three from `lg`. The stock
  copy and the "Ver todo el stock" CTA to `/catalogo` sit **below** the track. No carousel
  dependency: the track is native scroll with snap points; only the two arrows are JavaScript.

- **S12 — The divider carries information.** Between the hero and the arrivals sits a full-bleed
  band listing the brands that have units in stock, as links to `/catalogo?brand=<id>` built by
  `withParam`. It loops infinitely on a duplicated, `aria-hidden` half that holds no focusable
  element, pauses on hover and on `:focus-within`, and stops under `prefers-reduced-motion`. The loop
  runs at five seconds per brand, so the pace does not change with the size of the inventory.
- **S13 — 0 km is a catalogue filter, and the landing links to it.** `maxKm=0` joins the numeric ranges
  (`minYear`, `maxYear`, `minPrice`, `maxPrice`) in `filter-url.ts`, in the catalogue page's parser and
  in the filter bar's panel; the "0 km" option sets it and clears `page`. Every other facet keeps its
  byte-identical query string. Zero is a value, not an absence: the parser must accept `0` with an
  emptiness test, never with a truthiness test. The "¿Buscás 0km?" block's CTA is built with `withParam`,
  never a hand-written URL (S7).
- **S14 — One lead form, two intents.** A single section and a single form after the arrivals. Its first
  field is the unit: a `required` select listing the latest units plus a last option for "no la
  encontré / busco otra cosa", which reveals a required free-text field. Choosing a unit sends
  `carSlug` so the lead lands on the car; the other option sends no `carSlug` and carries the request
  in `message`. Either way a `Lead` is filed through `/api/leads` and `LeadSubmitSchema`, and neither
  path claims a confirmed reservation, a date or a sena (S3). Two forms stacked is the failure this
  replaced: the visitor had to guess which one was theirs. `section` + `aria-labelledby` (S9), tokens
  only (S8), verified at 320 px (S10).

## Tasks

| ID  | Specs       | What                                                       |
| --- | ----------- | ---------------------------------------------------------- |
| T1  | S1, S9      | Landing shell: route, metadata, section order, JSON-LD     |
| T2  | S2, S7      | Hero + Últimos autos ingresados (reuses `LatestArrivals`)  |
| T3a | S2, S3, S14 | Un solo formulario de lead, con sus dos intenciones        |
| T3b | S7, S13     | ¿Buscás 0km? y el filtro `maxKm=0` del catálogo            |
| T4  | S2, S6      | Vendé tu auto + ¿Cómo funciona?                            |
| T5  | S3, S4      | Reseñas hardcodeadas con avatares generados                |
| T6  | S5          | Reels: slots con poster y link al perfil                   |
| T7  | S2          | Ubicación, redes, FAQs, CTA final                          |
| T8  | S8-S10      | Tokens, un solo `h1`, 320 px y structured data verificados |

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
- **L5** (user, verbatim) — «quiero que la seccion de ultimos ingresos sea un slider de las car
  card, que sean los ultimos 6 autos agregados, podemos evaluar de utilizar swiperjs. La idea es
  mostrar el slider invitando a que el usuario sepa que es un slider y muestre 2 o 3 card y el inicio
  de una 4ta card asi sabe que hay mas por ver, debajo el copy con un CTA invitando a ver todo el
  stock».
- **L6** — The Swiper evaluation answered no: S8 keeps colour and components inside `globals.css` and
  `src/components/ui`, and Swiper ships its own stylesheet and `--swiper-*` variables to fight. With
  six cards and no loop or autoplay, native `overflow-x` + `scroll-snap` already gives wheel,
  trackpad, touch, arrow-key and screen-reader behaviour, so the only JavaScript is the two page
  arrows. `CarCard`'s props narrowed to the fields it paints (S11) so the landing can reuse it.
- **L7** — The divider between the hero and the arrivals stopped being a hairline and became a brand
  marquee (S12), chosen by the owner from four options: brands with stock, clickable to the filtered
  catalogue. No carousel dependency; the animation is one `@keyframes` and one `--animate-marquee`
  token in `globals.css`. The brand list is only the brands that have an `AVAILABLE` car, so the band
  never advertises a listing that returns nothing.
- **L8** — Three decisions taken with the owner for T3: «la idea es contabilizar el lead, debe de ser
  una especie de form con cta» (T3a is a form, not a WhatsApp link); «Bloque propio con su formulario»
  (the reserve block is its own section, even though `/autos/<slug>` already carries a lead form); and
  «Agregar maxKm=0 al catálogo» (the 0 km block gets a real filter instead of `sort=km-asc`). The
  reserve form offers the page's latest units in a `select` so the lead lands attached to a car
  instead of a free-text title; the enquiry form sends no `carSlug`.
- **L9** (user, verbatim) — «2 formularios, uno debajo del otro es pesima UX, el usuario no sabe cual
  completar, concentremosnos en 1 solo formulario». The two lead blocks of L8 collapse into one
  section and one form (S14): the enquiry intent stops being a second form and becomes the select's
  last option, which reveals the free-text field. Both intents still file a `Lead`, distinguished by
  whether `carSlug` is sent, so the count the owner asked for in L8 is preserved.
