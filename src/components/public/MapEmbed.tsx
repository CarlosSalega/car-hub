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

  if (requested) {
    return (
      <div className="border-border bg-muted h-[320px] border lg:h-[420px]">
        <iframe
          ref={frame}
          src={`https://maps.google.com/maps?q=${latitude},${longitude}&z=16&hl=es&output=embed`}
          title={title}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="focus-visible:ring-ring block size-full border-0 focus-visible:ring-2 focus-visible:ring-offset-2"
        />
      </div>
    );
  }

  return (
    <div className="border-border bg-muted flex h-[320px] flex-col justify-center gap-6 border p-5 sm:p-6 lg:h-[420px]">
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
  );
}
