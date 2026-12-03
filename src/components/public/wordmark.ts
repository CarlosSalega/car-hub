/**
 * One wordmark, one size.
 *
 * The same asset (`site.assets.wordmark`) is drawn by two headers: the showroom
 * masthead on the dealership home and the public header of the catálogo and the
 * ficha. They used to carry their own height (`sm:h-14` there, `md:h-5` here),
 * so the mark changed size when the visitor moved from one page to the next.
 * The height lives here now, and both headers read it: 16px on mobile (the 320px
 * budget, where it shares the row with the search toggle) and 20px from `md` up.
 *
 * The width stays `auto` on purpose. `wordmark.width`/`height` are a layout
 * reservation, not the bitmap's real size (`src/lib/site/site-definition.ts`), so
 * the aspect ratio has to come from the file itself — forcing a width would
 * squash a square mark into the demo lockup's 9.4:1 box.
 */
export const WORDMARK_CLASS = "h-4 w-auto md:h-5";
