"use client";

import { useEffect } from "react";

import { PublicQueryError } from "@/components/public-query-error";

type CarDetailErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function CarDetailError({ error, reset }: CarDetailErrorProps) {
  useEffect(() => {
    console.error("Car detail query failed", error);
  }, [error]);

  // No `site`, no catalogue link: an error boundary gets no params, and the site
  // row is a server read this client component cannot perform. The component
  // falls back to a neutral shell rather than another business's chrome (T7
  // finding, closed in T8).
  return <PublicQueryError reset={reset} />;
}
