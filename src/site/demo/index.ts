import { composeSite } from "../compose";

import { assets, identity } from "./identity";
import { seo } from "./seo";

/**
 * The demo pack, as one object.
 *
 * It is not a site: it is the neutral data this repository ships. The seed reads
 * it to fill the one `Site` row and the demo catalogue (`prisma/seed.ts`), and
 * `productDefaults` reads its theme and assets for a column the owner has not
 * filled yet.
 *
 * These two values seed the `Site` row. They no longer reach the stylesheet: the
 * palette in `globals.css` is the single source of colour, so nothing here can
 * disagree with what the UI paints.
 */
export const demo = composeSite({
  id: "demo",
  identity,
  seo,
  assets,
});
