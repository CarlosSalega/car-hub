import { Facebook, Instagram, Youtube } from "lucide-react";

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
  "text-body inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:no-underline";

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
      className="bg-paper pb-16 sm:pb-20 lg:pb-24"
    >
      <Container>
        <div className="grid min-w-0 gap-6 sm:gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="min-w-0 lg:col-span-5">
            <h2
              id="redes-title"
              className="text-heading max-w-[18ch] text-balance wrap-anywhere"
            >
              Seguinos en nuestras redes
            </h2>
          </div>

          <div className="min-w-0 lg:col-span-6 lg:col-start-7">
            <p className="text-lead text-muted-foreground max-w-[46ch] text-pretty">
              Los ingresos y las entregas, primero ahí.
            </p>

            <ul className="mt-6 flex list-none flex-wrap gap-x-10 gap-y-1 p-0">
              {networks.map((network) => (
                <li key={network.key}>
                  <a
                    href={network.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={LINK}
                  >
                    {network.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}
