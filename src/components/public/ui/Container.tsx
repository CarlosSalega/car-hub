import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/** The public surface's one container width and gutters. */
export function Container({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="container"
      className={cn("mx-auto w-full max-w-[1320px] px-4 sm:px-7", className)}
      {...props}
    />
  );
}
