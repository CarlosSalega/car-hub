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
      className="border-ink bg-paper text-ink border-t-2 pt-12 pb-14 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-20"
    >
      <Container>
        <SectionIntro
          id="ubicacion-title"
          title="Nuestra ubicación"
          description="La dirección, los horarios y el mapa, cuando lo pidas."
        />

        <div className="mt-8 grid gap-8 sm:mt-10 lg:grid-cols-2 lg:gap-12">
          <div className="min-w-0">
            <address className="text-stone text-[0.9375rem] leading-[1.65] not-italic">
              <span className="text-ink block text-lg leading-[1.3] font-bold text-balance wrap-anywhere">
                {identity.address.street}
              </span>
              {identity.address.locality}

              {identity.contact.phoneRaw ? (
                <a
                  href={`tel:${identity.contact.phoneRaw}`}
                  className="text-ink mt-2 flex min-h-11 w-fit items-center text-sm font-medium underline decoration-1 underline-offset-4"
                >
                  {identity.contact.phoneDisplay}
                </a>
              ) : null}
            </address>

            {identity.hoursDisplay.length > 0 ? (
              <ul className="border-ink text-stone mt-4 flex list-none flex-col border-t p-0 text-sm">
                {identity.hoursDisplay.map((line) => (
                  <li key={line} className="border-ink border-b py-2.5">
                    {line}
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <a
                href={whatsapp.href}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-ink text-paper hover:bg-ink-2 inline-flex h-12 shrink-0 items-center px-6 text-sm font-medium tracking-normal transition-colors duration-150 ease-out motion-reduce:transition-none"
              >
                WhatsApp
              </a>
              <a
                href={identity.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-body hover:decoration-ember inline-flex min-h-11 items-center text-sm font-medium tracking-normal underline decoration-1 underline-offset-4 transition-colors duration-150 ease-out motion-reduce:transition-none"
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
