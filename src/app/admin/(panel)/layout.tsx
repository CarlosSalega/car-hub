import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { AdminLoadingFallback, AdminShell } from "@/components/admin";
import { getSession } from "@/lib/auth";
import { getSiteDefinition } from "@/lib/site/current";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

/**
 * The panel's shell and its only session gate.
 *
 * The guard lives on this route group rather than on `/admin` itself, and that
 * is the whole point: `/admin/login` is a sibling, not a child, so the page that
 * asks for the session can never be wrapped by the check that requires one.
 *
 * It used to be a single layout over all of `/admin` that recognised the login
 * page by reading the `x-pathname` header the proxy injects, returned `children`
 * bare for it, and redirected everything else to `/admin/login` when the session
 * was missing. With the login page *inside* that layout, "no session" meant
 * "redirect to the page you are on": a request for `/admin/login` redirected to
 * `/admin/login`, and the browser followed it forever. Structure cannot be
 * misread the way a header can, so the login route no longer depends on one.
 *
 * Two questions remain inside: is there a session, and what is the site called.
 * The `Site` row answers the second — there is no dealership to resolve from the
 * session any more, and no wizard to send an account without one to.
 */
export default async function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect("/admin/login");
  }

  const site = await getSiteDefinition();

  return (
    <AdminShell user={session.user} site={site}>
      <Suspense fallback={<AdminLoadingFallback />}>{children}</Suspense>
    </AdminShell>
  );
}
