"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import { sitePath } from "@/site/paths";

/**
 * Section links without hashes: scrolls on the home, navigates back to it from
 * any other route, and never leaves the hash in the address bar.
 */
let pendingTarget: string | null = null;

function scrollToSection(id: string) {
  const element = document.getElementById(id);
  if (!element) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  element.scrollIntoView({
    behavior: reduced ? "auto" : "smooth",
    block: "start",
  });
}

/** The page the sections live on: the site's home, at the root. */
const HOME_PATH = sitePath();

export function useSectionNavigation() {
  const router = useRouter();
  const pathname = usePathname();

  // Strict Mode mounts, cleans and remounts this effect: `pendingTarget` is cleared
  // only after scrolling, so the first mount cannot consume the second one's target.
  useEffect(() => {
    if (!pendingTarget || pathname !== HOME_PATH) return;

    const id = pendingTarget;
    let attempts = 0;
    let frame = 0;

    const tryScroll = () => {
      if (document.getElementById(id)) {
        pendingTarget = null;
        scrollToSection(id);
        return;
      }

      if (attempts++ >= 60) {
        pendingTarget = null;
        return;
      }

      frame = requestAnimationFrame(tryScroll);
    };

    frame = requestAnimationFrame(tryScroll);
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault();

    if (pathname === HOME_PATH) {
      scrollToSection(id);
      return;
    }

    pendingTarget = id;
    router.push(HOME_PATH, { scroll: false });
  };
}

export function SiteNav({
  sections,
}: {
  sections: readonly { label: string; href: string }[];
}) {
  const onNavigate = useSectionNavigation();

  return (
    <nav aria-label="Secciones" className="hidden gap-6 xl:flex">
      {sections.map((section) => (
        <a
          key={section.href}
          href={section.href}
          onClick={(event) => onNavigate(event, section.href.slice(1))}
          className="text-muted-foreground hover:text-foreground after:bg-primary relative py-2 font-mono text-[11px] tracking-[0.14em] uppercase transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:transition-transform after:duration-200 after:ease-out hover:after:scale-x-100 motion-reduce:after:transition-none"
        >
          {section.label}
        </a>
      ))}
    </nav>
  );
}
