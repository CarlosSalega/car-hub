# Landing redesign — «chaptered editorial»

Redesign of `/` after the audit measured 9 FAIL / 8 WARN and a 5.8/10. Authority: the
`scroll-craft` skill (grammar 2.2 Chaptered editorial); lenses: `impeccable` (audit/polish/
typeset/layout), `emil-design-eng` + `animate` (motion), `modern-web-guidance`, `accessibility`, `seo`.
Brief: `scrollcraft/builds/landing/BRIEF.md`. Score: `scrollcraft/builds/landing/SCORE.md`.

## Specs

- **S1 — Vibe.** User: «Premium cinematográfico».
- **S2 — Structure.** User: «Escenas / capítulos distintos». Not one unbroken world.
- **S3 — The peak.** User: «La tasación que devuelve un número», resolved with the user as
  «A — El hueco entre lo que tenés y el precio»: no rate, no instalment, no valuation of the visitor's
  car is computed or implied. Only real published prices.
- **S4 — Range.** User: «Editorial».
- **S5 — Sections and headings are fixed.** User: «mantener la estructura actual, osea el nombre de
  secciones».
- **S6 — Intentions are fixed.** User: «cada seccion que hoy existe tiene una intencion clara, quiero
  mantener eso». The intention table in BRIEF.md is the acceptance criterion; a section may change how
  it looks and behaves, never what the visitor gets from it, and two intentions never share a heading.
- **S7 — Skill authority.** User: «vamos por scroll-craft y utilicemos el grupo de skills que se
  combinan sin pelear». One authority for the look; the rest as lenses.
- **S8 — Nav.** User: «Folio en las tres rutas»: the folio replaces the shared masthead on landing,
  catalogue and vehicle page.
- **S9 — Hero.** User: «Portada tipográfica (fiel a la gramática)»: type on the paper ground, no media
  above the fold.
- **S10 — The baseline to beat.** The audit: 9 FAIL (no focal point, monospace off-code, 11 micro-labels,
  32 hairlines, 19 outlined boxes, 16 text blocks under 13px, emoji, gradients, shadows at rest), 8 WARN
  (14 font sizes, 15px body, 5.3:1 grey body, no footage, sideways rows, two 9911px empty middles, a
  524px blank gap, 11 moving elements), 5.8/10. The same tools must show the after.
- **S11 — No comments in code** (standing owner rule). Reasoning lives here and in Engram.

## Tasks

| ID  | Specs       | What                                                                          | Commit |
| --- | ----------- | ----------------------------------------------------------------------------- | ------ |
| T1  | S4, S10     | Landing tokens: paper, ink, one accent, the dark field, five type steps       |        |
| T2  | S8          | The folio, on the three public routes, replacing the masthead                 |        |
| T3  | S2, S9      | The title-page hero, type only, no media above the fold                       |        |
| T4  | S5, S6, S10 | «Recién llegados al salón»: parallax column, real figures counted, no cards   |        |
| T5  | S3, S7      | The peak: «el hueco», the signature move, and the hand-off to the form        |        |
| T6  | S5, S6      | «Reservar vehículo» on the new ground, unit pre-selected by the peak          |        |
| T7  | S5, S6      | «¿Cómo funciona?» and «¿Buscás 0 km?» with `reveal` and a real count          |        |
| T8  | S5, S6      | «Reseñas de Google» and «Testimonios en Reels» on the dark step               |        |
| T9  | S5, S6      | «Nuestra ubicación» with the map reveal, and «Seguinos en nuestras redes»     |        |
| T10 | S5, S6      | «Preguntas frecuentes» and the colophon footer                                |        |
| T11 | S1, S7      | The motion layer: `flow`+`in` entrances per section, reduced-motion fallbacks |        |
| T12 | S10         | After-measurement: `inspect.mjs` + `lint.mjs` side by side with the before    |        |

## Log

- **L1** (user, verbatim) — «bien, ya tenemos la estructura general de la landing page, ahora me
  gustaria auditar la landing del path raiz "/" ya que la UI es muy básica y da a entender que fue creada
  por AI sloop. En .agents tenemos una serie de skills que nos puede ayudar».
- **L2** — Audit run with `design-taste-frontend`: `lint.mjs` 62 FAIL / 11 WARN in source; `inspect.mjs`
  9 FAIL / 8 WARN on the rendered page at 1440/768/390; scored 5.8/10 against the skill's rubric, capped
  below 6 both by the remaining FAILs and by monospace/numbering/eyebrow/hairline.
- **L3** — Direction `contact-sheet` was chosen from the dealt three, then abandoned when the whole
  skill map showed `scroll-craft` demands a layered cinematic hero: the two are incompatible authorities.
  User then chose `scroll-craft` with the compatible lenses (S7).
- **L4** — Preflight of `scroll-craft` failed on ffmpeg (required) and found no `KIE_AI_API_KEY`, so the
  build uses only the project's own photographs and code-drawn media: no video acts, no generated imagery.
- **L5** — The peak's placement moved from «Reservar vehículo» to the end of the stock section, because
  that section's intention already asks «which of these can I take?» and the form must keep exactly one
  job (S6).
- **L6** — Chapter one (T1, T3, T4) landed as one commit, `1100469`, because the tokens, the title page
  and the stock spread share `page.tsx` and the landing test, and splitting them would have required
  inventing intermediate states of both. It is 1479 authored lines, past the 400-line slice the ODD
  process asks for: the slice boundary is here, at the first chapter, and the delivery shape (one PR per
  chapter, or chained PRs) is the owner's decision when publishing. Every chapter commits on its own
  from here.
- **L7** — The meter's `still-page` FAIL at 1440 is a measurement artefact, and the cause is the verification
  tool itself: `playwright-cli` writes its console logs and screenshots inside the repository, every write
  makes `next dev` recompile, and the recompile reloads the page that writes the next log. The 768 pass,
  run between reloads, counts 16+ moving elements, so the entrance layer does arm; the 1440 pass sampled a
  page that never finished hydrating. `.playwright-cli/` is now gitignored and verification runs from
  `/tmp` with the repository's binary. Measured after the meter pass: margins 88/88 at 1440, 28/28 at 768,
  16/16 at 390; zero hairlines, zero resting shadows, six real photographs, no edge text, and no gap past
  the mid-screen threshold.
- **L8** — State at hand-off: nine commits on `feat/landing-art-direction`, never pushed. Tests 214 green in
  the touched files, `tsc` clean, `prettier` clean. Verified in a real browser: the title page's 7.8vw
  headline and its 0 media above the fold, the stock spread with six units and its ±56px parallax, the
  money band answering «Alcanzás 7 de 18 unidades» with real differences and handing the chosen unit to
  the form, the process and zero-km blocks with no numbering or monospace, the reviews and reels without
  stars or empty posters, the location without pills, the FAQ and colophon without rules, and the folio.
  NOT verified in a real browser: the chapter folio's live update and the entrance layer's pacing, both
  blocked by the reload loop in L7; the tests pin their contracts and the 768 inspector pass shows the
  layer moving.
