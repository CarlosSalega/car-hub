import Link from "next/link";

import { withParam } from "@/lib/catalog/filter-url";
import type { SiteDefinition } from "@/site/contract";
import { sitePath } from "@/site/paths";

import { NETWORKS } from "./SocialBand";
import { FLOW_PART } from "./flow";
import { Container } from "./ui/Container";

const SITE_LINKS = [
  { label: "Catálogo", href: sitePath("/catalogo"), hash: false },
  {
    label: "Autos 0 km",
    href: sitePath(withParam(new URLSearchParams(), "maxKm", "0")),
    hash: false,
  },
  { label: "Últimos ingresos", href: sitePath("/#ingresos"), hash: true },
  { label: "Reservar", href: sitePath("/#reserva"), hash: true },
  { label: "¿Cómo funciona?", href: sitePath("/#como-funciona"), hash: true },
] as const;

const LINK =
  "text-fine inline-flex min-h-9 items-center underline-offset-4 hover:underline focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none";

const LINK_ROW = "flex list-none flex-wrap items-baseline gap-x-6 p-0";

const OUTBOUND = {
  target: "_blank",
  rel: "noopener noreferrer",
} as const;

export default function Footer({ site }: { site: SiteDefinition }) {
  const { identity, whatsapp } = site;
  const hasPhone = identity.contact.phoneRaw !== "";
  const hasWhatsapp = whatsapp.digits !== "";

  const networks = NETWORKS.flatMap((network) => {
    const href = identity.social[network.key];

    return href ? [{ ...network, href }] : [];
  });

  return (
    <footer data-flow="">
      <Container>
        <div className="grid min-w-0 gap-x-10 gap-y-10 pt-14 pb-10 sm:pt-16 lg:grid-cols-12 lg:pt-20 lg:pb-12">
          <div
            data-flow-part=""
            className={`min-w-0 lg:col-span-5 ${FLOW_PART}`}
          >
            <p className="text-heading max-w-[14ch] text-balance wrap-anywhere">
              {identity.name}
            </p>

            <p className="text-body text-muted-foreground mt-4 max-w-[42ch] text-pretty wrap-anywhere">
              {identity.dealerDescription}
            </p>
          </div>

          <div
            data-flow-part=""
            className={`min-w-0 lg:col-span-6 lg:col-start-7 ${FLOW_PART}`}
          >
            <address className="text-fine text-muted-foreground not-italic">
              <span className="text-body text-foreground block wrap-anywhere">
                {identity.address.display}
              </span>

              {hasPhone ? (
                <a href={whatsapp.telHref} className={`${LINK} mt-2`}>
                  {identity.contact.phoneDisplay}
                </a>
              ) : null}

              {identity.hoursDisplay.length > 0 ? (
                <span className="mt-2 flex flex-col gap-0.5">
                  {identity.hoursDisplay.map((line) => (
                    <span key={line} className="wrap-anywhere">
                      {line}
                    </span>
                  ))}
                </span>
              ) : null}
            </address>

            <div className="mt-5 flex flex-wrap items-baseline gap-x-6">
              {hasWhatsapp ? (
                <a href={whatsapp.href} {...OUTBOUND} className={LINK}>
                  WhatsApp
                </a>
              ) : null}
              {identity.mapsUrl ? (
                <a href={identity.mapsUrl} {...OUTBOUND} className={LINK}>
                  Cómo llegar
                </a>
              ) : null}
            </div>

            <nav aria-label="Sitio" className="mt-1">
              <ul className={LINK_ROW}>
                {SITE_LINKS.map((link) =>
                  link.hash ? (
                    <li key={link.href}>
                      <a href={link.href} className={LINK}>
                        {link.label}
                      </a>
                    </li>
                  ) : (
                    <li key={link.href}>
                      <Link href={link.href} className={LINK}>
                        {link.label}
                      </Link>
                    </li>
                  ),
                )}
              </ul>
            </nav>

            {networks.length > 0 ? (
              <ul aria-label="Redes" className={`${LINK_ROW} mt-1`}>
                {networks.map((network) => (
                  <li key={network.key}>
                    <a href={network.href} {...OUTBOUND} className={LINK}>
                      {network.name}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>

        <div
          data-flow-part=""
          className={`flex flex-col gap-1 py-6 sm:flex-row sm:items-baseline sm:justify-between ${FLOW_PART}`}
        >
          <p className="text-fine text-muted-foreground m-0 wrap-anywhere">
            © {new Date().getFullYear()} {identity.copyrightHolder}
          </p>
          <Link href="/admin" className={`${LINK} text-muted-foreground`}>
            Acceso
          </Link>
        </div>
      </Container>
    </footer>
  );
}
