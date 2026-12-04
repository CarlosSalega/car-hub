"use client";

import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";

interface MapEmbedProps {
  latitude: number;
  longitude: number;
  title: string;
  address: string;
}

export function MapEmbed({
  latitude,
  longitude,
  title,
  address,
}: MapEmbedProps) {
  const [requested, setRequested] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (!requested) return;

    frame.current?.focus();
  }, [requested]);

  return (
    <div
      data-slot="map-block"
      className="border-border bg-muted has-[:focus-visible]:ring-ring flex h-full min-h-[320px] flex-col overflow-hidden rounded-xl border has-[:focus-visible]:ring-2"
    >
      {requested ? (
        <iframe
          ref={frame}
          src={`https://maps.google.com/maps?q=${latitude},${longitude}&z=16&hl=es&output=embed`}
          title={title}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="block w-full flex-1 border-0 focus-visible:outline-none"
        />
      ) : (
        <div className="flex min-h-0 flex-1 flex-col justify-center gap-6 p-5 sm:p-6">
          <div className="min-w-0">
            <p className="text-muted-foreground font-mono text-[0.6875rem] tracking-[0.16em] uppercase">
              Mapa
            </p>
            <p className="mt-2 text-[0.9375rem] leading-[1.6] text-pretty wrap-anywhere">
              {address}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Button
              type="button"
              size="lg"
              className="w-full sm:w-auto"
              onClick={() => setRequested(true)}
            >
              Ver el mapa
            </Button>
            <p className="text-muted-foreground text-[0.8125rem] leading-[1.5] text-pretty">
              El mapa lo carga Google cuando lo pedís.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
