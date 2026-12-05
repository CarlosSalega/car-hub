import Image from "next/image";
import Link from "next/link";

import type { SiteDefinition } from "@/site/contract";
import { sitePath } from "@/site/paths";
import { productDefaults } from "@/site/product";

interface SiteHeaderProps {
  site: SiteDefinition;
  totalCars: number;
}

export function SiteHeader({ site, totalCars }: SiteHeaderProps) {
  const logo = site.assets.wordmark;
  const hasOwnLogo = logo.src !== productDefaults.assets.wordmark.src;
  const count =
    totalCars === 0
      ? "Sin unidades publicadas"
      : `${totalCars} ${totalCars === 1 ? "unidad publicada" : "unidades publicadas"}`;

  return (
    <header className="sr-header">
      <Link
        href={sitePath()}
        aria-label={site.identity.name}
        className="sr-wordmark"
      >
        {hasOwnLogo ? (
          <Image
            src={logo.src}
            alt=""
            width={logo.width}
            height={logo.height}
            priority
          />
        ) : (
          site.identity.name
        )}
      </Link>
      <div className="sr-header__side">
        <p className="sr-header__count">{count}</p>
        <a href={site.whatsapp.href} className="sr-action">
          Consultar
        </a>
      </div>
    </header>
  );
}
