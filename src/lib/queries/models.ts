import { unstable_cache } from "next/cache";

import { prisma } from "@/lib/db";
import { prismaSafe } from "@/lib/prisma-safe";
import { CACHE_REVALIDATE, CACHE_TAGS } from "@/lib/cache";

/**
 * The models of a brand, for a cascading filter.
 *
 * `Model` is unique per brand in the single catalogue, so the read needs a brand
 * and nothing else. Nothing calls it today; it stays here so the first caller
 * cannot inherit a scope the schema no longer has.
 */
export async function getModels(brandId?: string | null) {
  return unstable_cache(
    async (id: string | undefined) =>
      prismaSafe(() =>
        prisma.model.findMany({
          where: {
            ...(id ? { brandId: id } : {}),
          },
          orderBy: { name: "asc" },
          include: { brand: true },
        }),
      ),
    [CACHE_TAGS.MODELS, "models", brandId ?? "all"],
    { tags: [CACHE_TAGS.MODELS], revalidate: CACHE_REVALIDATE.STATIC_DATA },
  )(brandId ?? undefined);
}
