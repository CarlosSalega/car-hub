import Link from "next/link";

import { AdminDropdown } from "@/components/admin";
import type { SiteDefinition } from "@/site/contract";
import { sitePath } from "@/site/paths";

/** The footer: the other pages, the address, the phone, and the way into the panel. */
function siteLinks() {
  return [
    { label: "Catálogo", href: sitePath("/catalogo") },
    { label: "Últimos ingresos", href: `${sitePath()}#ingresos` },
    { label: "Por qué elegirnos", href: `${sitePath()}#porque` },
    { label: "Formas de pago", href: `${sitePath()}#pago` },
  ] as const;
}

export interface FooterSession {
  name: string | null;
  email: string;
  role: "ADMIN" | "COLLABORATOR";
}

/** The session arrives as a prop: this component also renders under `PublicQueryError`. */
export default function Footer({
  site,
  session = null,
}: {
  site: SiteDefinition;
  session?: FooterSession | null;
}) {
  const { identity, whatsapp } = site;
  const links = siteLinks();

  return (
    <footer className="py-12">
      <div className="mx-auto w-full max-w-[1320px] px-7">
        <div className="border-border grid gap-8 border-b pb-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <p className="flex items-center gap-2.5 text-base font-black tracking-[0.3em] uppercase">
              {identity.name}
            </p>
            <p className="text-muted-foreground mt-3 max-w-[42ch] text-xs leading-relaxed">
              {identity.dealerDescription} en {identity.address.locality}. Parte
              de pago, financiación y transferencia en el mismo lugar.
            </p>
          </div>

          <nav aria-label="Sitio">
            <h2 className="text-muted-foreground mb-3 font-mono text-[10px] tracking-[0.2em] uppercase">
              Sitio
            </h2>
            <ul className="text-subtle-foreground grid gap-2 text-sm">
              {links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="text-muted-foreground mb-3 font-mono text-[10px] tracking-[0.2em] uppercase">
              Contacto
            </h2>
            <ul className="text-subtle-foreground grid gap-2 text-sm">
              <li>{identity.address.display}</li>
              <li>
                <a
                  href={whatsapp.telHref}
                  className="hover:text-foreground font-mono"
                >
                  {identity.contact.phoneDisplay}
                </a>
              </li>
              {identity.social.instagram ? (
                <li>
                  <a
                    href={identity.social.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-foreground"
                  >
                    Instagram
                  </a>
                </li>
              ) : null}
              {identity.hoursDisplay.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-3 pt-5 font-mono text-[10px] tracking-[0.14em] uppercase">
          {/* The only way into `/admin` from the public site. */}
          {session ? (
            <AdminDropdown user={session} variant="text" />
          ) : (
            <Link
              href="/admin"
              className="hover:text-foreground transition-colors"
            >
              Acceso
            </Link>
          )}
          <p className="m-0 text-right">
            © {new Date().getFullYear()} {identity.copyrightHolder}
            <br />
            Derechos reservados
          </p>
        </div>
      </div>
    </footer>
  );
}
