"use client";

import { useEffect } from "react";

import { PublicQueryError } from "@/components/public-query-error";

/**
 * A catalogue query that failed (T7's finding, closed in T8).
 *
 * The boundary receives no route params, and the site is not one any more: it is
 * a row read on the server, which this client component cannot await. It hands
 * none down, so `PublicQueryError` renders its neutral shell rather than another
 * business's header and footer on this site's page.
 */

type AutosErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function AutosError({ error, reset }: AutosErrorProps) {
  useEffect(() => {
    console.error("Catalog query failed", error);
  }, [error]);

  return <PublicQueryError reset={reset} />;
}
