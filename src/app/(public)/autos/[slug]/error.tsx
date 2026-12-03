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

  // No `site` and no catalogue link: an error boundary gets no params, and the
  // site row is a server read this client component cannot perform.
  return <PublicQueryError reset={reset} />;
}
