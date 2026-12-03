import slugify from "slugify";
import { prisma } from "@/lib/db";

export function generateSlugBase(
  brand: string,
  model: string,
  version: string,
  year: number,
  km: number,
) {
  return slugify(`${brand} ${model} ${version} ${year} ${km}`, {
    lower: true,
    strict: true,
  });
}

/**
 * Slug uniqueness is a catalogue fact: `Car.slug` is unique on its own, because
 * the car's URL is `/autos/{slug}` and there is no second site to tell two
 * "peugeot-208-2021" apart.
 *
 * The random suffix stays: two units of the same model, version, year and
 * mileage would otherwise collide, and a page that re-lists one of them must not
 * take the other's address.
 */
export async function generateUniqueSlug(base: string): Promise<string> {
  let slug = base;

  while (await prisma.car.findFirst({ where: { slug } })) {
    slug = `${base}-${Math.random().toString(36).slice(2, 6)}`;
  }

  return slug;
}
