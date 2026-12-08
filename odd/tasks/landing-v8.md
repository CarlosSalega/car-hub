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
| --- | ---------------------------------------------------------------------------------------------------------------- | ------ | --- | ---------------------------------------------------------------------- | ----- | --- | ------------------------------------------------------------------- | ----- | --- | ------------------------------------------------------------------------------ | --- |
| T1  | Superficie `fachada`: hoja, tipos, franja de cartel con placa y contacto, las dos puertas, el vano y el buscador | hecho  | T2  | El stock desde las dos puertas, la permuta y el formulario de consulta | hecho | T3  | Cómo trabajamos, reseñas, marcas, sede con mapa, preguntas y cierre | hecho | T4  | Barrido medido en tres anchos, contraste de las placas, foco, motion e informe |     |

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
