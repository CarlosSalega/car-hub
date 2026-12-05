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
    <section aria-labelledby="sede-title" className="bs-visit">
      <div className="bs-container">
        <h2 id="sede-title">La sede</h2>
        <p className="bs-lead">
          Pasá a ver los autos, traé tu usado y llevate los papeles resueltos.
        </p>
        <div className="bs-visit-grid">
          <div>
            <address className="bs-address">
              {street}
              {locality ? `, ${locality}` : null}
            </address>
            {hoursDisplay.length > 0 ? (
              <ul className="bs-hours">
                {hoursDisplay.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            ) : null}
            <p className="bs-visit-links">
              <a href={telHref}>{phoneDisplay}</a>
              <a href={whatsappHref}>WhatsApp</a>
              <a href={mapsUrl} target="_blank" rel="noopener noreferrer">
                Cómo llegar
              </a>
            </p>
          </div>
          <div className="bs-map">
            {requested ? (
              <iframe
                ref={frame}
                src={`https://maps.google.com/maps?q=${place}&z=16&hl=es&output=embed`}
                title={`Ubicación de ${name}`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <div className="bs-map-idle">
                <p>{addressDisplay}</p>
                <button
                  type="button"
                  className="bs-action"
                  onClick={() => setRequested(true)}
                >
                  Ver el mapa
                </button>
                <p className="bs-small">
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
