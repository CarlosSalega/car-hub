import type { LucideIcon } from "lucide-react";

import { Card } from "@/components/ui/card";

export interface MetricCardProps {
  /** What the number measures. The card's only heading, and its accessible name. */
  title: string;
  /** Already formatted: the card does not decide between `12` and `12%`. */
  value: string;
  /** One line of context under the number. */
  hint: string;
  icon: LucideIcon;
  /** Optional second line, used by the card that needs to explain its rate. */
  detail?: string;
}

/**
 * One metric, in the panel's one card design.
 *
 * Two dashboards render metrics — inquiries and the inventory/visits block — and
 * they used to be two different cards: one with `CardHeader`/`CardContent` and a
 * hand-written shadow, one without. They are now the same component, so the two
 * grids cannot drift again and the palette's tokens (`bg-card`, `--border`,
 * `text-muted-foreground`) are the only colours involved.
 *
 * Two details are deliberate:
 *
 * 1. **The hint block reserves two lines.** The rate card carries one line more
 *    than the others; without the reservation the grid stretches the short cards
 *    to match and their numbers fall out of line with their neighbours.
 * 2. **The icon is decorative.** The title already names the metric, so the icon
 *    is `aria-hidden` rather than a second announcement for a screen reader.
 */
export function MetricCard({
  title,
  value,
  hint,
  icon: Icon,
  detail,
}: MetricCardProps) {
  return (
    <Card className="gap-0 px-6 py-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-muted-foreground text-sm font-medium">{title}</p>
        <Icon
          aria-hidden="true"
          className="text-muted-foreground size-4 shrink-0"
        />
      </div>

      <p className="mt-3 text-3xl font-bold tabular-nums">{value}</p>

      <div className="mt-1 min-h-8">
        <p className="text-muted-foreground text-xs leading-4">{hint}</p>
        {detail ? (
          <p className="text-muted-foreground text-xs leading-4">{detail}</p>
        ) : null}
      </div>
    </Card>
  );
}

/**
 * A metrics section: the heading, the sentence that says what the block is for,
 * and the grid.
 *
 * The heading lives with the grid on purpose. `/admin/leads` rendered the cards
 * without any heading, because the inquiries header only existed inside the
 * dashboard composition, so the same numbers looked like an orphan block on one
 * page and like a section on another. Every page that shows metrics now renders
 * this, and `aria-labelledby` ties the section to its own title.
 */
export function SectionHeading({
  id,
  title,
  description,
}: {
  id: string;
  title: string;
  description: string;
}) {
  return (
    <div className="space-y-1">
      <h2 id={id} className="text-xl font-semibold">
        {title}
      </h2>
      <p className="text-muted-foreground text-sm">{description}</p>
    </div>
  );
}

export function MetricSection({
  id,
  title,
  description,
  columns = "xl:grid-cols-4",
  children,
}: {
  id: string;
  title: string;
  description: string;
  /** Tailwind column classes for the grid; three fits six metrics, four fits four. */
  columns?: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="space-y-6">
      <SectionHeading id={id} title={title} description={description} />

      <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${columns}`}>
        {children}
      </div>
    </section>
  );
}
