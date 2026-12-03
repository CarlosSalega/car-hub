import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/**
 * The landing's one container width.
 *
 * The masthead, the hero and the arrivals each wrote `mx-auto w-full
 * max-w-[1320px] px-4 sm:px-7` by hand, which is how a page ends up with three
 * containers that are almost the same width. One primitive owns the measure and
 * the gutters: at 1920 the gutters grow and the measure does not (Floor 14).
 *
 * The gutters are 16px on the 320px budget and 28px from `sm` up — the same pair
 * the showroom has always used, so nothing below the landing moves by a pixel
 * when it starts using this.
 */
export function Container({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="container"
      className={cn("mx-auto w-full max-w-[1320px] px-4 sm:px-7", className)}
      {...props}
    />
  );
}
