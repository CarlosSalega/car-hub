# Landing v7 — el mercado del salón

Rama `feat/landing-v7`, cortada de `feat/landing-v6` en `2c66e46`. Las otras cinco ramas de diseño
quedan intactas: `feat/landing-rebuild` (Terrazzo), `feat/landing-v4` (pared de prints),
`feat/landing-v5` (Console), `feat/landing-v6` (Broadside) y `archive/landing-art-direction-v1`.

## El pedido, verbatim

> «creemos una rama nueva y hagamos otro rediseño desde 0 en ella, ya hemos utilizado ux ui pro max?»

## Specs

- **S1** — El rediseño es de `/` y de nada más. `/catalogo`, `/autos/<slug>`, el 404 y `/admin`
  siguen como están en `feat/landing-v6`.
- **S2** — La página vende usados y 0km y produce consultas: cada camino termina en el formulario que
  ya archiva un `Lead` por `POST /api/leads` o en el teléfono/WhatsApp del `Site`. No se agrega otro
  camino de escritura ni se toca el modelo ni la validación.
- **S3** — Nada inventado: stock, precios, años, kilómetros, marcas, reseñas, dirección y horarios
  salen de la base o de la fila `Site`. Ninguna tasa, cuota, plazo, cliente ni métrica que el repo no
  tenga.
- **S4** — Autoridad: **`ui-ux-pro-max`**, por primera vez en las cinco rondas. Sistema derivado con
  `search.py --design-system` (producto `automotive classifieds price list trust`, dials variance 4 /
  motion 4 / density 4) más las consultas puntuales de `color` y `typography`:
  - **Patrón** `Marketplace / Directory` — la búsqueda es la CTA principal, después categorías,
    listado destacado y confianza.
  - **Estilo** `Flat Design` — 2D, sin sombras ni gradientes, líneas limpias, tipografía al mando,
    iconos SVG, carga rápida.
  - **Paleta** `Automotive/Car Dealership` — `#1E293B` primario, `#334155` secundario, `#DC2626`
    acento/CTA, `#F8FAFC` fondo, `#0F172A` texto, `#E9EDF1` muted, `#475569` muted-foreground,
    `#E2E8F0` borde.
  - **Tipografía** `Sports/Fitness` — Barlow Condensed 400–700 para titulares y precios, Barlow
    300–700 para el cuerpo.
  - **Motion** del tier Standard del sistema, recortado a lo que el propio sistema manda: sin
    `back.out` sobre datos, transiciones de 150–200 ms, `prefers-reduced-motion` respetado.
  - **Anti-patrones del sistema, vinculantes**: nada de sombras ni gradientes, iconos SVG (nunca
    emoji), etiquetas visibles en los formularios (nunca sólo placeholder), cuerpo ≥ 12 px, blancos
    táctiles ≥ 44 px, contraste de texto 4.5:1, foco visible, sin scroll horizontal.
- **S5** — Gramática de la página, en este orden: cabecera con las dos puertas y el teléfono · hero de
  búsqueda con el conteo real en el botón · categorías reales (0 km / usadas / permuta) · el listado
  destacado · la permuta · cómo trabajamos · reseñas · marcas · sede con mapa · preguntas · cierre.
- **S6** — Sin comentarios en el código nuevo; la hoja nueva lleva el sello del sistema derivado en
  sus primeras líneas.
- **S7** — El dev server del dueño no se reinicia ni se compite. Verificación contra
  `http://localhost:3000`.

## Tasks

| ID  | Qué                                                                                                                            | Estado |
| --- | ------------------------------------------------------------------------------------------------------------------------------ | ------ |
| T1  | Superficie `market`: hoja, tipos, layout, cabecera con buscador y teléfono, hero de búsqueda, categorías y franja de confianza | hecho  |
| T2  | El listado destacado y la permuta como segundo camino                                                                          | hecho  |
| T3  | Cómo trabajamos, reseñas, marcas, sede con mapa, preguntas y cierre                                                            | hecho  |
| T4  | Barrido: chequeos del sistema (a11y, touch, contraste, motion), impeccable, tres anchos e informe                              |        |

## Log

- **L1** (user, verbatim) — ver «El pedido, verbatim».
- **L2** (evidence) — `ui-ux-pro-max` no se había usado en ninguna de las cuatro rondas anteriores:
  `grep -rn "ui-ux-pro-max" odd/` no devuelve nada, no hay commit que lo nombre, y su única aparición
  en el repo es `skills-lock.json:169`. Las autoridades anteriores fueron `scroll-craft` (ronda uno),
  `hallmark 2.0.0` (rebuild/Terrazzo, v5/Console, v6/Broadside) y `design-taste-frontend` (v4).
- **L3** (decision) — Tres sistemas se pidieron al motor y se evaluaron. Se elige `Marketplace /
Directory` + `Flat Design` porque es el único registro que ninguna de las cuatro rondas tocó: las
  anteriores fueron editorial callado (v4), panel oscuro de instrumentos (v5) y aviso clasificado con
  capitales de madera (v6). Se descarta el sistema `Brutalism` (dials 8) porque su registro —tinta
  cruda, bordes visibles, Syncopate y Space Mono— repite la zona de v6 y su cuerpo monoespaciado
  castiga la prosa en castellano. Se descarta `Liquid Glass` + `Scroll-Triggered Storytelling` porque
  el relato por capítulos ya se rechazó en la ronda uno y el vidrio de Apple no es el material de un
  playón.
- **L4** (decision) — Se conserva la paleta y la tipografía que el motor devuelve para la categoría en
  lugar de autorizar otras: `Automotive/Car Dealership` y `Sports/Fitness (Barlow Condensed + Barlow)`
  son las entradas de la base para este producto, no una elección de gusto por encima de ella.
- **L5** (decision) — La rama reemplaza a v6 en el árbol, como v5 reemplazó a v4: `(broadside)` y
  `src/components/broadside/` salen de esta rama (viven en `feat/landing-v6`), para que el árbol tenga
  una sola landing.
- **L6** (evidence, T1) — El pliegue: titular en Barlow Condensed, el conteo real en tres cifras (18
  publicadas, 3 sin kilómetros, 8 marcas), la plancha del salón y el buscador como objeto dominante. El
  buscador es un `GET` de verdad a `/catalogo` con los tres parámetros que el catálogo ya lee (`q`,
  `brand`, `maxKm`) y el botón dice el stock real, `Buscar entre 18 unidades`; cada campo lleva etiqueta
  visible, nunca sólo placeholder. Las categorías no prometen nada: 3 sin kilómetros y 15 usadas salen
  de `getPublicCarsCount`, y la tercera puerta ancla a la permuta.
- **L7** (decision, T1) — La cabecera quedó con las puertas y el teléfono, sin un segundo buscador: el
  buscador vive en el pliegue y dos formularios de búsqueda a un palmo no son el patrón. S5 se corrigió
  para decir lo que la página hace.
- **L8** (decision, T1) — El cierre entró en T1 y no en T3: sin él la página termina en la franja de
  prueba y se lee inacabada en cada revisión intermedia. T3 lo que agrega es la revisión de las rutas
  del cierre cuando existan las secciones que enlaza.
- **L9** (decision, T1) — El `FAQPage` no se emite todavía: las preguntas visibles llegan en T3, y
  declarar en el marcado estructurado lo que la página no muestra es lo que el proyecto prohíbe. Hasta
  entonces la página declara sólo el `AutoDealer`, y el test lo fija en negativo.
- **L10** (evidence, T2) — El stock y la permuta entraron como `#stock`, `#permuta` y `#consulta`. El
  listado es un directorio de tarjetas, no la lista de precios de v6: ocho filas `AVAILABLE` de
  `getPublicLatestCars(8)`, cada una con su foto, año, combustible, kilómetros y precio final, y las
  tres fichas de filtro cuentan sobre esas filas, no sobre los totales globales. La permuta conserva la
  aritmética auditada de la rama hermana (39.500.000 contra 30.000.000 deja `Te quedan $ 9.500.000`;
  contra 100.000.000, `Cubrís el precio final`) y cierra en dos puertas reales: el WhatsApp del `Site` y
  la ficha de la unidad, que archiva el lead. Sin tasa, sin cuota, sin plazo, y sin lectura alguna
  mientras no haya un número tipeado.
- **L11** (decision, T2) — La consulta es **un** formulario y reusa `useLeadSubmission` sin tocar
  `src/components/leads/`: la validación, el honeypot y la atribución siguen siendo una sola
  implementación, y el camino de escritura sigue siendo `POST /api/leads`. La diferencia con v6 es que
  la página ahora sí ofrece el formulario, en lugar de dejar sólo el teléfono.
- **L12** (evidence, T3) — Los cinco bloques que faltaban, reconstruidos sobre los hechos de la rama
  hermana y no inventados: cómo trabajamos en tres pasos (tasación, saldo a crédito por +Autos/BNA o
  prendario con montos, plazos y tasas a cargo del banco, y papeles y verificación acá), las seis
  reseñas en filas con el agregado real, las ocho marcas en una fila reglada sin logos, la sede con el
  mapa a pedido —cero pedidos a terceros antes del clic, uno después, `q` con la dirección codificada y
  nunca `0,0`, foco al marco— y las seis preguntas nativas con su `FAQPage`. La franja de prueba sigue
  mostrando **una** cita como muestra y el bloque de abajo las seis: el `<h2>` de cada sección y la
  lista ordenada de titulares quedaron fijados por test.
- **L13** (decision, T3) — Vuelve la frase que ya estaba señalada en v6: «Tasamos tu usado … el mismo
  día» vive en `src/lib/faqs/curated.ts`, que es dato curado y puede haberlo escrito un agente en una
  ronda anterior. La prosa de la página no la repite (`Cómo trabajamos` dice lo que se hace, no cuándo),
  pero el FAQ la sigue diciendo. Si la promesa no es del negocio, hay que sacarla también de ahí: es una
  pregunta para el dueño, no una decisión de la página.
- **L14** (evidence, T3) — Gate: 19 tests de la landing en verde (11 previos + 8 nuevos), `tsc` 0
  errores, prettier limpio.
- **L15** (evidence, T4) — Barrido medido en 1440 / 768 / 375 / 320 con servidor propio en 3100 (el 3000
  del dueño nunca se tocó). Sin scroll horizontal en ningún ancho; contrastes calculados desde
  `getComputedStyle`: cuerpo 17,06:1, lead 9,9:1, atenuado 7,24:1, rojo de acción 4,83:1 sobre su relleno,
  cierre 14,63:1. Foco: un Tab lleva al wordmark con anillo de 3 px. `prefers-reduced-motion` colapsa las
  transiciones. Las nueve imágenes llevan `width`, `height` y `alt`. Un `h1`, un `main`, un `footer`, diez
  `h2` en el orden que los tests fijan y las once secciones con su `aria-labelledby`. El mapa sigue sin
  pedir nada a terceros hasta el clic: cero `iframe` antes, uno después con la dirección codificada, foco
  al marco.
- **L16** (evidence, T4) — Cuatro defectos probados por medición y corregidos, todos en la hoja: el
  wordmark medía 36 px de alto y el pie 40 px (ambos a 44), la cabecera rompía el ancho a 320 px y las
  puertas se recortaban en x=352, y —el peor— los bloques `@media` de 1024/720 estaban escritos **antes**
  de las reglas base que debían pisar, así que no aplicaban nunca: la permuta seguía a dos columnas a
  375 px. Movidos al final de la hoja, la página vuelve a apilar como se escribió en T1–T3.
- **L17** (decision, T4) — El checkbox de consentimiento mide 20×20 y se deja así: su etiqueta tiene 44 px
  de alto y conmuta el control, así que el blanco efectivo cumple; agrandarlo a 44 sería una decisión de
  diseño, no una corrección. Y `pnpm lint` sigue sin poder correr por el `eslint-plugin-react-hooks`
  ausente: se reporta, no se instala.
