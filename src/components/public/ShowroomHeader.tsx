import { MapPin, Package, Phone, Wrench } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import type { SiteDefinition } from "@/site/contract";
import { sitePath } from "@/site/paths";
import { productDefaults } from "@/site/product";

import { Container } from "./ui/Container";
import { WORDMARK_CLASS } from "./wordmark";

/** The home's own masthead: wordmark, four contact units, one row of links. */

/** One published phone number, three labels. */
const PHONE_UNITS = [
  {
    label: "Ventas",
    glyph: <Phone aria-hidden="true" className="size-4" />,
  },
  {
    label: "Service",
    glyph: <Wrench aria-hidden="true" className="size-4" />,
  },
  {
    label: "Repuestos",
    glyph: <Package aria-hidden="true" className="size-4" />,
  },
] as const;

/** The first word on one line, the rest on the next; one word stays one line. */
function splitWordmark(name: string): [string, string | null] {
  const words = name.split(/\s+/).filter(Boolean);
  const [first = name, ...rest] = words;

  return [first, rest.length > 0 ? rest.join(" ") : null];
}

function ContactUnit({
  label,
  glyph,
  children,
}: {
  label: string;
  glyph: ReactNode;
  children: ReactNode;
}) {
  return (
    <li className="grid grid-cols-[16px_minmax(0,1fr)] items-start gap-x-2.5">
      <span aria-hidden="true" className="text-muted-foreground mt-0.5">
        {glyph}
      </span>
      <div className="min-w-0">
        <p className="text-muted-foreground text-[11px] leading-tight">
          {label}
        </p>
        <div className="text-foreground mt-0.5 text-[13px] leading-snug">
          {children}
        </div>
      </div>
    </li>
  );
}

export function ShowroomHeader({ site }: { site: SiteDefinition }) {
  const { identity, whatsapp } = site;
  const [markFirst, markSecond] = splitWordmark(identity.name);
  // `site-definition.ts` fills an empty `logoPath` with the product pack, so the
  // asset's src is what tells an uploaded logo from the default one.
  const logo = site.assets.wordmark;
  const hasOwnLogo = logo.src !== productDefaults.assets.wordmark.src;
  const phone = identity.contact.phoneDisplay;
  const address = identity.address.display;
  const mapsUrl = identity.mapsUrl.trim();

  const navigation: ReadonlyArray<{ label: string; href: string }> = [
    { label: "Inicio", href: sitePath() },
    { label: "Últimos ingresos", href: "#ingresos" },
    { label: "Catálogo", href: sitePath("/catalogo") },
  ];

  return (
    <header className="bg-background">
      <Container className="pt-4 pb-4">
        <div className="flex flex-wrap items-start justify-between gap-x-10 gap-y-4">
          <Link
            href={sitePath()}
            aria-label={identity.name}
            className="inline-flex min-h-9 items-center leading-none"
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

          <ul className="xs:grid-cols-2 grid w-full grid-cols-1 gap-x-5 gap-y-3 lg:w-auto lg:max-w-[640px] lg:grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] lg:gap-x-8">
            {PHONE_UNITS.map((unit) => (
              <ContactUnit
                key={unit.label}
                label={unit.label}
                glyph={unit.glyph}
              >
                <a
                  href={whatsapp.telHref}
                  className="text-foreground -my-2 inline-flex min-h-9 items-center py-2 tabular-nums hover:underline"
                >
                  {phone}
                </a>
              </ContactUnit>
            ))}

            <ContactUnit
              label="Cómo llegar"
              glyph={<MapPin aria-hidden="true" className="size-4" />}
            >
              {address ? (
                mapsUrl ? (
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground -my-2 inline-flex min-h-9 items-center py-2 hover:underline"
                  >
                    {address}
                  </a>
                ) : (
                  <span className="text-foreground">{address}</span>
                )
              ) : null}
              {identity.hoursDisplay.length > 0 ? (
                <ul className="text-muted-foreground mt-1 text-[11px]">
                  {identity.hoursDisplay.map((line) => (
                    <li key={line} className="tabular-nums">
                      {line}
                    </li>
                  ))}
                </ul>
              ) : null}
            </ContactUnit>
          </ul>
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
