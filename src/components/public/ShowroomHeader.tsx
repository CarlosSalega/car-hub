import Image from "next/image";
import Link from "next/link";

import type { SiteDefinition } from "@/site/contract";
import { sitePath } from "@/site/paths";
import { productDefaults } from "@/site/product";

import { SearchForm } from "./mobile-header-actions";
import { Container } from "./ui/Container";
import { WORDMARK_CLASS } from "./wordmark";

/** The home's own masthead: wordmark and search, then one row of links. */

/** The first word on one line, the rest on the next; one word stays one line. */
function splitWordmark(name: string): [string, string | null] {
  const words = name.split(/\s+/).filter(Boolean);
  const [first = name, ...rest] = words;

  return [first, rest.length > 0 ? rest.join(" ") : null];
}

export function ShowroomHeader({ site }: { site: SiteDefinition }) {
  const { identity } = site;
  const [markFirst, markSecond] = splitWordmark(identity.name);
  // `site-definition.ts` fills an empty `logoPath` with the product pack, so the
  // asset's src is what tells an uploaded logo from the default one.
  const logo = site.assets.wordmark;
  const hasOwnLogo = logo.src !== productDefaults.assets.wordmark.src;

  const navigation: ReadonlyArray<{ label: string; href: string }> = [
    { label: "Inicio", href: sitePath() },
    { label: "Últimos ingresos", href: "#ingresos" },
    { label: "Catálogo", href: sitePath("/catalogo") },
  ];

  return (
    <header className="bg-background">
      <Container className="pt-4 pb-4">
        {/* One row where it fits, and the search takes its own row on a phone,
          where a shared line would squeeze the field to a few characters. */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href={sitePath()}
            aria-label={identity.name}
            className="inline-flex min-h-9 shrink-0 items-center leading-none"
          >
            {hasOwnLogo ? (
              <Image
                src={logo.src}
                // The link carries the name: a second copy would be announced twice.
                alt=""
                width={logo.width}
                height={logo.height}
                className={WORDMARK_CLASS}
                preload
              />
            ) : (
              <>
                <span className="block text-[clamp(1.125rem,1.1vw,1.25rem)] leading-[0.9] font-bold tracking-[-0.035em]">
                  {markFirst}
                </span>
                {markSecond ? (
                  <span className="block text-[clamp(1.125rem,1.1vw,1.25rem)] leading-[0.9] font-bold tracking-[-0.035em]">
                    {markSecond}
                  </span>
                ) : null}
              </>
            )}
          </Link>

          <div className="min-w-0 sm:w-full sm:max-w-[20rem]">
            <SearchForm
              id="showroom-search"
              catalogHref={sitePath("/catalogo")}
            />
          </div>
        </div>

        <nav aria-label="Principal" className="border-border mt-3 border-t">
          <ul className="-ml-2 flex flex-wrap gap-x-4 sm:gap-x-6">
            {navigation.map((item) => (
              <li key={item.label} className="flex">
                <Link
                  href={item.href}
                  className="text-foreground inline-flex min-h-9 items-center px-2 text-sm underline-offset-4 hover:underline"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </header>
  );
}
