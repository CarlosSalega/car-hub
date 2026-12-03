"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  baseUrl?: string;
  className?: string;
}

const LABELS = {
  prev: "Página anterior",
  next: "Página siguiente",
} as const;

/** The look an arrow has when it can be pressed. */
const ARROW_CLASS =
  "hover:bg-foreground hover:text-background bg-card rounded-lg";

/**
 * One arrow, dead or alive, and never something in between.
 *
 * A disabled control is a `<button disabled>` with no `href`: it cannot be
 * clicked, middle-clicked, opened in a new tab or reached with the keyboard, and
 * `disabled:opacity-50` from the shared button styles is what makes it read as
 * unavailable. The previous version kept the `<Link>` and cancelled only the
 * ordinary click, so the arrow still looked pressable and still navigated on a
 * modifier click — the state and the appearance had drifted apart.
 */
function Arrow({
  href,
  direction,
}: {
  href: string | null;
  direction: "prev" | "next";
}) {
  const label = LABELS[direction];
  const icon =
    direction === "prev" ? (
      <ChevronLeft className="size-5" />
    ) : (
      <ChevronRight className="size-5" />
    );

  if (href === null) {
    return (
      <Button
        variant="outline"
        size="icon"
        aria-label={label}
        aria-disabled="true"
        disabled
        className="bg-card rounded-lg"
      >
        {icon}
      </Button>
    );
  }

  return (
    <Button
      className={ARROW_CLASS}
      variant="outline"
      size="icon"
      aria-label={label}
      render={<Link href={href}>{icon}</Link>}
    />
  );
}

export function Pagination({
  currentPage,
  totalPages,
  baseUrl = "?",
  className = "",
}: PaginationProps) {
  // One page is not a pagination: nothing to navigate, nothing to announce.
  if (totalPages <= 1) return null;

  const buildUrl = (page: number) => {
    return `${baseUrl}${baseUrl.includes("?") ? "&" : "?"}page=${page}`;
  };

  const isPrevDisabled = currentPage <= 1;
  const isNextDisabled = currentPage >= totalPages;

  return (
    <div className={`flex items-center justify-center gap-2 ${className}`}>
      <Arrow
        direction="prev"
        href={isPrevDisabled ? null : buildUrl(Math.max(1, currentPage - 1))}
      />

      <span className="text-muted-foreground text-sm">
        Página {currentPage} de {totalPages}
      </span>

      <Arrow
        direction="next"
        href={
          isNextDisabled
            ? null
            : buildUrl(Math.min(totalPages, currentPage + 1))
        }
      />
    </div>
  );
}
