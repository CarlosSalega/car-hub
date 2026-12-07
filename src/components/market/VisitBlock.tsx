"use client";

import { useEffect, useRef, useState } from "react";

interface VisitBlockProps {
  name: string;
  street: string;
  locality: string;
  addressDisplay: string;
  hoursDisplay: string[];
  phoneDisplay: string;
  telHref: string;
  whatsappHref: string;
  mapsUrl: string;
  latitude: number;
  longitude: number;
}

function placeQuery(
  latitude: number,
  longitude: number,
  address: string,
): string {
  const hasGeo =
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    !(latitude === 0 && longitude === 0);

  return hasGeo ? `${latitude},${longitude}` : encodeURIComponent(address);
}

export function VisitBlock({
  name,
  street,
  locality,
  addressDisplay,
  hoursDisplay,
  phoneDisplay,
  telHref,
  whatsappHref,
  mapsUrl,
  latitude,
  longitude,
}: VisitBlockProps) {
  const [requested, setRequested] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const place = placeQuery(latitude, longitude, addressDisplay);

  useEffect(() => {
    if (!requested) return;

    frame.current?.focus();
  }, [requested]);

  return (
    <section id="visita" aria-labelledby="visita-title" className="mk-visit">
      <div className="mk-container">
        <h2 id="visita-title">La sede</h2>
        <p className="mk-lead">
          Pasá a ver los autos, traé tu usado y llevate los papeles resueltos.
        </p>
        <div className="mk-visit-grid">
          <div>
            <address className="mk-visit-address">
              {street}
              {locality ? `, ${locality}` : null}
            </address>
            {hoursDisplay.length > 0 ? (
              <ul className="mk-visit-hours" aria-label="Horarios">
                {hoursDisplay.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            ) : null}
            <p className="mk-visit-links">
              <a className="mk-link" href={telHref}>
                {phoneDisplay}
              </a>
              <a className="mk-link" href={whatsappHref}>
                WhatsApp
              </a>
              <a
                className="mk-link"
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Cómo llegar
              </a>
            </p>
          </div>
          <div className="mk-map">
            {requested ? (
              <iframe
                ref={frame}
                src={`https://maps.google.com/maps?q=${place}&z=16&hl=es&output=embed`}
                title={`Ubicación de ${name}`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                tabIndex={-1}
              />
            ) : (
              <div className="mk-map-idle">
                <p>{addressDisplay}</p>
                <button
                  type="button"
                  className="mk-action"
                  onClick={() => setRequested(true)}
                >
                  Ver el mapa
                </button>
                <p className="mk-map-note">
                  El mapa lo carga Google cuando lo pedís.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
