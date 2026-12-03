import Link from "next/link";

import { Button } from "@/components/ui/button";
import { toggleFacet } from "@/lib/catalog/filter-url";
import { sitePath } from "@/site/paths";

/**
 * A filter chip.
 *
 * It is a `<Link>`, not a button: the URL is the state, so the same markup works
 * without JavaScript, can be opened in a new tab and survives the back button.
 * `aria-current` names the applied option for assistive technology, and
 * `aria-pressed` carries the same state to the control's own semantics.
 *
 * It is drawn by the shared `Button`: filled when the facet is applied, `outline`
 * when it is not, and `aria-pressed` says which. `rounded-lg` is the radius the
 * rest of the site uses inside a card.
 */

interface FilterChipProps {
  label: string;
  /** The facet this chip belongs to, e.g. `type`. */
  facet: string;
  /** The value; empty means "todos". */
  value: string;
  active?: boolean;
  params: URLSearchParams;
}

export function FilterChip({
  label,
  facet,
  value,
  active = false,
  params,
}: FilterChipProps) {
  return (
    <Button
      variant={active ? "default" : "outline"}
      size="sm"
      aria-pressed={active}
      aria-current={active ? "true" : undefined}
      render={<Link href={sitePath(toggleFacet(params, facet, value))} />}
      className="rounded-lg px-2.5 font-mono text-[11px] tracking-[0.04em]"
    >
      {label}
    </Button>
  );
}

/** A group: a small label and its chips, wrapping on wide screens. */
export function FilterGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex shrink-0 snap-start items-center gap-3 md:shrink">
      <span className="text-muted-foreground shrink-0 font-mono text-[10px] tracking-[0.16em] uppercase">
        {label}
      </span>
      <div className="flex gap-1.5">{children}</div>
    </div>
  );
}
