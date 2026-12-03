import Image from "next/image";
import Link from "next/link";

import { adminHeaderContent } from "@/data/admin-header";
import type { SiteDefinition } from "@/site/contract";
import { sitePath } from "@/site/paths";

/**
 * The panel's logo block.
 *
 * `site` arrives as a prop from the layout, which reads the `Site` row once per
 * request: the wordmark and the monogram belong to the site the panel manages,
 * and a module-scope read here would freeze one deployment's identity into the
 * bundle.
 */
export function AdminLogo({ site }: { site: SiteDefinition }) {
  const { logo, mark } = adminHeaderContent(site);

  return (
    <Link
      href={sitePath()}
      className="flex shrink-0 items-center gap-2 group-data-[collapsible=icon]:justify-center"
    >
      <Image
        src={logo.src}
        alt={logo.alt}
        width={logo.width}
        height={logo.height}
        className={logo.className}
        preload
      />
      <Image
        src={mark.src}
        alt={mark.alt}
        width={mark.width}
        height={mark.height}
        className={mark.className}
      />
    </Link>
  );
}
