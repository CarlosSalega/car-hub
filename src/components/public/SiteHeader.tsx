import Image from "next/image";
import Link from "next/link";

import type { SiteDefinition } from "@/site/contract";
import { sitePath } from "@/site/paths";

import { MobileHeaderActions, SearchForm } from "./mobile-header-actions";
import { SiteNav } from "./site-nav";
import { WORDMARK_CLASS } from "./wordmark";

/**
 * The public header, shared by the catalogue and the car page. No client identity
 * here: `src/site/__tests__/brand-leak.test.ts` fails on a literal.
 */
const SECTIONS = [
  { label: "Ingresos", href: "#ingresos" },
  { label: "Por qué", href: "#porque" },
  { label: "Pago", href: "#pago" },
  { label: "Tasación", href: "#tasacion" },
  { label: "Reseñas", href: "#resenas" },
  { label: "Contacto", href: "#contacto" },
] as const;

export function SiteHeader({ site }: { site: SiteDefinition }) {
  const { identity, whatsapp } = site;

  return (
    <header className="border-border bg-background/95 sticky top-0 z-40 w-full border-b backdrop-blur">
      <div className="relative mx-auto flex min-h-[56px] w-full max-w-[1320px] items-center gap-2 px-4 py-2 md:min-h-[68px] md:gap-6 md:px-8 xl:gap-8">
        <Link
          href={sitePath()}
          className="flex shrink-0 items-center transition-opacity hover:opacity-80"
        >
          <Image
            src={site.assets.wordmark.src}
            alt={identity.name}
            width={site.assets.wordmark.width}
            height={site.assets.wordmark.height}
            className={WORDMARK_CLASS}
            preload
          />
        </Link>

        <SiteNav sections={SECTIONS} />

        <div className="ml-auto hidden w-full max-w-[340px] flex-1 basis-[200px] md:block">
          <SearchForm id="site-search" catalogHref={sitePath("/catalogo")} />
        </div>

        <a
          href={whatsapp.href}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-primary hover:bg-primary/90 hidden h-11 shrink-0 items-center justify-center px-5 font-mono text-[11px] font-bold tracking-[0.16em] whitespace-nowrap text-black uppercase transition-colors md:flex"
        >
          WhatsApp
        </a>

        <MobileHeaderActions sections={SECTIONS} />
      </div>
    </header>
  );
}
