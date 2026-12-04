import { buttonVariants } from "@/components/ui/button";
import type { SiteDefinition } from "@/site/contract";

import { MapEmbed } from "./MapEmbed";
import { Container } from "./ui/Container";
import { SectionIntro } from "./ui/SectionIntro";

export function LocationSection({ site }: { site: SiteDefinition }) {
  const { identity, whatsapp } = site;
  const { latitude, longitude } = identity.geo;

  return (
    <section
      id="ubicacion"
      aria-labelledby="ubicacion-title"
      className="bg-background pt-12 pb-14 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-20"
    >
      <Container>
        <SectionIntro
          id="ubicacion-title"
          title="Nuestra ubicación"
          description="Te esperamos con el salón abierto."
        />

        <div className="mt-8 grid gap-8 sm:mt-10 lg:grid-cols-2 lg:gap-12">
          <div className="min-w-0">
            <address className="text-muted-foreground text-[0.9375rem] leading-[1.65] not-italic">
              <span className="text-foreground block text-lg leading-[1.3] font-bold tracking-[-0.01em] text-balance wrap-anywhere">
                {identity.address.street}
              </span>
              {identity.address.locality}

              {identity.contact.phoneRaw ? (
                <a
                  href={`tel:${identity.contact.phoneRaw}`}
                  className="text-foreground focus-visible:ring-ring mt-2 flex min-h-9 w-fit items-center font-mono text-[0.8125rem] tracking-[0.08em] underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:outline-none"
                >
                  {identity.contact.phoneDisplay}
                </a>
              ) : null}
            </address>

            {identity.hoursDisplay.length > 0 ? (
              <ul className="border-border text-muted-foreground mt-4 flex list-none flex-col border-t p-0 font-mono text-xs">
                {identity.hoursDisplay.map((line) => (
                  <li
                    key={line}
                    className="border-border border-b py-2.5 tracking-[0.06em]"
                  >
                    {line}
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a
                href={whatsapp.href}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ size: "lg" })}
              >
                WhatsApp
              </a>
              <a
                href={identity.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                Cómo llegar
              </a>
            </div>
          </div>

          <MapEmbed
            latitude={latitude}
            longitude={longitude}
            title={`Ubicación de ${identity.name} en ${identity.address.locality}`}
            address={identity.address.display}
          />
        </div>
      </Container>
    </section>
  );
}
