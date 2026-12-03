import { cache } from "react";

import type { Site } from "@generated/prisma/client";

import { prisma } from "@/lib/db";
import { prismaSafe } from "@/lib/prisma-safe";
import type { SiteDefinition } from "@/site/contract";

import { toSiteDefinition } from "./site-definition";

/**
 * Whether the driver is complaining about the schema rather than about data.
 *
 * Duck-typed like `prisma-safe.ts` does it, and for the same reason: this runs
 * inside a catch, and what is thrown there is not always an `Error` instance.
 * `P2021` is Prisma's "table does not exist"; the message check covers the same
 * condition when only the text survives a wrapper.
 */
function isMissingSchemaError(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;

  if (
    "code" in error &&
    String((error as { code: unknown }).code) === "P2021"
  ) {
    return true;
  }

  const { message } = error as { message?: unknown };
  return typeof message === "string"
    ? message.includes("does not exist in the current database")
    : false;
}

/**
 * The one site this deployment serves, read from its row.
 *
 * There is no slug, no URL segment and no registry: the site *is* the row, and
 * the row is configuration, so every request that needs the name, the phone or
 * the colours reads it here instead of being told which package to build.
 *
 * `cache` is what keeps a page from asking the database once per component: the
 * first call in a request reads, the rest reuse it, and the next request reads
 * again. That is the right lifetime for configuration an admin edits from the
 * panel: a longer cache would keep showing the old phone number after a save.
 */
export const getSite = cache(async (): Promise<Site> => {
  let site: Site | null;

  try {
    site = await prismaSafe(() =>
      // `findFirst` with an explicit order because the table has no unique key to
      // look up by: if a second row ever appeared, the oldest one is the site, and
      // the answer must not change between two requests.
      prisma.site.findFirst({ orderBy: { createdAt: "asc" } }),
    );
  } catch (error: unknown) {
    // A generated client talking to a database that never received the schema is
    // the first failure of every deployment of this code, and the raw driver
    // error sends the operator looking for a bug in the query.
    if (isMissingSchemaError(error)) {
      throw new Error(SITE_SCHEMA_MISSING_MESSAGE, { cause: error });
    }

    throw error;
  }

  if (!site) throw new Error(SITE_MISSING_MESSAGE);

  return site;
});

/**
 * The same row, mapped onto the shape the renderers consume.
 *
 * Not cached separately: `getSite` already is, so this only re-runs the pure
 * mapping, which is cheaper than a second cache entry and cannot go stale.
 */
export async function getSiteDefinition(): Promise<SiteDefinition> {
  return toSiteDefinition(await getSite());
}

/**
 * Thrown when the table is empty, because "no site" has exactly one fix and the
 * person seeing this error is wiring a deployment, not reading Spanish copy.
 *
 * It names the seed on purpose: an empty table after `db:push` is the normal
 * state of a fresh database, and a stack trace that says "not found" would send
 * whoever runs this looking for a bug instead of running the seed. It also says
 * what the seed costs, because the remedy is destructive: `resetDatabase` runs
 * first, so on a database that already holds data this advice would empty it.
 */
export const SITE_MISSING_MESSAGE = [
  "No hay ningún sitio configurado: la tabla Site está vacía.",
  "",
  "Este proyecto sirve un único sitio y lo lee de esa fila. En una base nueva,",
  "el paso que sigue a `pnpm db:push` es:",
  "",
  "  pnpm db:seed",
  "",
  "Ojo: el seed REINICIA la base (vehículos, consultas, reseñas, usuarios) antes",
  "de crear la fila. Si esta base ya tiene datos, respaldala antes de correrlo.",
].join("\n");

/**
 * Thrown when the database has no `Site` table at all, which is what a client
 * generated from the current schema finds in a database that never got it.
 *
 * It names `db:push` because regenerating the client does not touch the database,
 * and that mistake is invisible until a page asks for the site: the stack trace
 * otherwise says the table does not exist, which sounds like deleted data.
 */
export const SITE_SCHEMA_MISSING_MESSAGE = [
  "La base no tiene el schema de este proyecto: falta la tabla Site.",
  "",
  "`prisma generate` rehace el cliente, no la base. Aplicá el schema con:",
  "",
  "  pnpm db:push",
  "",
  "Si esa base ya tenía datos, el cambio puede pedirte aceptar pérdida: respaldala",
  "antes, y después cargá el sitio con `pnpm db:seed` (que también reinicia).",
].join("\n");
