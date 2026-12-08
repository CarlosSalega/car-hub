# Landing v8 — la fachada de DT Automotores

Rama `feat/landing-v8`, cortada de `feat/landing-v7` en `7d0eace`. Las otras seis ramas de diseño quedan
intactas: `feat/landing-rebuild` (Terrazzo), `v4` (pared de prints), `v5` (Console), `v6` (Broadside),
`v7` (Market) y `archive/landing-art-direction-v1`.

## El pedido, verbatim

> «vamos a crear un rediseño teniendo en cuenta la estetica para esta agencia dt automotores, creemos una
> rama nueva. Hazlo en automatico sin mi aprobacion ya que voy a dormir»

Con cuatro capturas de la agencia: la fachada de chapa negra acanalada, el cartel «DT AUTOMOTORES» en
blanco cromado con contorno naranja sobre placa azul, la franja de marcas entre columnas naranjas, la
fila de contacto (teléfono, WhatsApp, redes, correo), los carteles «0 KM» y «USADOS SELECCIONADOS», y una
pieza de marketing con «30 años de experiencia» en oro.

## Specs

- **S1** — El rediseño es de `/` y de nada más. `/catalogo`, `/autos/<slug>`, el 404 y `/admin` siguen
  como están en `feat/landing-v7`.
- **S2** — La página vende usados y 0km y produce consultas: el formulario que archiva un `Lead` por
  `POST /api/leads`, el teléfono/WhatsApp del `Site` y la ficha de cada unidad son los únicos caminos. No
  se agrega otro camino de escritura ni se toca el modelo ni la validación.
- **S3** — Nada inventado: stock, precios, años, kilómetros, marcas, reseñas, dirección y horarios salen
  de la base o de la fila `Site`. **Los «30 años de experiencia» de la pieza del cliente no están en la
  base**: la banda que los mostraría existe con el dato real (unidades publicadas y agregado de reseñas)
  y queda señalada para cuando el dueño confirme la cifra.
- **S4** — Autoridad: **la fachada**, es decir el material del cliente. El sistema se deriva de las
  capturas y no de un motor de direcciones: chapa negra acanalada, naranja de seguridad, placa azul,
  cromo blanco, oro para el dato que el cliente ya comunica. Gate: los chequeos del sistema `Market` que
  la rama hereda (contraste, blancos táctiles, motion reducido, sin scroll horizontal) más `impeccable`.
  - `--dt-black #15171A` (chapa), `--dt-rib #23272C` (relieve de la chapa), `--dt-steel #7A828C` (cladding
    claro), `--dt-orange #E8481E` (columnas y franjas), `--dt-blue #1B3A8F` (placa del cartel),
    `--dt-chrome #F4F5F7`, `--dt-gold #C8A02C`.
  - **Contraste obligatorio**: sobre naranja va tinta casi negra (5,38:1); el blanco sobre naranja sólo en
    texto grande (3,9:1, tamaño ≥ 24 px o ≥ 19 px en negrita); sobre la placa azul, blanco (10,2:1);
    sobre oro, negro (8,4:1).
  - Tipografía: **Saira** (700–800, itálica para los carteles) y **Barlow** (400–600) para el cuerpo. La
    itálica pesada es el gesto del cartel, no un adorno: se usa en las placas y en los titulares de sección.
  - **El único gradiente permitido en toda la rama** es el `repeating-linear-gradient` que dibuja las
    acanaladuras de la chapa en las bandas metálicas. Cualquier otro gradiente es un defecto.
  - Geometría: esquinas rectas, sin sombras, filetes de 2 px, placas con borde de 2 px.
- **S5** — La página es la fachada y después el salón: **franja de cartel** (placa azul `AUTOMOTORES` +
  `DT` cromado, marcas del stock, fila de contacto con teléfono, WhatsApp, correo y redes) · **las dos
  puertas** `0 KM` y `USADOS SELECCIONADOS` sobre el vano · **buscador** en el pliegue con el conteo real ·
  **stock** con las dos puertas resueltas en fichas · **permuta** · **cómo trabajamos** · **reseñas** ·
  **sede con mapa a pedido** · **preguntas** · **cierre**.
- **S6** — Sin comentarios en el código nuevo; la hoja lleva en sus dos primeras líneas el sello del
  sistema y las medidas de contraste.
- **S7** — El dev server del dueño vive en 3000: no se toca. Verificación con servidor propio en otro
  puerto y `playwright-cli` corrido desde `/tmp`.

## Tasks

| ID  | Qué                                                                                                              | Estado |
| --- | ---------------------------------------------------------------------------------------------------------------- | ------ |
| T1  | Superficie `fachada`: hoja, tipos, franja de cartel con placa y contacto, las dos puertas, el vano y el buscador | hecho  |
| T2  | El stock desde las dos puertas, la permuta y el formulario de consulta                                           | hecho  |
| T3  | Cómo trabajamos, reseñas, marcas, sede con mapa, preguntas y cierre                                              | hecho  |
| T4  | Barrido medido en tres anchos, contraste de las placas, foco, motion e informe                                   | hecho  |

## Log

- **L1** (user, verbatim) — ver «El pedido, verbatim».
- **L2** (decision) — La autoridad de esta ronda es el material del cliente y no un motor de direcciones:
  las cuatro capturas fijan paleta, tipografía, geometría y los carteles. Es la primera ronda en la que el
  look viene de una foto real de la agencia en vez de un sistema derivado; el gate sigue siendo medido.
- **L3** (decision) — La fachada se dibuja en CSS con acanaladuras y placas, no con las capturas: las
  imágenes del pedido no están en el repositorio, así que usarlas como `<img>` sería referenciar un
  archivo inexistente. El vano usa la única foto propia del repo (`public/hero.jpg`). Queda señalado que
  el material que falta es el del cliente: el logotipo en vector, las fotos del salón y la pieza de los 30
  años.
- **L4** (decision) — `30 años de experiencia` no se escribe: no está en la fila `Site` ni en la base. La
  banda de oro existe con los datos que sí están (unidades publicadas, agregado de reseñas) y la cifra
  espera la confirmación del dueño.
- **L5** (decision) — La rama reemplaza a v7 en el árbol, como cada una reemplazó a la anterior: `(market)`
  y `src/components/market/` salen de esta rama (viven en `feat/landing-v7`), para que el árbol tenga una
  sola landing.
- **L6** (evidence, T1) — La fachada quedó dibujada en CSS: chapa acanalada con un único
  `repeating-linear-gradient`, el monograma `DT` en itálica pesada con contorno naranja sobre la placa
  azul `AUTOMOTORES`, la fila de marcas del stock en placas y la fila de contacto con teléfono, WhatsApp,
  correo y redes **sólo de lo que la fila `Site` expone**. El vano lleva columna naranja a cada lado y la
  única foto propia del repo adentro; el buscador es un `GET` real a `/catalogo` con el conteo en el
  botón. Commit `a549459`.
- **L7** (evidence, T2) — El stock se parte por las dos puertas (`0 KM` y `USADOS SELECCIONADOS`, con sus
  conteos reales), la permuta conserva la aritmética auditada y la consulta reusa `useLeadSubmission`:
  un solo camino de escritura, `POST /api/leads`, sin tocar `src/components/leads/`. Commit `d3a8dc2`.
- **L8** (evidence, T3) — Cómo trabajamos, las seis reseñas con el agregado real, la sede con el mapa a
  pedido y las seis preguntas con su `FAQPage` igual a lo visible. La etiqueta de consentimiento dejó de
  decir un nombre de producto fijo: ahora toma el nombre de la fila `Site`. Commit `159c8d6`.
- **L9** (evidence, T4) — Barrido en 1440 / 768 / 375 / 320 con servidor propio en 3100. Contrastes
  medidos: cuerpo 16,46; acero secundario 4,97; tinta sobre naranja 5,38; blanco sobre la placa azul
  10,25; estrellas en oro 7,85. Un solo gradiente en toda la hoja (la acanaladura) y cero sombras. Un
  Tab con anillo naranja de 3 px; reduced-motion colapsa transiciones; nueve imágenes con
  `width`/`height`/`alt`; un `h1`, un `main`, un `footer`. El mapa no pide nada antes del clic y después
  usa la dirección codificada, nunca `0,0`. Commit `440577a`.
- **L10** (evidence, T4) — El defecto que este barrido encontró y el anterior no: la superficie usa
  `overflow-x: clip`, así que `scrollWidth − innerWidth` daba 0 mientras el conjunto del cartel se salía
  hasta x=330 y el buscador hasta x=367 en 320 px de ancho. Medir por borde derecho de cada elemento, no
  por scroll: el clip esconde el desborde de la misma manera que lo esconde de un dedo. Corregido con
  escalado del cartel a ≤480 px y `minmax(0,1fr)` más botón a todo el ancho en el buscador.
- **L11** (decision, T4) — Quedan sin tocar, con razón: el checkbox de consentimiento de 24 px (su
  etiqueta mide 44 px de alto y lo conmuta), el honeypot fuera de pantalla (no se renderiza) y el nombre
  del vano por `aria-label` en vez de `aria-labelledby` (no hay titular que referenciar y agregar texto
  oculto sería inventarlo).

## Header and Hero component rules

Applies to `FachadaHeader`, `FachadaHero`, `FachadaBrandStrip` and the `dt-panel`
wrapper in `src/app/(public)/(fachada)/page.tsx`. Colours below name tokens only:
panel ground `--dt-black`, page surround `--dt-coal`, hairlines `--dt-line`,
chrome `--dt-chrome`, steel `--dt-steel`, orange `--dt-orange`, blue `--dt-blue`,
gold `--dt-gold`, ink `--dt-ink`. No raw colour values appear in this section; the
palette itself is fixed by S4.

### Anatomy

- `dt-panel`: one rounded wrapper, first child of `main`, holding the header, the
  hero and the brand strip in that order. It carries the panel ground, a 2px
  `--dt-line` border, an 18px radius (14px at 640px and below) and
  `overflow: clip` so the bay meets its right edge.
- `FachadaHeader` (`dt-panel-head`, `role="banner"`): one flex row. Left: the DT
  lockup reused from the sign band (chrome italic monogram with orange contour
  plus the blue `AUTOMOTORES` plate). Centre: `nav[aria-label="Secciones"]` with
  four links (`Stock` to `#stock`, `0 km` to `/catalogo?maxKm=0`, `Permuta` to
  `#permuta`, `Preguntas` to `#preguntas`). Right: the `Site` phone as a `tel:`
  link plus the page's single primary action, the light pill `Ver el stock` to
  `#stock`. The header is sticky to the top of the panel with a 1px `--dt-line`
  hairline under it and no shadow. The explicit `role="banner"` exists because
  the header lives inside `main` so the panel can wrap it together with the hero;
  the page keeps exactly one banner, one `main`, one `h1` and one `footer`.
- `FachadaHero` (`dt-hero`): two columns. Left (`dt-hero-copy`): muted eyebrow
  `0 km y usados seleccionados →`, the display `h1` on two short lines with tight
  leading and slightly negative tracking, the lead with the real published counts,
  the two door plates from `FachadaDoors` with their real counts and unchanged
  links, the real catalogue search form, and the gold datum with the published
  count and the first review quote. Right (`dt-hero-media`): `FachadaBay`, the
  showroom photo with orange pillars on both sides of the opening and the address
  as a small plate; the bay fills the column height, touches the panel's right
  edge (the hero has no right padding on desktop) and runs down to the strip
  hairline.
- `FachadaBrandStrip` (`dt-strip`): the brands the stock actually carries as one
  muted uppercase row of name plaques, separated from the hero by a 1px
  `--dt-line` hairline. Names only, no logos, no links. Returns `null` when the
  stock carries no brand.
- The sign band's contact row lives on in the footer band (`FachadaFooter`): the
  `Site` e-mail as a `mailto:` link and each exposed social link, rendered only
  when the `Site` row exposes them, exactly as the sign band rendered them.

### Variants

None. There is one header, one hero, one strip and one pill style; no size or
colour variants exist in the code.

### State rules

Implemented in `fachada.css`:

- Pill action (`.dt-pill`): default chrome ground with near-black label, 8px
  radius, min-height 44px. Hover adds an underline. Focus-visible shows the
  global 3px orange ring with 2px offset. Active switches the ground to steel
  with the near-black label kept.
- Nav links (`.dt-nav a`): default steel, 13px semibold. Hover switches to chrome
  plus underline. Focus-visible shows the ring. Active switches to orange.
- Door plates (`.dt-door`): default coal ground, 2px orange border, chrome name,
  gold count, steel note. Hover switches the border to chrome. Focus-visible
  shows the ring. Active switches the ground to black with a chrome border.
- Search submit (`.dt-action`): default orange ground, ink label, 2px ink
  border, min-height 48px. Hover adds an underline. Focus-visible shows the
  existing chrome ring. Active switches the border to chrome.

Not implemented, documented as future: disabled, loading and error states for all
four controls. The pill, the nav links and the door plates are plain links with
nothing to disable or load; the search submit drives a native `GET` form that is
always submittable. If a gating or pending rule ever appears, it must add an
`aria-disabled` or `aria-busy` hook with a matching style instead of relying on
colour alone.

### Keyboard behaviour

Tab order across the panel: lockup link, the four nav links in order, phone,
pill, the two door links, search field, brand select, kilometres select, search
submit; then the rest of the page in DOM order. Enter activates every link and
button; Space activates the submit button, the stock filter chips and the FAQ
disclosures; the selects open with arrows. There is no focus trap anywhere. The
focus ring is the global 3px orange outline and is never removed.

### Pointer and touch behaviour

Every actionable element in the panel is at least 44px tall: pill 44px, nav
links 44px, phone 44px, door plates about 120px, search submit 48px. Hover never
reveals content and never is the only affordance: it only adds an underline or a
border-colour change on top of an already visible link, plate or button.

### Responsive behaviour

- Above 960px: two hero columns with the bay bleeding to the panel's right edge
  and no hero right padding.
- At 960px and below: one column; the bay goes under the text stack, full width,
  the photo returns to a 16/9 frame and the right padding is restored, so there
  is no bleed and no overlap.
- At 640px and below: the panel margin shrinks, the radius drops to 14px, the
  nav takes a full second row (`order: 3`, full basis) while lockup and actions
  stay on the first row, and hero and strip side padding shrink.
- At 100% zoom the header holds one row on desktop widths and wraps through
  `flex-wrap` on narrower ones; at 200% text zoom the layout follows the 640px
  rules. Grids use `minmax(0, 1fr)` throughout and the surface keeps
  `overflow-x: clip`, so nothing scrolls horizontally; narrow widths are verified
  by scanning the right edge of every element, never by `scrollWidth`.

### Long-content and empty-state handling

- No brands: the strip returns `null` and the panel goes straight from hero to
  stock (covered by a test).
- No stock: the doors read `0 unidades`, the submit reads `Buscar entre 0
unidades`, and the stock section shows its existing
  `Sin unidades publicadas por ahora.` message.
- Very long site name: the header plate is allowed to wrap (scoped override of
  the plate's `nowrap`), and the footer name wraps normally.
- Long address: the bay plate wraps (`flex-wrap`) and the visit address flows as
  normal text; the photo keeps `width`/`height` and its aspect handling.

### Testable accessibility acceptance criteria

Each line is a pass/fail check:

- Banner exists once and its `Secciones` nav holds exactly the four links in
  order with hrefs `#stock`, `/catalogo?maxKm=0`, `#permuta`, `#preguntas`.
- The pill reads `Ver el stock`, points at `#stock`, and its label-to-ground
  contrast is at least 4.5:1 by computed style.
- Nav-link-to-panel contrast is at least 4.5:1 by computed style.
- The doors keep hrefs `/catalogo?maxKm=0` and `/catalogo` with the live counts.
- The strip lists every brand from the stock query, contains no `img`, and is
  absent when the query returns none.
- The footer renders the `mailto:` link and each social link if and only if the
  `Site` row exposes them.
- At 320px and 375px widths every element's right edge sits at or inside the
  viewport edge.
- A full keyboard pass shows the ring on every stop, Enter/Space do the
  documented action, and focus never gets trapped.
- With `prefers-reduced-motion` the global rule collapses transitions.
- The page exposes one `h1`, one `main`, one banner and one `footer`; the photo
  keeps `width`, `height`, `alt` and high fetch priority.

### Anti-patterns

- Do not move the e-mail or social links back into the header.
- Do not invent statistics, claims or brand logos; counts and names come from
  the database and the `Site` row.
- Do not add gradients (the corrugation `repeating-linear-gradient` is the only
  one allowed), shadows, blur or rounded plates; only the panel may take a
  radius.
- Do not place responsive rules above the base rules they override.
- Do not assert overflow health through `scrollWidth` on this surface; scan
  right edges instead.

### QA checklist

- `pnpm exec vitest run "src/app/(public)/__tests__/landing-page.test.tsx"`
  passes with the expected count.
- `pnpm exec next typegen && pnpm exec tsc --noEmit` reports 0 errors.
- `pnpm exec prettier --write` then `--check` on every touched file passes.
- A live server on a non-3000 port plus a right-edge scan at 320/375 and a
  computed-style contrast read of the pill and the nav links are recorded, then
  the server is killed.
- **L12** (evidence, cabecera y hero) — El dueño mandó como referencia una landing oscura partida en dos columnas
  sobre un panel redondeado. Se toma **la estructura**, no el estilo: panel con radio suave dentro del
  fondo casi negro, cabecera de una línea con el lockup a la izquierda, nav centrada de cuatro enlaces en
  gris, teléfono y una pastilla clara como acción única; hero en dos columnas con el texto a la izquierda
  y el vano sangrando hasta el borde derecho del panel; y debajo la franja de marcas que antes vivía en el
  cartel. La paleta, los tipos y la chapa no cambian. La pastilla se construyó a 44 px de alto y no a los
  ~34 px de la referencia: el mínimo táctil manda sobre la medida copiada. El correo y las redes del `Site`
  se mudaron al pie en lugar de perderse con el cartel. Commit `70c17e7`.
- **L13** (decision, cabecera y hero) — El pliego automático que vino con la referencia no se aplicó: su
  propia extracción se declara de baja confianza (Times New Roman, un color, un espaciado, «no reliable
  extraction»). Se respetaron sus requisitos que sí son verificables —tokens y no hex sueltos en la
  documentación, estados por componente, teclado, puntero y tacto, criterios de accesibilidad testeables,
  foco visible y contraste— y quedaron escritos en `## Header and Hero component rules`.
- **L14** (evidence) — Gate: 21 tests de la landing en verde, `tsc` 0 errores, prettier limpio; medido en
  vivo: pastilla 17,73:1, nav 4,62:1 sobre el panel, blancos de 44 px, sin recorte a 320 ni 375 medido por
  borde derecho. `FachadaSign` quedó sin uso y se borró.
