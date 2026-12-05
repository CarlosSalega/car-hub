# Landing v4 — redesign completo de `/`

Rama `feat/landing-v4`, cortada de `feat/landing-rebuild` en `a7305ff`. La rama anterior queda intacta:
ahí vive el rediseño Terrazzo de las trece slices, con su documento y su historial.

## El pedido, verbatim

> «ahora creemos una nueva rama manteniendo la actual, en esta nueva rama vamos a hacer un redesign
> completo a la landing del path "/" lo dejo todo a tu criterio tanto en diseño, paleta de colores,
> secciones y diferentes paradigma o planteos de diseño. Apoyate en los skills y hasta puedes probar con
> nuevos skills que no hemos usado aun. La idea es que la pagina web muestre que somos una concesionaria
> de autos que vende usados y 0km y que nos ayude a obtener consultas de potenciales leads que pregunten
> por nuestros autos.»

> «no me pidas aprobacion de nada ya que voy a dormir»

## Specs

- **S1** — El rediseño es de la landing de `/` y de nada más. `/catalogo`, `/autos/<slug>`, el 404,
  `/admin` y las pantallas de auth siguen exactamente como están en `feat/landing-rebuild`, con su
  superficie y su paleta.
- **S2** — La página tiene que decir que es una concesionaria que vende **usados y 0km**, y tiene que
  producir **consultas por autos**: la acción principal y cada unidad llevan al formulario que ya existe
  y archiva un `Lead` por `POST /api/leads`. No se agrega otro camino de escritura ni se toca el modelo.
- **S3** — Nada inventado: precios, stock, marcas, reseñas, dirección y horarios salen de la base o de la
  fila `Site`. Ninguna tasa, cuota, plazo, cliente, logo ni métrica que el repo no tenga. La financiación
  se describe como lo que es, sin números que no estén en los datos.
- **S4** — Autoridad de diseño: **`design-taste-frontend` (tasteskill v2)**, dirección dealada
  `uneven-photographs`, tipografía Archivo, paleta "Three stones" (`--bg #eeecea`, `--surface #e4e1dd`,
  `--ink #333231`, `--muted #6b6763`, `--accent #5c6b54`). Se adopta sin mezclar: no se promedian
  direcciones.
- **S5** — La idea y la cosa viva, escritas en L3 y L4, son el criterio de composición de todas las
  secciones; ninguna sección puede ser un bloque de categoría con otra cara.
- **S6** — Sin comentarios en el código, en ningún archivo nuevo. La hoja nueva tampoco lleva sello.
- **S7** — El dev server del dueño no se reinicia ni se compite; la verificación visual se hace contra
  `http://localhost:3000`.

## Tasks

| ID  | Qué                                                                                                             | Estado |
| --- | --------------------------------------------------------------------------------------------------------------- | ------ |
| V1  | Superficie nueva (`showroom`): hoja, tokens, tipo, layout, cabecera, hero y la pared de stock con sus etiquetas | hecho  |
| V2  | La cosa viva: tu usado como parte de pago, y cómo trabajamos                                                    | hecho  |
| V3  | Reseñas, prueba, ubicación, FAQs y cierre                                                                       | hecho  |
| V4  | Barrido final: el inspector de tasteskill, medidas en los tres anchos, y el informe                             | hecho  |

## Log

- **L1** (user, verbatim) — ver «El pedido, verbatim» arriba.
- **L2** (user, verbatim) — «no me pidas aprobacion de nada ya que voy a dormir».
- **L3** (decision) — Dirección dealada con `draw.mjs --sector real-estate ... --direction uneven-photographs`:
  tres prints y una línea, Archivo, tres piedras, secciones `showcase → how-it-works → testimonial → proof
→ faq → contact`. Las otras dos dealadas eran `borrowed-category` (vender los autos como un drop) y
  `name-as-monument` (el nombre del sitio como arquitectura, que con una fila `Site` variable no aguanta).
  Se elige la de los prints porque el negocio **es** un salón con autos alineados y hay fotos reales para
  llenarlo: la foto del salón y las de las 18 unidades.
- **L4** (decision) — La idea, en la frase que pide el skill: **en esta página, la etiqueta de papel que va
  en el parabrisas de cada auto del salón se vuelve el dispositivo del sitio — cada foto conserva su
  etiqueta (precio final, año, km) puesta chica y precisa, sobre una pared de prints de tamaños desiguales.**
  La prueba del competidor: la pared de prints la puede tener cualquier concesionaria, pero las etiquetas
  con precio final y forma de pago a la vista, sobre el stock real, son de este cliente.
- **L5** (decision) — La cosa viva: **tu usado como parte de pago**. Se elige una unidad del stock real,
  el visitante dice cuánto cree que vale su usado y lee el saldo que le queda por financiar. Es aritmética
  sobre precios reales: no inventa una tasa, y sin script queda el enlace al formulario.
- **L6** (V1) — Superficie `showroom` aislada (`src/app/(public)/(showroom)/`, hoja `src/styles/showroom.css`,
  Archivo por `next/font` solo en ese subárbol): cabecera (wordmark del `Site`, conteo real, acción Consultar
  a WhatsApp), hero (h1 `Usados y 0 km`, frase de concesionaria con conteo, acción `Ver los autos`, tres
  prints: dos unidades reales + `hero.jpg`) y pared de stock (4 paneles 5/2/3/2 con tira-etiqueta de precio
  final, año, km y condición; filtros `Todos/Usados` y `0 km` a `?maxKm=0`; cada panel a `/autos/<slug>`;
  JSON-LD de AutoDealer sin reseñas). Inspector: 0 FAIL. Tests de landing reescritos al contrato nuevo.
- **L7** (decision, V1 review) — El wordmark del header vuelve a ser texto: la fila `Site` trae un logo bitmap azul y el azul saturado pelea con las tres piedras, que dejan el color a las fotos. El nombre del sitio en Archivo 600 es suyo, no un logo inventado, y es lo que la dirección pide.
- **L8** (decision, V1 review) — La composición del hero se ajusta: el print vertical no puede llevarse la mitad de la pantalla ni dejar el tercer print cortado por el borde inferior. Los tres prints tienen que leerse como una pared, con el titular mandando.
- **L9** (evidence, slice boundary) — V1 es un commit: la superficie `showroom` (hoja, layout, loading), el header, el hero, la pared de stock, el movimiento, el test de landing reescrito y este log. La página queda incompleta hasta V3 por diseño; cada slice deja `/` renderizando y el suite verde.
- **L10** (V2) — Correcciones L7 y L8 más las secciones vivas: wordmark a texto (Archivo 600), print vertical capado a 52svh y rail reordenado (sub en fila 1); `TradeSection` (aritmética sobre precio real, sin tasa/cuota, resultado como etiqueta, fallback sin balance), `HowWeWork` (diagonal de fotos, claims Tasamos/BNA/prendario/papeles, `<ol>` con run-ins, links a `#consulta`), `ConsultSection` + `ConsultForm` (`useLeadSubmission`, mismos tres intents y cuerpos que `LeadRequestForm`, markup propio en tokens showroom, sin tocar validación del servidor). Header y hero apuntan a `#consulta`; WhatsApp queda secundario. Inspector: 0 FAIL.
- **L11** (evidence, V2) — La consulta archiva de verdad: `POST /api/leads` con el cuerpo de la sección devuelve `201` y un id, y el mismo endpoint rechaza con `400` y el error de campo cuando falta el consentimiento. Esa segunda respuesta es la prueba de que la validación del servidor sigue siendo la que decide, no el cliente. La fila de prueba se borró después.
- **L12** (evidence, slice boundary) — V2 es un commit: el wordmark en texto (L7), el hero recompuesto (L8), la cosa viva, cómo trabajamos y la sección de consulta con su hook compartido, más el test de landing y este log.
- **L13** (V3) — La página completa en el orden que el argumento pide (consulta al final): reseñas con las seis curadas y el agregado de `visibleReviewSummary` (+ `withReviewStructuredData` igual a lo visible), fila de las 8 marcas en tipo, ubicación con mapa a pedido y fallback a dirección, FAQs nativas con `FAQPage` igual al DOM, y cierre con datos de la fila `Site` y solo rutas que existen. Inspector: 0 FAIL.

- **L14** (V4) — Paso de pulido y cierre: la permuta con peso de firma (precio de la unidad y valor del usado como dos cifras que se encuentran, saldo en etiqueta grande de papel, tag de precio siempre presente), reseñas densas (citas a 18px, huecos 80/48, meta a 14px) y barrido de texto bajo el paso de cuerpo (hints, errores, nota del mapa y firmas a 14px; inputs y acciones a 16px). Inspector final: 0 FAIL.
- **L15** (evidence, V4) — La firma y la densidad: la permuta pasó de tira utilitaria a dos cifras que se encuentran — el precio final de la unidad en 36px a la izquierda, el valor del usado en el campo de la derecha, y la etiqueta de papel con el saldo en 40–64px a todo el ancho, que nunca queda vacía (sin número muestra el precio final). Las citas subieron de 13px a 17–18px con los huecos de 120/72 a 80/48 y las firmas a 14px. Barrido: ninguna frase que se lea queda por debajo de 14px; quedan chicas solo etiquetas de tag, captions y la línea legal. Medido: pliegue 229/373/637/780 a 1280x800, alturas 9446/8880/10156, sin scroll lateral en los tres anchos, inspector 0 FAIL y 4 WARN defendidos (piedras dealadas, sin footage honesto, bleed del blueprint, y los cinco roles de tamaño con piso de 13px).
- **L16** (evidence, cierre) — La superficie de `/` está completa y aislada: `/catalogo`, `/autos/<slug>`, el 404 y `/admin` siguen en la del branch anterior, y sus tests siguen verdes en la misma corrida. La consulta archiva por `POST /api/leads` (`201` con id; `400` con el error de campo cuando falta el consentimiento, o sea la validación del servidor sigue decidiendo) y la fila de prueba se borró. El material que falta para que la página esté terminada no es código: un retrato real del equipo para la columna de la cifra y un loop breve del playón para el print ancho.
