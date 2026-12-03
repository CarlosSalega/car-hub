import Link from "next/link";

import { PRODUCT } from "@/site/product";

/**
 * The product's plate on a centred shell — the `(auth)` screens and the panel's
 * login.
 *
 * The wordmark is **text from `PRODUCT`**, never the site's logo image: these
 * screens ask for a credential before the panel has read anything, and the
 * public site is where a visitor should be reading the business's name. A text
 * wordmark also cannot distort: the pack's wordmark is a 179×19 strip, and any
 * square container bends it into an unreadable blob.
 */
export function ProductPlate() {
  return (
    <Link
      href="/"
      aria-label={PRODUCT.name}
      className="focus-visible:ring-ring inline-flex items-center rounded-sm text-[13px] font-black tracking-[0.14em] uppercase transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
    >
      {PRODUCT.name}
    </Link>
  );
}
