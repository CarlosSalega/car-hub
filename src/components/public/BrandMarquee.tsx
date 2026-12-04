import Link from "next/link";

import { withParam } from "@/lib/catalog/filter-url";
import { sitePath } from "@/site/paths";

import { Container } from "./ui/Container";

interface BrandMarqueeProps {
  brands: { id: string; name: string }[];
}

export function BrandMarquee({ brands }: BrandMarqueeProps) {
  if (brands.length === 0) return null;

  return (
    <nav
      aria-label="Marcas del catálogo"
      className="border-ink bg-paper-2 text-ink border-y-2"
    >
      <Container className="py-4">
        <ul className="flex flex-wrap items-baseline gap-x-8 gap-y-3">
          {brands.map((brand) => (
            <li key={brand.id} className="flex">
              <Link
                href={sitePath(
                  withParam(new URLSearchParams(), "brand", brand.id),
                )}
                className="font-body hover:decoration-ember text-sm font-medium tracking-normal underline decoration-1 underline-offset-4 transition-colors duration-150 ease-out motion-reduce:transition-none"
              >
                {brand.name}
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </nav>
  );
}
