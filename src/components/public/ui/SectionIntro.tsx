import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * The intro block the landing's sections share (T2).
 *
 * The hero and the latest arrivals each used to build their own eyebrow, title,
 * description and action: the same five lines of type, written twice, drifting
 * once. This is the one shape both of them use, and the one the sections that
 * come back later will use instead of a third copy.
 *
 * Three details are deliberate:
 *
 * 1. **The title carries the `id`.** A `<section aria-labelledby>` names itself
 *    with a real heading (S9), so the id has to live on the heading and not on a
 *    wrapper — and the section's author is the one who knows the name it needs.
 * 2. **The level is the section's choice.** The landing has exactly one `h1` and
 *    it is the hero's; every other section is an `h2`. Defaulting to `h2` is what
 *    keeps a second `h1` from appearing by accident.
 * 3. **The rule is decoration.** The short `--primary` line before the eyebrow is
 *    a typographic marker, not content: it is `aria-hidden` so a screen reader
 *    reads the eyebrow, not a dash.
 *
 * It is a server component on purpose: nothing here is state.
 */
interface SectionIntroProps {
  /** Goes on the title, so the owning section can point `aria-labelledby` here. */
  id: string;
  /** The small line above the title, uppercase and mono. */
  eyebrow: string;
  title: ReactNode;
  /** `h1` is reserved for the hero (S9); `h2` is the default. */
  titleAs?: "h1" | "h2";
  description?: ReactNode;
  /** Buttons or links that belong with the intro, not with the content below. */
  action?: ReactNode;
  className?: string;
}

export function SectionIntro({
  id,
  eyebrow,
  title,
  titleAs = "h2",
  description,
  action,
  className,
}: SectionIntroProps) {
  const Title = titleAs;

  return (
    <div
      data-slot="section-intro"
      className={cn("flex flex-col gap-3 sm:gap-4", className)}
    >
      <p className="text-muted-foreground flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] uppercase">
        <span
          aria-hidden="true"
          className="bg-primary block h-px w-6 shrink-0"
        />
        <span className="truncate">{eyebrow}</span>
      </p>

      <Title
        id={id}
        className="text-[clamp(1.75rem,4vw,2.75rem)] leading-[1.05] font-bold tracking-[-0.02em] text-balance"
      >
        {title}
      </Title>

      {description ? (
        <p className="text-muted-foreground max-w-[56ch] text-sm leading-relaxed sm:text-base">
          {description}
        </p>
      ) : null}

      {action ? (
        <div className="flex flex-wrap items-center gap-3 pt-1">{action}</div>
      ) : null}
    </div>
  );
}
