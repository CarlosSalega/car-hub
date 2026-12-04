import Link from "next/link";

import { withParam } from "@/lib/catalog/filter-url";
import { sitePath } from "@/site/paths";

import { Container } from "./ui/Container";

interface BrandMarqueeProps {
  brands: { id: string; name: string }[];
}

interface BrandItem {
  id: string;
  name: string;
  href: string;
}

export function BrandMarquee({ brands }: BrandMarqueeProps) {
  if (brands.length === 0) return null;

  const items: BrandItem[] = brands.map((brand) => ({
    id: brand.id,
    name: brand.name,
    href: sitePath(withParam(new URLSearchParams(), "brand", brand.id)),
  }));

  return (
    <nav aria-label="Marcas del catálogo" className="text-body py-6 sm:py-8">
      <Container>
        <ul className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                href={item.href}
                className="text-muted-foreground hover:text-foreground underline-offset-4 transition-colors hover:underline"
              >
                {item.name}
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </nav>
  );
}
