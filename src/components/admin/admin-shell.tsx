"use client";

import type { ReactNode } from "react";

import { AdminHeaderTitle } from "@/components/admin/admin-header-title";
import { AdminSidebar } from "@/components/admin";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import type { SiteDefinition } from "@/site/contract";
import type { AuthUser } from "@/types/auth";

/**
 * The admin shell: a collapsible sidebar plus the content area.
 *
 * Follows the `dash` layout. There is **no top header bar**: the logo, the
 * navigation links and the user menu all live in the sidebar, which is what
 * frees the content area to start at the top of the viewport. The bar inside
 * `SidebarInset` only carries the collapse trigger and a breadcrumb slot, the
 * same as upstream.
 *
 * This replaced a full-width `bg-foreground` bar of `h-24` that held the logo,
 * the horizontal navigation and the user dropdown.
 *
 * A client component because the sidebar needs context, the pathname and the
 * logout handler. The layout stays a server component and passes the already
 * resolved session user down.
 */
interface AdminShellProps {
  user: AuthUser;
  /**
   * The site the panel manages, read from its row by the layout. It is what the
   * sidebar's logo and its "Tu página" block name; without it the panel would
   * have to fall back to the build-time demo identity.
   */
  site: SiteDefinition;
  children: ReactNode;
}

export function AdminShell({ user, site, children }: AdminShellProps) {
  return (
    <SidebarProvider>
      <AdminSidebar user={user} site={site} />

      <SidebarInset>
        <header className="bg-background flex min-h-16 shrink-0 items-center gap-2 border-b px-4 py-2">
          <SidebarTrigger />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <AdminHeaderTitle />
        </header>

        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
