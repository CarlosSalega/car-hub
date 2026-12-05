"use client";

import { useEffect, useRef, useState } from "react";

interface VisitMapProps {
  latitude: number;
  longitude: number;
  title: string;
  address: string;
}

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
    <div className="sr-visit__map">
      {requested ? (
        <iframe
          ref={frame}
          src={`https://maps.google.com/maps?q=${place}&z=16&hl=es&output=embed`}
          title={title}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : (
        <div className="sr-visit__placeholder">
          <p>{address}</p>
          <button type="button" onClick={() => setRequested(true)}>
            Ver el mapa
          </button>
          <p className="sr-visit__note">
            El mapa lo carga Google cuando lo pedís.
          </p>
        </div>
      )}
    </div>
  );
}
