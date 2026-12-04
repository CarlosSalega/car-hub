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

- **S15 — "¿Cómo funciona?" explains the process and the payment routes, in one section.** Three
  numbered steps — the appraisal happens the same day, the balance is financed, the paperwork is
  handled for the visitor — followed by the four payment routes as a ledger: part exchange, BNA
  credit, prendario, and cash. It sits between the reserve block and the zero-kilometre band, in the
  order S2 names. It sells no vehicle and files no lead: its only action is a link down to the reserve
  form, so it never competes with the page's single form. `section` + `aria-labelledby` (S9), Container
  and SectionIntro like the rest of the landing, tokens only (S8), verified at 320 px (S10).
- **S16 — The map loads when the visitor asks for it.** "Nuestra ubicación" gives the address, the
  hours, the phone and WhatsApp as real links, and a map block that mounts Google's embed only after a
  click. Nothing from Google is requested on first paint, and the block is not a fake map: it states
  the address it would show. The block takes the row's height instead of a fixed one, so it closes flush
  with the address column beside it, and it is rounded like every other card on the site — square corners
  on a 420px box read as an element that escaped the layout. The embed keeps a `title`, loads lazily and
  points at the coordinates the site definition already carries. Under reduced motion and with keyboard only, the click still works
  and focus lands on the map. `section` + `aria-labelledby` (S9), tokens only (S8), verified at 320 px
  (S10).
- **S17 — The networks are a band, not a footer afterthought.** Under "Nuestra ubicación", a compact band
  lists the profiles the site actually has — Instagram, Facebook, TikTok, YouTube — each one a real
  outbound link, and only the ones the site definition carries: an unconfigured network renders nothing
  rather than a dead icon. The band is the landing's answer to S2's "Nuestras redes sociales" (L14), so
  it does not wait for the footer.
- **S18 — One footer, on every public route.** The landing, `/catalogo` and `/autos/<slug>` close with
  the same footer, mounted the way the masthead is mounted: the page passes the site definition, the
  component renders nothing else. It carries the identity, a navigation that points only at things that
  exist — `/catalogo`, its zero-kilometre filter, and the landing's sections through absolute
  `/#anchor` links, which work from any page — the contact channels, the networks the site actually
  carries, the copyright holder and the admin entry. No dead anchor, no colour outside `globals.css`,
  verified at 320 px.
- **S19 — The FAQs are one source, twice.** Six questions live in a single module — what a reservation
  really is, the trade-in and its appraisal, the financing, the paperwork, the warranty and the test
  drive — and both the visible section and the `FAQPage` structured data (S9) read that module, so the
  markup can never describe an answer the page does not show. They render as native `<details>`: no
  JavaScript, keyboard and screen reader behaviour for free, one open at a time not enforced. Answers
  never contradict `#como-funciona` nor the reserve-as-lead rule (S3): no confirmed reservation, no
  promised date, no invented warranty term. The copy is placeholder, like the reviews, and the owner
  replaces it. `section` + `aria-labelledby` (S9), tokens only (S8), verified at 320 px (S10).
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
| T4a | S2, S15     | ¿Cómo funciona?: los tres pasos y las formas de pago       |
| T4b | S2, S3, S14 | Vendé tu auto: la tasación como lead contabilizado         |
| T5  | S4, S6      | Reseñas de Google: citas curadas y avatares generados      |
| T6  | S5          | Testimonios en Reels: slots con póster y link al perfil    |
| T7a | S2, S16     | Nuestra ubicación, con el mapa bajo demanda                |
| T7b | S2, S18     | El footer público, en las tres rutas                       |
| T7c | S9, S19     | Las preguntas frecuentes y su `FAQPage`                    |
| T7d | S2          | El CTA final                                               |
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
- **L10** — Two decisions for T4: «Los pasos + las formas de pago» compose «¿Cómo funciona?» — one
  section, not two, and the payment routes are not deferred to "Herramientas de referencia" — and the
  appraisal of "Vendé tu auto" becomes «Lead contabilizado, como los demás», replacing the current
  WhatsApp handoff so the third path is counted too. T4 is split accordingly: T4a is this section,
  T4b is the appraisal. The task row's earlier `S6` reference was wrong — S6 is the review avatars —
  and T4b now points at S3, which is the lead rule it has to honour.
- **L11** — Finding while mounting S15: `src/components/public/Footer.tsx` still links "Por qué elegirnos"
  to `#porque` and "Formas de pago" to `#pago`. Those anchors had no owner on the landing and, after
  `WhyUs` and `PaymentRoutes` were absorbed into `#como-funciona`, they have none at all. The footer is
  T7's to fix; the landing does not render it yet.
- **L12** — Decisions taken while mounting T5 and T6, none of them needing the owner: the curated quotes
  live in one module shaped like the API response S4 promises, so the future swap is a data-source
  change; the aggregate line (rating and count) reads the published rows when there are any and falls
  back to the curated figure otherwise, so what the page shows and what the review structured data
  claims cannot drift; the review JSON-LD keeps reading the database and is not rewired to the curated
  set, because publishing self-serving review markup for the business is an SEO policy question, not a
  rendering one. The curated quotes are placeholders to be replaced with the dealership's real Google
  reviews; they are the one thing in these sections that is invented content. The DB-backed
  `Reviews.tsx` and `reviews-quote.tsx` are removed with them: both were unmounted, one read the wrong
  source for v1 and the other carried a colour outside `globals.css`.
- **L13** — «Mapa con carga al click (recomendado)» for "Nuestra ubicación": the Google embed mounts on a
  click instead of on first paint, so the landing still loads no third-party script by itself (the
  same spirit as S5). Mounting it also corrected an ordering artefact: "¿Buscás 0km?" had been left at
  the bottom of the page because it was built before "¿Cómo funciona?", while S2 places it right after
  that block. It moves back to its S2 position, and "Nuestra ubicación" goes after the reels. The
  DB-free `Salon.tsx` is absorbed and removed.
- **L14** (user, verbatim) — «el cuadrado donde va el mapa no esta alineado con el contenido de la
  izquierda, tampoco tiene border radius. Tambien falta la mini seccion de "seguinos en nuestras redes"
  para instagram, facebook, tiktok, youtube». The map block loses its fixed height for the row's height
  and gains the site's radius; the networks become their own band under the location (S17) instead of
  waiting for the footer, driven by four optional fields on the site definition. Only Instagram exists
  in the database today, so the other three need columns before they can be shown.
- **L15** (user, verbatim) — «crea la seccion de footer que vamos a usar en todos los path publicos
  igual que el header publico». The footer follows the masthead's mechanism rather than a route-group
  layout: each of the three public pages already fetches the site definition and mounts the header, so
  the footer mounts beside it with the same prop. A `(public)/layout.tsx` would be the tidier envelope,
  but it restructures those three pages and the assertions that pin the landing's document outline, so
  it is not part of this task.
- **L16** (user, verbatim) — «crea una seccion de Faqs previo al Footer». The FAQs land between the
  networks band and the footer, which is where S2 puts them, and carry their structured data from the
  same module the section renders (S19). "CTA final", the last block of S2, stays open as T7d.
