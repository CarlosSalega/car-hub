"use client";

import Link from "next/link";

import Footer from "@/components/public/Footer";
import { ShowroomHeader } from "@/components/public/ShowroomHeader";
import { Button } from "@/components/ui/button";
import type { SiteDefinition } from "@/site/contract";
import { sitePath } from "@/site/paths";

type PublicQueryErrorProps = {
  reset: () => void;
  /**
   * The site whose page failed, **only when the caller knows it**.
   *
   * An error boundary receives `error` and `reset`, and no route params — and the
   * site is not a param any more either: it is a database row read on the server,
   * which a client boundary cannot await. So the two boundaries under
   * `/(public)` hand nothing down and get the neutral shell below, while a caller
   * that already holds a composed site gets that site's header and footer.
   */
  site?: SiteDefinition;
};

/**
 * The public surface a failed query leaves behind.
 *
 * **No identity by default, and specifically not the demo pack.** This is T7's
 * recorded finding, closed in T8. An error boundary cannot resolve the row its
 * failed page was serving, and the previous default was `activeSite` — the
 * build-time demo client — which put the demo dealership's header, footer, phone
 * and address on whichever dealership's page happened to fail.
 *
 * It used to fall back to the product's marketing chrome. That landing is gone
 * (S1): the public site is the root now, so there is no product page to borrow a
 * header from. The honest default is therefore **no chrome at all** — the
 * message, the retry, and a link home — because a header naming nobody is better
 * than one naming the wrong business.
 *
 * With a `site`, that site's own header and footer render and the catalogue link
 * returns to `/catalogo`.
 */
export function PublicQueryError({ reset, site }: PublicQueryErrorProps) {
  return (
    <div className="bg-background min-h-screen">
      {site ? <ShowroomHeader site={site} /> : null}

      <main className="flex min-h-svh items-center justify-center px-4 pt-24 pb-20 md:px-8">
        <section
          className="w-full max-w-3xl text-center"
          aria-labelledby="public-query-error-title"
          aria-describedby="public-query-error-description"
        >
          <h1
            id="public-query-error-title"
            className="text-foreground text-4xl font-black tracking-tight text-balance uppercase md:text-6xl"
          >
            No pudimos cargar los vehículos
          </h1>
          <p
            id="public-query-error-description"
            className="text-muted-foreground mx-auto mt-6 max-w-2xl text-base leading-relaxed text-pretty md:text-lg"
          >
            No pudimos acceder a la información en este momento. Volvé a
            intentarlo; si el problema continúa, esperá unos minutos y probá
            nuevamente.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button type="button" size="lg" onClick={reset}>
              Volver a intentar
            </Button>
            <Button
              variant="outline"
              size="lg"
              render={
                <Link href={sitePath(site ? "/catalogo" : "")}>
                  {site ? "Volver al catálogo" : "Volver al inicio"}
                </Link>
              }
            />
          </div>
        </section>
      </main>

      {site ? <Footer site={site} /> : null}
    </div>
  );
}
