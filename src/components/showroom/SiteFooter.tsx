import Link from "next/link";

import type { SiteDefinition } from "@/site/contract";
import { sitePath } from "@/site/paths";

interface SiteFooterProps {
  site: SiteDefinition;
}

export function SiteFooter({ site }: SiteFooterProps) {
  const { identity, whatsapp } = site;

  return (
    <footer className="sr-footer">
      <p className="sr-footer__name">{identity.name}</p>
      <p className="sr-footer__facts">
        {identity.address.display} ·{" "}
        <a href={whatsapp.telHref}>{identity.contact.phoneDisplay}</a>
      </p>
      {identity.hoursDisplay.length > 0 ? (
        <ul className="sr-footer__hours">
          {identity.hoursDisplay.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      ) : null}
      <nav aria-label="Sitio" className="sr-footer__nav">
        <Link href={sitePath()}>Inicio</Link>
        <Link href={sitePath("/catalogo")}>Catálogo</Link>
        <Link href={`${sitePath("/catalogo")}?maxKm=0`}>Autos 0 km</Link>
        <a href="#permuta">Tu usado</a>
        <a href="#como-trabajamos">Cómo trabajamos</a>
        <a href="#consulta">Consultar</a>
      </nav>
      <p className="sr-footer__legal">
        © {new Date().getFullYear()} {identity.copyrightHolder} ·{" "}
        <Link href="/admin">Acceso</Link>
      </p>
    </footer>
  );
}
