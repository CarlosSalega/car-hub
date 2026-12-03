import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * The intro block the landing's sections share (T2).
 *
 * The hero and the latest arrivals each used to build their own title,
 * description and action: the same type, written twice, drifting once. This is
 * the one shape both of them use, and the one the sections that come back later
 * will use instead of a third copy.
 *
 * Four decisions are deliberate:
 *
 * 1. **The title carries the `id`.** A `<section aria-labelledby>` names itself
 *    with a real heading (S9), so the id has to live on the heading and not on a
 *    wrapper — and the section's author is the one who knows the name it needs.
 * 2. **The level is the section's choice, and it sets the scale.** The landing
 *    has exactly one `h1` and it is the hero's; every other section is an `h2`.
 *    The two used to share one `clamp()`, which is why the arrivals read as a
 *    second hero: same size, same shape, same weight. Now the level decides —
 *    `h1` takes the display step, `h2` takes the one below it — so a section
 *    cannot accidentally look like the proposition no matter what it says.
 * 3. **No eyebrow.** Both design skills this page was built against forbid a
 *    kicker above a heading: tracked capitals over a title are the signature of a
 *    generated page, and the heading carries its own weight. What used to be a
 *    label is content now, in the description.
 * 4. **`layout` is the section's, not the copy's.** The hero stacks (title,
 *    sentence, action, in that order, because the action is the answer to the
 *    sentence); the arrivals' header puts the action beside the text from `sm`
 *    up, which is how a list of evidence announces itself without competing with
 *    the hero. The layout never reorders the DOM: the text is read first either
 *    way.
 *
 * It is a server component on purpose: nothing here is state.
 */
interface SectionIntroProps {
  /** Goes on the title, so the owning section can point `aria-labelledby` here. */
  id: string;
  title: ReactNode;
  /** `h1` is reserved for the hero (S9); `h2` is the default. */
  titleAs?: "h1" | "h2";
  description?: ReactNode;
  /** Buttons or links that belong with the intro, not with the content below. */
  action?: ReactNode;
  /** `stack` puts the action under the text; `split` puts it beside it from `sm`. */
  layout?: "stack" | "split";
  className?: string;
}

/** The hero's proposition: the page's only display step. */
const DISPLAY_SCALE =
  "text-[clamp(2.25rem,1.35rem+3.9vw,4rem)] leading-[0.98] tracking-[-0.03em]";

/** Everything under the hero: one clear step down, so no section reads as a second hero. */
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
      {/* `min-w-0` and `break-words` are Floor 50: a display head long enough to
          overflow its track wraps instead of pushing the grid wider. */}
      <div className="flex min-w-0 flex-col gap-3 sm:gap-4">
        <Title
          id={id}
          className={cn(
            "font-bold text-balance break-words",
            isDisplay ? DISPLAY_SCALE : SECTION_SCALE,
          )}
        >
          {title}
        </Title>

        {description ? (
          <p className="text-muted-foreground max-w-[52ch] text-[0.9375rem] leading-[1.65] sm:text-base">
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
