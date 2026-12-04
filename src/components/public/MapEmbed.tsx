"use client";

import { useEffect, useRef, useState } from "react";

interface MapEmbedProps {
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

export function MapEmbed({
  latitude,
  longitude,
  title,
  address,
}: MapEmbedProps) {
  const place = placeQuery(latitude, longitude, address);
  const [requested, setRequested] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (!requested) return;

    frame.current?.focus();
  }, [requested]);

  return (
    <div
      data-slot="map-block"
      className="border-ink bg-plate shadow-card flex h-full min-h-[320px] flex-col overflow-hidden border-2"
    >
      {requested ? (
        <iframe
          ref={frame}
          src={`https://maps.google.com/maps?q=${place}&z=16&hl=es&output=embed`}
          title={title}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="block w-full flex-1 border-0 focus-visible:outline-none"
        />
      ) : (
        <div className="flex min-h-0 flex-1 flex-col justify-center gap-6 p-5 sm:p-6">
          <p className="text-stone max-w-[42ch] text-[0.9375rem] leading-[1.6] text-pretty wrap-anywhere">
            {address}
          </p>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setRequested(true)}
              className="bg-ink text-paper hover:bg-ink-2 inline-flex h-12 w-full items-center justify-center px-6 text-sm font-medium tracking-normal transition-colors duration-150 ease-out motion-reduce:transition-none sm:w-auto sm:self-start"
            >
              Ver el mapa
            </button>
            <p className="text-stone text-[0.8125rem] leading-[1.5] text-pretty">
              El mapa lo carga Google cuando lo pedís.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
