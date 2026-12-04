"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { cn } from "@/lib/utils";

const TRAVEL = 112;
const REACH = TRAVEL / 2;

interface ParallaxPlateProps {
  className?: string;
  children: ReactNode;
}

export function ParallaxPlate({ className, children }: ParallaxPlateProps) {
  const frame = useRef<HTMLDivElement>(null);
  const plate = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = frame.current;
    const layer = plate.current;
    if (!box || !layer) return;

    let queued = 0;

    const place = () => {
      queued = 0;

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        layer.style.transform = "";
        return;
      }

      const rect = box.getBoundingClientRect();
      const viewport = window.innerHeight || 1;
      const span = viewport + rect.height;
      if (span <= 0) return;

      const away = rect.top + rect.height / 2 - viewport / 2;
      const progress = Math.max(-1, Math.min(1, away / (span / 2)));
      const shift = Math.round(progress * REACH);

      layer.style.transform = `translate3d(0, ${shift}px, 0)`;
    };

    const schedule = () => {
      if (queued) return;
      queued = window.requestAnimationFrame(place);
    };

    place();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (queued) window.cancelAnimationFrame(queued);
    };
  }, []);

  return (
    <div
      ref={frame}
      data-slot="parallax"
      data-travel={TRAVEL}
      className={cn("relative overflow-hidden", className)}
    >
      <div
        ref={plate}
        data-slot="parallax-plate"
        className="absolute inset-x-0"
        style={{ top: -REACH, bottom: -REACH }}
      >
        {children}
      </div>
    </div>
  );
}
