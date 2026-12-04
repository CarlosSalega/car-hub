import { Facebook, Instagram, Youtube } from "lucide-react";

import { TikTokIcon } from "@/components/ui/tiktok";
import type { SiteDefinition } from "@/site/contract";

import { Container } from "./ui/Container";
import { SectionIntro } from "./ui/SectionIntro";

export const NETWORKS = [
  { key: "instagram", name: "Instagram" },
  { key: "facebook", name: "Facebook" },
  { key: "tiktok", name: "TikTok" },
  { key: "youtube", name: "YouTube" },
] as const;

type NetworkName = (typeof NETWORKS)[number]["key"];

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
      className="border-ink bg-paper text-ink border-t-2"
    >
      <Container>
        <div className="py-9 sm:py-10">
          <SectionIntro
            layout="split"
            id="redes-title"
            titleAs="h2"
            title="Seguinos en nuestras redes"
            description="Encontranos en estas redes."
            action={
              <ul className="flex flex-wrap items-center gap-2">
                {networks.map((network) => (
                  <li key={network.key}>
                    <a
                      href={network.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      aria-label={network.name}
                      className="border-ink bg-plate text-ink hover:bg-ink hover:text-paper inline-flex min-h-11 items-center gap-2 border-2 px-3.5 text-sm font-medium tracking-normal transition-colors duration-150 ease-out motion-reduce:transition-none"
                    >
                      <NetworkIcon network={network.key} />
                      <span className="truncate">{network.name}</span>
                    </a>
                  </li>
                ))}
              </ul>
            }
          />
        </div>
      </Container>
    </section>
  );
}
