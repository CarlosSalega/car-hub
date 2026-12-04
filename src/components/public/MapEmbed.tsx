"use client";

import { useEffect, useRef, useState } from "react";

interface MapEmbedProps {
  latitude: number;
  longitude: number;
  title: string;
  address: string;
}

const DURATION = 700;

function blockStyle(requested: boolean, opened: boolean) {
  if (!requested) {
    return { transitionDuration: "0ms", clipPath: "inset(0 0 0 0)" };
  }

  if (!opened) {
    return { transitionDuration: "0ms", clipPath: "inset(0 0 100% 0)" };
  }

  return { transitionDuration: `${DURATION}ms`, clipPath: "inset(0 0 0 0)" };
}

export function MapEmbed({
  latitude,
  longitude,
  title,
  address,
}: MapEmbedProps) {
  const [requested, setRequested] = useState(false);
  const [opened, setOpened] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (!requested) return;

    frame.current?.focus();

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setOpened(true);
      return;
    }

    if (typeof requestAnimationFrame !== "function") {
      setOpened(true);
      return;
    }

    const handle = requestAnimationFrame(() => setOpened(true));

    return () => cancelAnimationFrame(handle);
  }, [requested]);

  return (
    <div
      data-slot="map-block"
      data-reveal="map"
      className="bg-field text-field-ink flex h-full min-h-[320px] flex-col items-center justify-center overflow-hidden transition-[clip-path] ease-out motion-reduce:transition-none"
      style={blockStyle(requested, opened)}
    >
      {requested ? (
        <iframe
          ref={frame}
          src={`https://maps.google.com/maps?q=${latitude},${longitude}&z=16&hl=es&output=embed`}
          title={title}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="block h-full w-full flex-1 border-0 focus-visible:outline-none"
        />
      ) : (
        <div className="flex min-h-0 w-full flex-1 flex-col items-center justify-center gap-7 px-6 py-12 text-center">
          <p className="text-lead max-w-[26ch] text-balance wrap-anywhere">
            {address}
          </p>
          <button
            type="button"
            onClick={() => setRequested(true)}
            className="text-body inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:no-underline"
          >
            Ver el mapa
          </button>
        </div>
      )}
    </div>
  );
}
