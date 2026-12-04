"use client";

import { useEffect, useRef, useState } from "react";

const DURATION = 900;

function sentenceFor(count: number, shown: number): string {
  if (count === 0) return "Hoy no hay ninguna unidad 0 km publicada.";
  if (count === 1) return "Hoy hay 1 unidad 0 km publicada.";

  return `Hoy hay ${shown} unidades 0 km publicadas.`;
}

interface ZeroKmFigureProps {
  count: number;
}

export function ZeroKmFigure({ count }: ZeroKmFigureProps) {
  const frame = useRef<HTMLParagraphElement>(null);
  const [shown, setShown] = useState(count);

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    if (count < 2) return;
    if (typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let handle = 0;
    let stopped = false;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();

        const start = performance.now();
        setShown(0);

        const tick = (now: number) => {
          if (stopped) return;

          const progress = Math.min((now - start) / DURATION, 1);
          const eased = 1 - (1 - progress) ** 3;

          setShown(Math.round(count * eased));

          if (progress < 1) handle = window.requestAnimationFrame(tick);
        };

        handle = window.requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );

    observer.observe(element);

    return () => {
      stopped = true;
      observer.disconnect();
      if (handle) window.cancelAnimationFrame(handle);
    };
  }, [count]);

  return (
    <p
      ref={frame}
      data-slot="zero-km-figure"
      className="text-lead text-muted-foreground mt-3 max-w-[46ch] text-pretty"
    >
      {sentenceFor(count, shown)}
    </p>
  );
}
