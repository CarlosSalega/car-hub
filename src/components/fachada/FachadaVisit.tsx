"use client";

import { useEffect, useRef, useState } from "react";

interface FachadaVisitProps {
  siteName: string;
  addressDisplay: string;
  hoursDisplay: string[];
  phoneDisplay: string;
  telHref: string;
  whatsappHref: string;
  mapsUrl: string;
}

export function FachadaVisit({
  siteName,
  addressDisplay,
  hoursDisplay,
  phoneDisplay,
  telHref,
  whatsappHref,
  mapsUrl,
}: FachadaVisitProps) {
  const [requested, setRequested] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const query = encodeURIComponent(addressDisplay);

  useEffect(() => {
    if (requested) frame.current?.focus();
  }, [requested]);

  return (
    <section id="visita" aria-labelledby="visita-title" className="dt-section">
      <div className="dt-container">
        <p className="dt-eyebrow">Dónde estamos</p>
        <h2 id="visita-title">La sede</h2>
        <p className="dt-lead">
          Pasá a ver los autos, traé tu usado y llevate los papeles resueltos.
        </p>
        <div className="dt-visit-grid">
          <div>
            <address className="dt-visit-address">{addressDisplay}</address>
            {hoursDisplay.length > 0 ? (
              <ul className="dt-visit-hours" aria-label="Horarios">
                {hoursDisplay.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            ) : null}
            <p className="dt-visit-links">
              <a href={telHref}>{phoneDisplay}</a>
              <a href={whatsappHref}>WhatsApp</a>
              <a href={mapsUrl} target="_blank" rel="noopener noreferrer">
                Cómo llegar
              </a>
            </p>
          </div>
          <div className="dt-map">
            {requested ? (
              <iframe
                ref={frame}
                src={`https://maps.google.com/maps?q=${query}&z=16&hl=es&output=embed`}
                title={`Ubicación de ${siteName}`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                tabIndex={-1}
              />
            ) : (
              <div className="dt-map-idle">
                <p>{addressDisplay}</p>
                <button
                  type="button"
                  className="dt-action"
                  onClick={() => setRequested(true)}
                >
                  Ver el mapa
                </button>
                <p className="dt-map-note">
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
