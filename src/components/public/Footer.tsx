import Link from "next/link";

import { withParam } from "@/lib/catalog/filter-url";
import type { SiteDefinition } from "@/site/contract";
import { sitePath } from "@/site/paths";

import { NETWORKS, NetworkIcon } from "./SocialBand";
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

const LABEL =
  "text-muted-foreground font-mono text-[0.6875rem] tracking-[0.16em] uppercase";

const LINK =
  "text-muted-foreground hover:text-foreground focus-visible:ring-ring inline-flex min-h-9 items-center gap-2 text-sm leading-[1.5] underline-offset-4 transition-colors hover:underline focus-visible:ring-2 focus-visible:outline-none";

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
    <footer className="border-border border-t">
      <Container>
        <div className="grid gap-x-8 gap-y-9 py-10 sm:grid-cols-2 sm:py-12 lg:grid-cols-12 lg:gap-x-10">
          <div className="min-w-0 lg:col-span-4">
            <p className="text-[1.0625rem] leading-[1.25] font-bold tracking-[-0.02em] wrap-anywhere">
              {identity.name}
            </p>
            <p className="text-muted-foreground mt-2 max-w-[38ch] text-sm leading-[1.6] text-pretty wrap-anywhere">
              {identity.dealerDescription}
            </p>

            <address className="mt-4 text-sm leading-[1.6] not-italic">
              <span className="text-muted-foreground block wrap-anywhere">
                {identity.address.display}
              </span>
              {hasPhone ? (
                <a
                  href={whatsapp.telHref}
                  className="focus-visible:ring-ring mt-1 inline-flex min-h-9 max-w-full items-center font-mono text-[0.8125rem] tracking-[0.08em] underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:outline-none"
                >
                  {identity.contact.phoneDisplay}
                </a>
              ) : null}
            </address>
          </div>

          <nav
            aria-labelledby="footer-sitio-title"
            className="min-w-0 lg:col-span-2"
          >
            <h2 id="footer-sitio-title" className={LABEL}>
              Sitio
            </h2>
            <ul className="mt-1 grid list-none p-0">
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

          <div className="min-w-0 lg:col-span-3">
            <h2 className={LABEL}>Contacto</h2>
            <ul className="mt-1 grid list-none p-0">
              {hasWhatsapp ? (
                <li>
                  <a href={whatsapp.href} {...OUTBOUND} className={LINK}>
                    WhatsApp
                  </a>
                </li>
              ) : null}
              {identity.mapsUrl ? (
                <li>
                  <a href={identity.mapsUrl} {...OUTBOUND} className={LINK}>
                    Cómo llegar
                  </a>
                </li>
              ) : null}
            </ul>

            {identity.hoursDisplay.length > 0 ? (
              <ul className="border-border text-muted-foreground mt-3 grid list-none gap-0.5 border-t p-0 pt-3 font-mono text-[0.75rem] leading-[1.5] tracking-[0.02em]">
                {identity.hoursDisplay.map((line) => (
                  <li key={line} className="wrap-anywhere">
                    {line}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          {networks.length > 0 ? (
            <div className="min-w-0 lg:col-span-3">
              <h2 className={LABEL}>Redes</h2>
              <ul className="mt-1 grid list-none p-0">
                {networks.map((network) => (
                  <li key={network.key}>
                    <a href={network.href} {...OUTBOUND} className={LINK}>
                      <NetworkIcon network={network.key} />
                      <span className="truncate">{network.name}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        <div className="border-border flex flex-col gap-1 border-t py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-muted-foreground m-0 font-mono text-[0.6875rem] tracking-[0.12em] wrap-anywhere uppercase">
            © {new Date().getFullYear()} {identity.copyrightHolder}
          </p>
          <Link
            href="/admin"
            className="text-muted-foreground hover:text-foreground focus-visible:ring-ring inline-flex min-h-9 items-center font-mono text-[0.6875rem] tracking-[0.12em] uppercase underline-offset-4 transition-colors hover:underline focus-visible:ring-2 focus-visible:outline-none"
          >
            Acceso
          </Link>
        </div>
      </Container>
    </footer>
  );
}
