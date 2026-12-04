import type { SiteDefinition } from "@/site/contract";

import { MapEmbed } from "./MapEmbed";
import { Container } from "./ui/Container";

const LINK =
  "text-body inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:no-underline";

export function LocationSection({ site }: { site: SiteDefinition }) {
  const { identity, whatsapp } = site;
  const { latitude, longitude } = identity.geo;

  return (
    <section
      id="ubicacion"
      aria-labelledby="ubicacion-title"
      className="bg-paper pt-16 pb-14 sm:pt-20 sm:pb-16 lg:pt-24 lg:pb-20"
    >
      <Container>
        <div className="grid min-w-0 gap-10 lg:grid-cols-12 lg:gap-10">
          <div className="min-w-0 lg:col-span-5">
            <h2
              id="ubicacion-title"
              className="text-heading max-w-[18ch] text-balance wrap-anywhere"
            >
              Nuestra ubicación
            </h2>

            <p className="text-lead text-muted-foreground mt-5 max-w-[46ch] text-pretty">
              Te esperamos con el salón abierto.
            </p>

            <address className="mt-10 not-italic">
              <span className="text-lead block text-balance wrap-anywhere">
                {identity.address.street}
              </span>
              <span className="text-body text-muted-foreground mt-1 block">
                {identity.address.locality}
              </span>

              {identity.contact.phoneRaw ? (
                <a
                  href={`tel:${identity.contact.phoneRaw}`}
                  className={`${LINK} mt-4`}
                >
                  {identity.contact.phoneDisplay}
                </a>
              ) : null}
            </address>

            {identity.hoursDisplay.length > 0 ? (
              <ul className="text-body text-muted-foreground mt-8 flex list-none flex-col gap-1.5 p-0">
                {identity.hoursDisplay.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            ) : null}

            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-1">
              <a
                href={whatsapp.href}
                target="_blank"
                rel="noopener noreferrer"
                className={LINK}
              >
                WhatsApp
              </a>
              <a
                href={identity.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={LINK}
              >
                Cómo llegar
              </a>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-6 lg:col-start-7">
            <MapEmbed
              latitude={latitude}
              longitude={longitude}
              title={`Ubicación de ${identity.name} en ${identity.address.locality}`}
              address={identity.address.display}
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
