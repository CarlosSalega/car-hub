"use client";

import { useEffect } from "react";

import { PublicQueryError } from "@/components/public-query-error";

/**
 * A catalogue query that failed. No site reaches this client boundary, so
 * `PublicQueryError` renders its neutral shell instead of another site's chrome.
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
