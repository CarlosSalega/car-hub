import { HeaderLogo, HeaderUser } from "@/components/header";
import { getSession } from "@/lib/auth";
import { getSiteDefinition } from "@/lib/site/current";

/**
 * The auth screens' header.
 *
 * The logo is the site's own, read from its row for this request: the
 * build-time identity this used to pass is gone (S6), and a module-scope read
 * here would bake one deployment's site into the bundle.
 */
export async function Header() {
  const [session, site] = await Promise.all([
    getSession(),
    getSiteDefinition(),
  ]);
  const user = session?.user ?? null;

  return (
    <header className="border-border bg-background/95 border-b backdrop-blur-sm">
      <div className="flex h-24 items-center justify-between px-4 md:px-8">
        <HeaderLogo site={site} />
        <HeaderUser user={user} />
      </div>
    </header>
  );
}
