import { unstable_cache } from "next/cache";

import { prisma } from "@/lib/db";
import { buildWhere } from "@/lib/queries/cars";
import { CACHE_REVALIDATE, CACHE_TAGS } from "@/lib/cache";
import { prismaSafe } from "@/lib/prisma-safe";

/**
 * The brands (and their models) for the catalog's filter bar.
 *
 * One catalogue, so there is no scope to apply: `Brand.name` is unique across
 * the whole inventory now, and this read used to filter by a tenant slug that no
 * longer exists.
 */
export async function getBrandsWithModels() {
  return unstable_cache(
    async () =>
      prismaSafe(() =>
        prisma.brand.findMany({
          orderBy: { name: "asc" },
          include: {
            models: {
              orderBy: { name: "asc" },
            },
          },
        }),
      ),
    [CACHE_TAGS.BRANDS, "brands-with-models"],
    { tags: [CACHE_TAGS.BRANDS], revalidate: CACHE_REVALIDATE.STATIC_DATA },
  )();
}

export async function getStockBrands(): Promise<
  { id: string; name: string }[]
> {
  try {
    return await unstable_cache(
      async (): Promise<{ id: string; name: string }[]> =>
        prismaSafe(() =>
          prisma.brand.findMany({
            where: { cars: { some: buildWhere({}) } },
            orderBy: { name: "asc" },
            select: { id: true, name: true },
          }),
        ),
      [CACHE_TAGS.CARS, "stock-brands"],
      { tags: [CACHE_TAGS.CARS], revalidate: CACHE_REVALIDATE.CARS_LIST },
    )();
  } catch {
    return [];
  }
}
