import type { Metadata } from "next";
import { headers } from "next/headers";

import "../globals.css";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

/**
 * The `/admin` URL prefix, as a segment and not as a gate.
 *
 * It carries the shared metadata and nothing else. The session gate and the
 * panel shell belong to `(panel)/layout.tsx`, which wraps every admin page
 * except `login/`; that separation is what keeps the login page reachable
 * without the check that would redirect a signed-out visitor to it.
 *
 * Reading the request path here instead — `headers().get("x-pathname")`, set by
 * the proxy — is what made `/admin/login` unrecognisable and redirected it to
 * itself. Do not move the guard back up, and do not use this header to decide
 * who is on which page.
 *
 * `headers()` is awaited only to keep `/admin` dynamic, so the segment is not
 * prerendered as a static shell: the pages below it read the session from the
 * request. Nothing reads the value — it is the opt-in, not a decision input.
 */
export default async function AdminSegmentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await headers();

  return children;
}
