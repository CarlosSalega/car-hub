import { MapPin, Package, Phone, Wrench } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import type { SiteDefinition } from "@/site/contract";
import { sitePath } from "@/site/paths";
import { productDefaults } from "@/site/product";

import { Container } from "./ui/Container";
import { WORDMARK_CLASS } from "./wordmark";

/**
 * The home's own header block (T8, S6).
 *
 * The artboard this redesign ships prints the site as a catalogue masthead:
 * its wordmark on the left, sized exactly as `SiteHeader` sizes it, four
 * quick-contact units beside it, and one navigation row under them. That
 * composition is the
 * home's, so it is a home-only component: `SiteHeader` is shared with the
 * catalogue and the ficha, and changing its shape for one page would redesign two
 * others by accident.
 *
 * Five decisions worth keeping:
 *
 * 1. **The mark is the site's own, or its name.** A site whose row carries a logo
 *    (`logoPath`) draws that logo; a site without one draws the name split in two
 *    lines, derived from it (first word, then the rest) instead of a hand-written
 *    tagline nobody supplied. `site-definition.ts` fills an empty column with the
 *    product's own pack, so the path is what tells the two cases apart — and
 *    dropping the logo here would lose a mark the site had uploaded. `aria-label`
 *    keeps the spoken name whole in both branches, because the visual break is
 *    typography, not punctuation.
 * 2. **Every unit prints a fact the row holds.** `Site` has one published phone
 *    and one address, so Ventas, Service and Repuestos print that same number
 *    rather than three numbers the schema cannot tell apart — and the hours are
 *    the ones `readHours` derived, under the address that is open at them.
 * 3. **No filled discs.** The four units used to wear 34 px circles in `--primary`,
 *    which made the masthead the loudest thing above the fold and spent the page's
 *    one primary fill on decoration: the fill is the hero's action now, and the
 *    glyphs are `--muted-foreground` marks beside their facts. The label is one
 *    step smaller than the value it names, so the number leads and the label
 *    annotates it — three labels over one number is a contact block, not three
 *    services.
 * 4. **The navigation is a row of links under a rule, not a strip of boxes.**
 *    Three equal bordered cells centred in a white band read as a generated
 *    table; a left-aligned row on a hairline reads as a masthead, and it is the
 *    same row at 320 px as at 1440 px. Only the destinations the landing really
 *    has are links: this product ships a catalogue, a car page and the three
 *    blocks of this landing, so the row is home, the arrivals and the catalogue —
 *    a navigation that offers a visitor a dead end is worse than a short one.
 * 5. **The one container owns the gutters.** The masthead reads `Container`
 *    instead of writing the measure a third time.
 */

/** The three labels the one published phone number answers for. */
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
  // `site-definition.ts` substitutes the product's asset pack when the row has no
  // `logoPath`, so the path is the observable difference between "this site
  // uploaded a logo" and "it did not".
  const logo = site.assets.wordmark;
  const hasOwnLogo = logo.src !== productDefaults.assets.wordmark.src;
  const phone = identity.contact.phoneDisplay;
  const address = identity.address.display;
  const mapsUrl = identity.mapsUrl.trim();

  // The anchors are the blocks this page really renders (`LatestArrivals`); the
  // routes are the two pages that exist. `sitePath` builds the ones that leave
  // this document.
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
                // The link carries the name: a second copy on the image would be
                // announced twice.
                alt=""
                width={logo.width}
                height={logo.height}
                // One wordmark, one size: the catálogo and the ficha draw the same
                // asset through `SiteHeader`, with this same class.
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

          {/* One column at 320 px, where a 12-character number and a label do not
              fit two abreast without breaking mid-number; two from `xs`, four
              from `lg`, where they sit on the wordmark's row. */}
          <ul className="xs:grid-cols-2 grid w-full grid-cols-1 gap-x-5 gap-y-3 lg:w-auto lg:max-w-[640px] lg:grid-cols-4 lg:gap-x-8">
            {/* Ventas, Service and Repuestos are the same unit: one published
                phone number, three labels. The rows are built from one list so
                the three never drift, and the number is a 36px target (S10). */}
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

        {/* A row of links on a hairline, left-aligned and the same at every
            width — not three bordered cells centred in a white band. */}
        <nav aria-label="Principal" className="border-border mt-3 border-t">
          {/* `-ml-2` cancels the first link's padding so the row's text starts on
              the same line as the wordmark, while every link keeps a 36px-wide
              target of its own. */}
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
