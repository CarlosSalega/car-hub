# Landing v5 — el panel del stock

Rama `feat/landing-v5`, cortada de `feat/landing-v4` en `fbd6053`. Las otras dos ramas quedan intactas:
`feat/landing-rebuild` (Terrazzo, papel cálido, Syne) y `feat/landing-v4` (piedra, Archivo, pared de prints).

## El pedido, verbatim

> «perfecto, ahora creemos otra rama manteniendo las otras ramas y volvamos a repetir, un nuevo rediseño
> con un estilo completamente diferente, ya sabes el objetivo de la landing»

> «hazlo en automatico sin aprobacion»

## Specs

- **S1** — El rediseño es de `/` y de nada más. `/catalogo`, `/autos/<slug>`, el 404 y `/admin` siguen
  exactamente como están en `feat/landing-v4`.
- **S2** — La página dice que es una concesionaria de usados y 0km y produce consultas por autos: la acción
  principal y cada unidad llevan al formulario que ya archiva un `Lead` por `POST /api/leads`. No se agrega
  otro camino de escritura ni se toca el modelo ni la validación del servidor.
- **S3** — Nada inventado: precios, stock, marcas, años, kilómetros, combustible, reseñas, dirección y
  horarios salen de la base o de la fila `Site`. Ninguna tasa, cuota, plazo, cliente ni métrica que el repo
  no tenga.
- **S4** — Autoridad: **hallmark 2.0.0**, tema **Console** (`dark/grotesk-sans/chromatic-amber`): grafito
  en tres pasos de luminosidad, tinta pálida, paneles de hairline recortados de una sola superficie, Host
  Grotesk 500 para leer, Atkinson Hyperlegible Mono para lo medido, ámbar para una persona y azul frío para
  un instrumento. Gate: **`impeccable`** (critique / polish / audit) sobre el resultado.
- **S5** — El planteo, para que no se parezca a las otras dos ramas: **la página es el panel de
  instrumentos del stock**. Lo medido —año, kilómetros, combustible, versión, precio final— va en mono y
  se puede comparar de un vistazo; lo humano va en ámbar. No hay papel, no hay pared de prints, no hay
  tarjetas ornamentadas: hay lecturas.
- **S6** — Sin comentarios en el código nuevo. La hoja nueva puede llevar el sello de hallmark y su línea
  de crítica como primeras líneas (es el único comentario permitido), igual que en la rama Terrazzo.
- **S7** — El dev server del dueño no se reinicia ni se compite. Verificación contra `http://localhost:3000`.

## Tasks

| ID  | Qué                                                                                       | Estado |
| --- | ----------------------------------------------------------------------------------------- | ------ |
| W1  | Superficie `console`: hoja, tipos, layout, cabecera, hero y el panel del stock comparable |        |
| W2  | La cotización de tu usado, cómo trabajamos y la consulta                                  |        |
| W3  | Reseñas, prueba, visita, preguntas y cierre                                               |        |
| W4  | Barrido: sloplint de hallmark, impeccable, tres anchos e informe                          |        |

## Log

- **L1** (user, verbatim) — ver «El pedido, verbatim».
- **L2** (decision) — `theme.mjs deal --genre modern-minimal` devolvió Console, Furrow y Cobalt, y volvió a
  evitar Terrazzo y Halftone. Se elige **Console** porque es la única de las tres que no repite el registro
  de una rama anterior: Furrow vuelve al papel cálido de Terrazzo y Cobalt al grafito-y-cobalto de la ronda
  dos que el dueño rechazó. Console pone el mismo material que el planteo pide —lo medido— en mono, y deja
  el color para dos señales con significado: ámbar para la persona, azul frío para el instrumento.
- **L3** (decision) — El planteo: **el panel de instrumentos del stock**. La unidad no es una tarjeta con
  foto grande: es una fila de lecturas comparables (año, km, combustible, versión, precio) que se puede
  recorrer de un vistazo, y la foto es la prueba de que el auto existe, no el sujeto. La consulta es la
  acción, y la cotización del usado es la única operación que el visitante hace con sus propios números.
- **L4** (decision) — La rama v4 se reemplaza, no se conserva en el árbol: `(showroom)` y sus componentes
  salen de esta rama (viven en `feat/landing-v4`), para que el árbol tenga una sola landing y no dos
  implementaciones muertas.
- **L5** (evidence, W1) — El panel es una tabla de lecturas: ocho filas (las ocho más nuevas disponibles) con la prueba fotográfica en 88px y, en mono tabular, año, kilómetros, combustible, versión y precio final; el chip `0 km` en el azul del instrumento y `Usado` en tinta. El filtro es real y anuncia sus conteos (`Todas 8 · 0 km 2 · Usadas 6`) sobre una línea que dice el total publicado (`18 publicadas: 3 de 0 km, 15 usadas`), y el catálogo completo sigue a un click. Medido: pliegue a 1280x800 con titular 146–330, frase 346–406 y acción 430–478; texto lab(80.3), precio lab(94.2) y ámbar lab(79.2) sobre grafito lab(4.4); 9/9 imágenes cargadas; sin scroll lateral en los tres anchos.
- **L6** (decision) — La rama pierde la landing v4 en el árbol (L4 se cumple): se borraron `(showroom)` y sus diecisiete componentes. La comparación entre diseños se hace entre ramas, no dentro de una.
- **L7** (evidence, slice boundary) — W1 es un commit: la superficie Console, la cabecera, el hero, el panel y su filtro, el test de landing reescrito y este log. La página termina en la sede hasta W3, por diseño.
- **L8** (open) — sloplint deja 20 FAIL de la puerta 48 en el bloque de tokens: el linter solo reconoce `:root`, `[data-theme]` o `tokens.css` como bloque de tokens, y esta rama exige `[data-surface="console"]` para no colisionar. No hay literales fuera del bloque, así que no es una fuga de color; es la misma tensión que L13 del documento anterior. Un REFLEX 26b y un WARN 28a quedan defendidos con su razón.
- **L9** (evidence, W2) — La cotización se lee como instrumento: el precio final de la unidad y el valor del usado son dos lecturas en mono tabular y el saldo es la lectura grande — `Toyota Hilux 2022 · $ 52.000.000` con `30.000.000` de usado da `Te quedan $ 22.000.000`, y con `100.000.000` da `Cubrís el precio final`. Cero tasas, cuotas o plazos; sin script la lectura no existe y queda el camino a la consulta. Cómo trabajamos es un ledger de tres pasos con numeración nativa, sin tarjetas ni fotos, y la consulta reusa el hook de envío con markup propio de esta superficie. El lead se probó de punta a punta: `201` con id y sin consentimiento `400`, y la fila se borró después.
- **L10** (decision) — Un solo primario por pantalla: la acción de la cabecera pasó a key de hairline en tinta pálida y el ámbar queda para el primario del hero, que ahora apunta a `#consulta`.
- **L11** (evidence, slice boundary) — W2 es un commit: la cotización, los tres pasos, la consulta, el ajuste del primario y el test de landing.
- **L12** (evidence, W3) — La página cierra como un solo instrumento: el agregado es una lectura (`4,8 de 5, 6 reseñas`) calculado por el mismo módulo de las otras ramas —`29/6`— y las seis citas son un ledger con hairlines, autor en ámbar porque es la persona y fecha aritmética sobre `reviewedAt`; sin caras inventadas, sin "verificado", sin premios. Las ocho marcas del stock en una fila hairline, la sede con el mapa a pedido (cero peticiones antes, una después, `q=<dirección>` porque la fila no trae geo, foco adentro y la caja de 320px sin moverse) y las seis preguntas con `FAQPage` igual al texto visible. Alturas: 7477 / 7360 / 8850; pliegue intacto; sin scroll lateral.
- **L13** (evidence, slice boundary) — W3 es un commit: reseñas, marcas, sede, preguntas, cierre, el cableado de la página y su JSON-LD, y el test de landing.
