import Image from "next/image";
import Link from "next/link";

import type { SiteDefinition } from "@/site/contract";
import { sitePath } from "@/site/paths";
import { productDefaults } from "@/site/product";

import { SearchForm } from "./mobile-header-actions";
import { Container } from "./ui/Container";
import { WORDMARK_CLASS } from "./wordmark";

function splitWordmark(name: string): [string, string | null] {
  const words = name.split(/\s+/).filter(Boolean);
  const [first = name, ...rest] = words;

  return [first, rest.length > 0 ? rest.join(" ") : null];
}

export function ShowroomHeader({ site }: { site: SiteDefinition }) {
  const { identity } = site;
  const [markFirst, markSecond] = splitWordmark(identity.name);
  const logo = site.assets.wordmark;
  const hasOwnLogo = logo.src !== productDefaults.assets.wordmark.src;

  const navigation: ReadonlyArray<{ label: string; href: string }> = [
    { label: "Inicio", href: sitePath() },
    { label: "Últimos ingresos", href: "#ingresos" },
    { label: "Catálogo", href: sitePath("/catalogo") },
  ];

  return (
    <header className="border-ink bg-paper text-ink border-b-2">
      <Container className="pt-4 pb-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href={sitePath()}
            aria-label={identity.name}
            className="inline-flex min-h-9 shrink-0 items-center leading-none"
          >
            {hasOwnLogo ? (
              <Image
                src={logo.src}
                alt=""
                width={logo.width}
                height={logo.height}
                className={WORDMARK_CLASS}
                preload
              />
            ) : (
              <>
                <span className="font-display tracking-display block text-[clamp(1.125rem,1.1vw,1.25rem)] leading-[0.9] font-bold">
                  {markFirst}
                </span>
                {markSecond ? (
                  <span className="font-display tracking-display block text-[clamp(1.125rem,1.1vw,1.25rem)] leading-[0.9] font-bold">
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

        <nav aria-label="Principal" className="border-rule mt-3 border-t">
          <ul className="-ml-2 flex flex-wrap gap-x-4 sm:gap-x-6">
            {navigation.map((item) => (
              <li key={item.label} className="flex">
                <Link
                  href={item.href}
                  className="text-ink hover:decoration-ember font-body inline-flex min-h-9 items-center px-2 text-sm whitespace-nowrap underline decoration-1 underline-offset-4 transition-colors duration-150 ease-out motion-reduce:transition-none"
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
