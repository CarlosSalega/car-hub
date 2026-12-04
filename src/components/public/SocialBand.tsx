import { ArrowUpRight, Facebook, Instagram, Youtube } from "lucide-react";

import { TikTokIcon } from "@/components/ui/tiktok";
import type { SiteDefinition } from "@/site/contract";

import { Container } from "./ui/Container";

export const NETWORKS = [
  { key: "instagram", name: "Instagram" },
  { key: "facebook", name: "Facebook" },
  { key: "tiktok", name: "TikTok" },
  { key: "youtube", name: "YouTube" },
] as const;

type NetworkName = (typeof NETWORKS)[number]["key"];

const LINK =
  "border-border bg-background text-foreground hover:border-primary focus-visible:ring-ring flex min-h-11 items-center gap-2 rounded-lg border px-3.5 text-[0.875rem] leading-none font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none";

export function NetworkIcon({ network }: { network: NetworkName }) {
  switch (network) {
    case "instagram":
      return <Instagram aria-hidden="true" className="size-4 shrink-0" />;
    case "facebook":
      return <Facebook aria-hidden="true" className="size-4 shrink-0" />;
    case "tiktok":
      return <TikTokIcon aria-hidden="true" className="size-4 shrink-0" />;
    case "youtube":
      return <Youtube aria-hidden="true" className="size-4 shrink-0" />;
  }
}

export function SocialBand({ site }: { site: SiteDefinition }) {
  const social = site.identity.social;

  const networks = NETWORKS.flatMap((network) => {
    const href = social[network.key];

    return href ? [{ ...network, href }] : [];
  });

  if (networks.length === 0) return null;

  return (
    <section
      id="redes"
      aria-labelledby="redes-title"
      className="bg-card text-card-foreground border-border border-t"
    >
      <Container>
        <div className="flex flex-col gap-5 py-9 sm:flex-row sm:items-center sm:justify-between sm:gap-10 sm:py-10">
          <div className="min-w-0">
            <h2
              id="redes-title"
              className="text-[clamp(1.25rem,1.1rem+0.6vw,1.5rem)] leading-[1.2] font-bold tracking-[-0.02em] text-balance"
            >
              Seguinos en nuestras redes
            </h2>
            <p className="text-muted-foreground mt-2 max-w-[46ch] text-[0.9375rem] leading-[1.65] text-pretty">
              Los ingresos y las entregas, primero ahí.
            </p>
          </div>

          <ul className="flex flex-wrap items-center gap-2 sm:justify-end">
            {networks.map((network) => (
              <li key={network.key}>
                <a
                  href={network.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={LINK}
                >
                  <NetworkIcon network={network.key} />
                  <span className="truncate">{network.name}</span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="text-muted-foreground size-3.5 shrink-0"
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
