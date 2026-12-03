import Link from "next/link";

import { withParam } from "@/lib/catalog/filter-url";
import { sitePath } from "@/site/paths";

interface BrandMarqueeProps {
  brands: { id: string; name: string }[];
}

interface BrandItem {
  id: string;
  name: string;
  href: string;
}

const ITEM =
  "text-muted-foreground hover:text-foreground font-mono text-[13px] tracking-[0.18em] uppercase transition-colors";

const SECONDS_PER_BRAND = 5;

export function BrandMarquee({ brands }: BrandMarqueeProps) {
  if (brands.length === 0) return null;

  const items: BrandItem[] = brands.map((brand) => ({
    id: brand.id,
    name: brand.name,
    href: sitePath(withParam(new URLSearchParams(), "brand", brand.id)),
  }));

  return (
    <nav
      aria-label="Marcas del catálogo"
      className="bg-card border-border border-b"
    >
      <div className="group overflow-hidden">
        <div
          data-slot="brand-marquee-track"
          className="animate-marquee flex w-max group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused] motion-reduce:animate-none"
          style={{ animationDuration: `${items.length * SECONDS_PER_BRAND}s` }}
        >
          <Row items={items} />
          <Row items={items} duplicate />
        </div>
      </div>
    </nav>
  );
}

function Row({
  items,
  duplicate = false,
}: {
  items: BrandItem[];
  duplicate?: boolean;
}) {
  return (
    <ul
      aria-hidden={duplicate || undefined}
      className="flex min-w-screen shrink-0 items-center justify-around py-4"
    >
      {items.map((item) => (
        <li key={item.id} className="flex items-center">
          {duplicate ? (
            <span className={ITEM}>{item.name}</span>
          ) : (
            <Link href={item.href} className={ITEM}>
              {item.name}
            </Link>
          )}
          <span aria-hidden className="bg-border mx-6 h-1 w-1 rounded-full" />
        </li>
      ))}
    </ul>
  );
}
