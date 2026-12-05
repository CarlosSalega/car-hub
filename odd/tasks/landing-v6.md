# Landing v6 — el aviso del salón

Rama `feat/landing-v6`, cortada de `feat/landing-v5` en `1ce8e19`. Las otras tres ramas quedan intactas:
`feat/landing-rebuild` (Terrazzo), `feat/landing-v4` (pared de prints), `feat/landing-v5` (Console).

## El pedido, verbatim

> «bien, creemos rama v6 y apliquemos lo que aprendiste con estos patrones que venden en las web que
> buscaste, adaptalo para Argentina y hagamos un nuevo rediseño apoyandote en los skills y lo que
> descubriste de las web que buscaste. Hazlo en automatico sin aprobacion mia»

## Specs

- **S1** — El rediseño es de `/` y de nada más. `/catalogo`, `/autos/<slug>`, el 404 y `/admin` siguen
  como están en `feat/landing-v5`.
- **S2** — La página vende usados y 0km y produce consultas: cada camino termina en el formulario que ya
  archiva un `Lead` por `POST /api/leads` o en el teléfono/WhatsApp del `Site`. No se agrega otro camino
  de escritura ni se toca el modelo ni la validación.
- **S3** — Nada inventado: stock, precios, años, kilómetros, marcas, reseñas, dirección y horarios salen de
  la base o de la fila `Site`. Ninguna tasa, cuota, plazo, cliente ni métrica que el repo no tenga.
- **S4** — Autoridad: **hallmark 2.0.0**, tema **Broadside** (`light/display-condensed/warm`): papel
  búfalo granulado, tinta casi negra, Six Caps y Bevan en capitales de madera sobre Archivo Narrow, reglas
  de tinta de uno o cinco puntos, un solo bermellón. Gate: **`impeccable`**.
- **S5** — Los cuatro patrones que la investigación encontró en sitios que convierten, adaptados a
  Argentina:
  1. **El buscador en el pliegue**, adentro de la foto, con el **conteo real adentro del botón**
     (`Buscar entre 18 unidades`), usando sólo los parámetros que `/catalogo` ya lee.
  2. **Dos puertas en la cabecera**: comprar y **vendé tu auto**, más el **teléfono como `tel:` y WhatsApp**
     del `Site`. En Argentina el canal es el teléfono, no el formulario.
  3. **La cotización del usado como segundo bloque**, no a media página: el usado es la moneda de cambio.
  4. **La prueba social en el primer scroll**: el agregado real y las reseñas apenas debajo del hero.
- **S6** — Sin comentarios en el código nuevo; la hoja nueva lleva el sello y la crítica de hallmark como
  únicas primeras líneas.
- **S7** — El dev server del dueño no se reinicia ni se compite. Verificación contra `http://localhost:3000`.

## Tasks

| ID  | Qué                                                                                                      | Estado |
| --- | -------------------------------------------------------------------------------------------------------- | ------ |
| X1  | Superficie Broadside, cabecera de dos puertas con teléfono, hero con buscador y conteo, franja de prueba |        |
| X2  | El stock como aviso de precios, y la cotización como segundo bloque                                      |        |
| X3  | Cómo trabajamos, reseñas, marcas, sede con mapa, preguntas y cierre                                      |        |
| X4  | Barrido sloplint + impeccable, tres anchos e informe                                                     |        |

## Log

- **L1** (user, verbatim) — ver «El pedido, verbatim».
- **L2** (decision) — `theme.mjs deal --genre editorial` devolvió Broadside, Squeeze y Specimen, y evitó
  Console. Se elige **Broadside** porque el material es un playón con precios: el lenguaje del aviso
  clasificado y del cartel de vidriera —capitales condensadas, reglas de tinta, un solo bermellón para la
  acción— hace escaneable una lista de precios y no se parece a ninguna de las tres ramas anteriores.
  Squeeze (verde fruta, tiles redondeados) roza la categoría equivocada y Specimen (Bodoni de hairline)
  repite el registro editorial de Terrazzo.
- **L3** (decision) — La investigación, incorporada como requisito y no como gusto: las cuatro referencias
  que miré en navegador —Car Planet (ganador del _Used Car Website of the Year 2025_), Clutch, Car One y
  Abasto Motors— coinciden en cuatro cosas, y las cuatro entran en S5. Lo que **no** copiamos es el botón
  sticky como palanca: en el rediseño de la ficha de CarMax subió los clicks y no los leads, porque la
  gente necesitaba confianza, no otro botón. Y no copiamos la cuota mensual: exigiría una tasa que no está
  en los datos; el equivalente honesto es la parte de pago.
- **L4** (decision) — La rama v5 se reemplaza en el árbol, como v4 en la suya: `(console)` y sus
  componentes salen de esta rama (viven en `feat/landing-v5`), para que el árbol tenga una sola landing.
- **L5** (evidence, X1) — El pliegue, medido: plancha 160–496, titular 248–396, frase 412–441, buscador 508–674 y botón 602–650, todo sobre 800. Él buscador es un `GET` de verdad y sólo con los parámetros que `/catalogo` lee (`q`, `brand`, `maxKm`): `q=toyota&maxKm=60000` devuelve tres filas. El botón dice el stock real — `BUSCAR ENTRE 18 UNIDADES` — y el teléfono y los dos WhatsApp del `Site` están en la cabecera, que es la puerta que el rubro usa. El agregado de la franja sale de `visibleReviewSummary` (4,8 sobre 6), con la preferencia del publicado cuando exista.
- **L6** (decision) — La cotización queda inmediatamente después de la lista de stock y no antes: el comprador llega a buscar, y el que trae un usado ya tiene su puerta en la cabecera (`Vendé tu auto`), que ancla a ese bloque. Se respeta el patrón —segunda puerta de la página, no a media página— sin esconder la lista detrás de una calculadora.
- **L7** (evidence, slice boundary) — X1 es un commit: la superficie Broadside, la cabecera, el hero con el buscador, la franja de prueba, el test de landing reescrito y este log. La rama pierde la landing v5 en el árbol.
- **L8** (evidence, X2) — La lista de precios: ocho filas —la plancha chica en tinta, el título en Bevan, año, combustible y kilómetros en la narrow, y **el precio final en Six Caps a 59,2 px computados**, que es el dato que esta página vende. El bermellón queda para la banda del buscador, así el precio no compite con la acción. El filtro 0km/usadas da conteos verdaderos de la lista (8 / 2 / 6) y la línea de totales dice el global real (18 publicadas: 3 de 0 km, 15 usadas). Cada fila lleva a `/autos/<slug>`, que archiva el lead.
- **L9** (evidence, X2) — La cotización quedó pegada a la lista con `id="permuta"` y la puerta `Vendé tu auto` de la cabecera ancla ahí (clic medido: hash `#permuta`, bloque 143–690 en un viewport de 800). La aritmética es la auditada en las otras ramas: Taos de 39.500.000 contra un usado de 30.000.000 da `Te quedan $ 9.500.000`, y contra 100.000.000 da `Cubrís el precio final`. Sin número no hay lectura; el camino de consulta queda igual.
- **L10** (evidence, slice boundary) — X2 es un commit: la lista, la cotización, el test de landing y este log.
