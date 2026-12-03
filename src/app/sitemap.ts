import type { MetadataRoute } from "next";

import { getPublicCarSlugs } from "@/lib/queries/cars";
import { resolveSiteUrl } from "@/site/deployment";
import { sitePath } from "@/site/paths";

/**
 * The site's sitemap.
 *
 * Three routes, because that is what the site has (S1): the home at `/`, the
 * catalogue at `/catalogo`, and one page per published car. There is no product
 * landing to list and no per-dealership pair of URLs — a deployment serves one
 * site and every URL below belongs to it.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = resolveSiteUrl();
  const lastModified = new Date();

  const cars = await getPublicCarSlugs();

  const pages: MetadataRoute.Sitemap = [
    {
      url: `${base}${sitePath()}`,
      lastModified,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${base}${sitePath("/catalogo")}`,
      lastModified,
      changeFrequency: "daily",
      priority: 0.9,
    },
  ];

  const carRoutes: MetadataRoute.Sitemap = cars.map((car) => ({
    url: `${base}${sitePath(`/autos/${car.slug}`)}`,
    // Each car's own timestamp: one shared `new Date()` for every URL tells
    // Google "everything changed now" on every build, which is how a sitemap
    // teaches a crawler to ignore its lastModified.
    lastModified: car.updatedAt,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...pages, ...carRoutes];
}
