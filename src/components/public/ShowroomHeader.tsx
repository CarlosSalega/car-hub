import Image from "next/image";
import Link from "next/link";

import type { SiteDefinition } from "@/site/contract";
import { sitePath } from "@/site/paths";
import { productDefaults } from "@/site/product";

import { Container } from "./ui/Container";
import { WORDMARK_CLASS } from "./wordmark";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

function splitWordmark(name: string): [string, string | null] {
  const words = name.split(/\s+/).filter(Boolean);
  const [first = name, ...rest] = words;

  return [first, rest.length > 0 ? rest.join(" ") : null];
}

function HeaderSearch({ catalogHref }: { catalogHref: string }) {
  return (
    <form
      role="search"
      action={catalogHref}
      className="flex w-full min-w-0 items-center gap-3"
    >
      <label htmlFor="showroom-search" className="sr-only">
        Buscar en el catálogo
      </label>
      <input
        id="showroom-search"
        type="search"
        name="q"
        placeholder="Marca, modelo o versión"
        className={`text-body placeholder:text-muted-foreground min-h-9 w-full min-w-0 flex-1 px-0 ${FOCUS_RING}`}
      />
      <button
        type="submit"
        className={`text-fine min-h-9 shrink-0 cursor-pointer underline-offset-4 hover:underline ${FOCUS_RING}`}
      >
        Buscar
      </button>
    </form>
  );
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
    <header>
      <Container className="pt-6 pb-2">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
          <Link
            href={sitePath()}
            aria-label={identity.name}
            className="inline-flex min-h-9 shrink-0 flex-col justify-center leading-none"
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
                <span className="text-lead block leading-none font-bold">
                  {markFirst}
                </span>
                {markSecond ? (
                  <span className="text-lead block leading-none font-bold">
                    {markSecond}
                  </span>
                ) : null}
              </>
            )}
          </Link>

          <nav aria-label="Principal" className="mr-auto min-w-0">
            <ul className="flex flex-wrap items-center gap-x-5 gap-y-1">
              {navigation.map((item) => (
                <li key={item.label} className="flex">
                  <Link
                    href={item.href}
                    className={`text-fine text-muted-foreground hover:text-foreground inline-flex min-h-9 items-center underline-offset-4 hover:underline ${FOCUS_RING}`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="w-full min-w-0 sm:w-[18rem] sm:shrink-0">
            <HeaderSearch catalogHref={sitePath("/catalogo")} />
          </div>
        </div>
      </Container>
    </header>
  );
}
