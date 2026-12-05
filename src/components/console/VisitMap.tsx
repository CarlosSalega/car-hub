"use client";

import { useEffect, useRef, useState } from "react";

type VisitMapProps = {
  latitude: number;
  longitude: number;
  title: string;
  address: string;
};

function placeQuery(latitude: number, longitude: number, address: string) {
  const hasGeo =
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    !(latitude === 0 && longitude === 0);

  return hasGeo ? `${latitude},${longitude}` : encodeURIComponent(address);
}

export function VisitMap({
  latitude,
  longitude,
  title,
  address,
}: VisitMapProps) {
  const place = placeQuery(latitude, longitude, address);
  const [requested, setRequested] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (!requested) return;

    frame.current?.focus();
  }, [requested]);

  return (
    <div className="cs-map">
      {requested ? (
        <iframe
          ref={frame}
          src={`https://maps.google.com/maps?q=${place}&z=16&hl=es&output=embed`}
          title={title}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : (
        <div className="cs-map__placeholder">
          <p>{address}</p>
          <button
            type="button"
            className="cs-action"
            onClick={() => setRequested(true)}
          >
            Ver el mapa
          </button>
          <p className="cs-map__note">
            El mapa lo carga Google cuando lo pedís.
          </p>
        </div>
      )}
    </div>
  );
}
