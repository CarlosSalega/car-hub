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
- **L11** (evidence, X3) — Cómo trabajamos en tres columnas bajo regla de cinco (permuta, saldo a crédito con +Autos/BNA/prendario y papeles acá, sin tasas inventadas); las seis reseñas en filas con el mismo agregado; las ocho marcas en fila reglada sin logos; la sede con dirección, horarios, teléfono y WhatsApp de la fila más mapa a pedido (cero peticiones antes, una después, foco al marco, `q` con la dirección, nunca `0,0`); seis preguntas nativas con `FAQPage` igual a lo visible; cierre con nombre, dirección, teléfono, horarios, año computado y seis rutas que existen.
- **L12** (evidence, X4) — Impeccable en una pasada degradada (sin subagentes): `detect` limpio, audit 18/20, critique 27/32; se aplican dos microdefectos (caja de filtros, anillo de foco sobre búfalo) y se rechaza el resto con razón. Sloplint 13 FAIL del gate 48 (alcance del token) y 1 WARN explicado. Tres anchos sin scroll lateral; pliegue intacto; balance 19.500.000 contra precio real.
- **L11** (evidence, X3) — Los bloques que faltaban: cómo trabajamos como timetable de tres columnas bajo regla de cinco puntos con contador Bevan; las seis reseñas en filas a todo ancho, distinto del mosaico de la franja, con el mismo agregado; las ocho marcas en una fila reglada; la sede con el mapa a pedido (cero peticiones a terceros antes, siete después, foco al marco, `q=<dirección>` codificada y nunca `0,0`); las seis preguntas nativas con `FAQPage` igual a lo visible; y el cierre con seis rutas que existen y año computado.
- **L12** (decision) — «Tasamos tu usado … el mismo día» había vuelto a la prosa de cómo trabajamos. La frase existe en `src/lib/faqs/curated.ts`, pero ese archivo es dato curado que puede haber escrito un agente en una ronda anterior, no una fuente del negocio: no la repito en la prosa de la página y la dejo señalada para que el dueño confirme si la promesa es suya. El FAQ sigue diciéndola; si no es cierta, hay que sacarla de ahí también.
- **L13** (evidence, X4) — `impeccable` en pasada degradada de un solo contexto (no hay subagentes en esta sesión): critique **27/32 Good** y audit **18/20 Excellent**, detector `[]` limpio. Aplicó dos correcciones reales (los chips del filtro a caja de oración, y el foco bermellón sobre el papel de la cotización) y rechazó tres con razón: el hint extra para un usado no numérico, una segunda aparición del agregado —el gate 69 pide cuatro— y el modo oscuro, que el pliego no pide.
- **L14** (evidence, X4) — sloplint final sobre los componentes y la hoja: **13 FAIL · 0 REFLEX · 1 WARN**. Los trece son la puerta 48 dentro del bloque de tokens scopeado, que la rama exige y el linter no reconoce fuera de `:root`; no hay un literal de color fuera del bloque. El WARN es la primera plancha lazy de la lista, bajo el pliegue, con el hero en `fetchpriority=high`. Tres anchos sin scroll lateral (375 exactos), pliegue 248–396 / 508–674 / 602–650, página de 7091 px a 1440, precio a 59,2 px, ocho planchas de fila y el hero a 1920 de ancho natural, un bermellón por pantalla.
- **L15** (evidence, cierre) — El material que falta no es código: la página tiene una sola foto propia, el playón, y las ocho planchas de unidad vienen de fotos con encuadres y luces distintas. Lo que más la mejoraría es fotografía propia del equipo y de la entrega para el bloque de la sede, y un encuadre parejo por unidad.
- **L16** (evidence, V6 cierre) — La franja de prueba repetía las mismas cuatro citas que el bloque de las seis, a dos pantallas de distancia, en una página de 7.150 px: la prueba social aparecía dos veces entera. La franja queda con dos citas como muestra y el bloque de abajo con las seis; los dos tests que fijaban cuatro se ajustaron a ese contrato y el test de igualdad ahora compara el `FAQPage`/`AutoDealer` con las seis visibles del bloque, no con la muestra.
