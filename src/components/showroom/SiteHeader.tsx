import Link from "next/link";

import type { SiteDefinition } from "@/site/contract";
import { sitePath } from "@/site/paths";

interface SiteHeaderProps {
  site: SiteDefinition;
  totalCars: number;
  actionHref: string;
  actionLabel: string;
}

export function SiteHeader({
  site,
  totalCars,
  actionHref,
  actionLabel,
}: SiteHeaderProps) {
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
        {site.identity.name}
      </Link>
      <div className="sr-header__side">
        <p className="sr-header__count">{count}</p>
        <a href={actionHref} className="sr-action">
          {actionLabel}
        </a>
      </div>
    </header>
  );
}
