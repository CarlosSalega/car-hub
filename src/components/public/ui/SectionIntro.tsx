import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** The intro the landing's sections share: title, description, action. */

interface SectionIntroProps {
  id: string;
  title: ReactNode;
  /** `h1` is the hero's (S9); the default is `h2`. */
  titleAs?: "h1" | "h2";
  description?: ReactNode;
  action?: ReactNode;
  /** `stack` puts the action under the text; `split` puts it beside it from `sm`. */
  layout?: "stack" | "split";
  className?: string;
}

/** The `h1` scale: the page's only display step. */
const DISPLAY_SCALE =
  "text-[clamp(2.25rem,1.35rem+3.9vw,4rem)] leading-[0.98] tracking-[-0.03em]";

/** Everything under the hero: one step down, so no section reads as a second hero. */
const SECTION_SCALE =
  "text-[clamp(1.375rem,1.15rem+0.9vw,1.75rem)] leading-[1.15] tracking-[-0.02em]";

export function SectionIntro({
  id,
  title,
  titleAs = "h2",
  description,
  action,
  layout = "stack",
  className,
}: SectionIntroProps) {
  const Title = titleAs;
  const isDisplay = titleAs === "h1";

  return (
    <div
      data-slot="section-intro"
      data-layout={layout}
      className={cn(
        "flex flex-col gap-6 sm:gap-7",
        layout === "split" &&
          "sm:flex-row sm:items-end sm:justify-between sm:gap-12",
        className,
      )}
    >
      {/* `wrap-anywhere` shrinks the min-content size, so a headline at twice the
          text size wraps instead of widening its grid track (`break-words` does not). */}
      <div className="flex min-w-0 flex-col gap-3 sm:gap-4">
        <Title
          id={id}
          className={cn(
            "font-bold text-balance wrap-anywhere",
            isDisplay ? DISPLAY_SCALE : SECTION_SCALE,
          )}
        >
          {title}
        </Title>

        {description ? (
          // `text-pretty` on running text; `balance` stays on the headings only.
          <p className="text-muted-foreground max-w-[52ch] text-[0.9375rem] leading-[1.65] text-pretty sm:text-base">
            {description}
          </p>
        ) : null}
      </div>

      {action ? (
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          {action}
        </div>
      ) : null}
    </div>
  );
}
