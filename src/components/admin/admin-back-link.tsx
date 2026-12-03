import { ArrowLeft } from "lucide-react";
import Link from "next/link";

/**
 * The way back from a nested page, inside the content.
 *
 * The destination is passed in rather than derived from the path: a nested page
 * knows its parent, and deriving it from `usePathname()` meant the component
 * rendered nothing when the runtime value did not match the route map — a nav
 * control that silently disappears is worse than one that names its parent.
 *
 * It reads as a link, not as a button: no surface, no horizontal padding, and the
 * underline appears on hover only. With no horizontal padding its arrow starts
 * exactly on the content edge, which is what keeps it aligned with the paragraph
 * below instead of being inset by a button's padding.
 */
export function AdminBackLink({
  href,
  label,
}: {
  href: string;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="text-muted-foreground hover:text-foreground focus-visible:ring-ring mb-3 inline-flex w-fit items-center gap-1.5 rounded-sm text-sm font-medium underline-offset-4 transition-colors outline-none hover:underline focus-visible:ring-2"
    >
      <ArrowLeft aria-hidden="true" className="size-4" />
      Volver a {label}
    </Link>
  );
}
