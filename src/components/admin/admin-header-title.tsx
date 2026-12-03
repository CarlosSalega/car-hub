"use client";

import { usePathname } from "next/navigation";

import { headingFor } from "@/lib/admin/headings";

/**
 * The header's title and description, sized for the narrowest screen.
 *
 * At 320px the trigger and separator leave roughly 230px: an `xl` title plus a
 * full sentence would either overflow the fixed height or push the content down.
 * So the title truncates and the description is clamped to one line — the reader
 * gets the start of the sentence at any width, and the whole of it from `sm` up.
 *
 * The route map lives in `@/lib/admin/headings`, shared with `AdminBackLink`: the
 * header says where you are, the page says how to leave.
 */
export function AdminHeaderTitle() {
  const pathname = usePathname();
  const { title, description } = headingFor(pathname);

  return (
    <div className="min-w-0 flex-1">
      <h1 className="truncate text-base font-semibold sm:text-xl">{title}</h1>
      <p className="text-muted-foreground line-clamp-1 text-xs sm:text-sm">
        {description}
      </p>
    </div>
  );
}
