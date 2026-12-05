import type { SiteDefinition } from "@/site/contract";

import { VisitMap } from "./VisitMap";

interface VisitSectionProps {
  site: SiteDefinition;
}

export function VisitSection({ site }: VisitSectionProps) {
  const { identity, whatsapp } = site;
  const { latitude, longitude } = identity.geo;

  return (
    <section aria-labelledby="salon-title" className="sr-visit-section">
      <div className="sr-visit__grid">
        <div className="sr-visit__main">
          <h2 id="salon-title" className="sr-visit__heading" data-reveal>
            El salón
          </h2>
          <p className="sr-visit__sentence" data-reveal>
            Pasá a ver los autos, traé tu usado y llevate los papeles resueltos.
          </p>
          <figure className="sr-visit__portrait" data-reveal>
            <img
              src="/hero.jpg"
              alt="El interior del salón"
              width={400}
              height={400}
              loading="lazy"
              decoding="async"
            />
          </figure>
          <p className="sr-visit__links" data-reveal>
            <a
              href={identity.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Cómo llegar
            </a>
            <a href={whatsapp.telHref}>{identity.contact.phoneDisplay}</a>
          </p>
        </div>
        <div className="sr-visit__facts" data-reveal>
          <address>
            <span className="sr-visit__street">{identity.address.street}</span>
            {identity.address.locality}
          </address>
          {identity.hoursDisplay.length > 0 ? (
            <ul>
              {identity.hoursDisplay.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          ) : null}
          <div data-reveal>
            <VisitMap
              latitude={latitude}
              longitude={longitude}
              title={`Ubicación de ${identity.name} en ${identity.address.locality}`}
              address={identity.address.display}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
