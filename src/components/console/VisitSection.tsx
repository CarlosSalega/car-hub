import type { SiteDefinition } from "@/site/contract";

import { VisitMap } from "./VisitMap";

type VisitSectionProps = {
  site: SiteDefinition;
};

export function VisitSection({ site }: VisitSectionProps) {
  const { identity, whatsapp } = site;
  const { latitude, longitude } = identity.geo;

  return (
    <section aria-labelledby="sede-title" className="cs-section">
      <div className="cs-container">
        <div className="cs-head">
          <h2 id="sede-title" className="cs-head__title">
            La sede
          </h2>
          <p className="cs-head__line">
            Pasá a ver los autos, traé tu usado y llevate los papeles resueltos.
          </p>
        </div>
        <div className="cs-visit__grid">
          <div>
            <address className="cs-visit__address">
              <span className="cs-visit__street">
                {identity.address.street}
              </span>
              {identity.address.locality}
            </address>
            {identity.hoursDisplay.length > 0 ? (
              <ul className="cs-visit__hours">
                {identity.hoursDisplay.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            ) : null}
            <p className="cs-visit__links">
              <a href={whatsapp.telHref}>{identity.contact.phoneDisplay}</a>
              <a
                href={identity.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Cómo llegar
              </a>
            </p>
          </div>
          <VisitMap
            latitude={latitude}
            longitude={longitude}
            title={`Ubicación de ${identity.name} en ${identity.address.locality}`}
            address={identity.address.display}
          />
        </div>
      </div>
    </section>
  );
}
