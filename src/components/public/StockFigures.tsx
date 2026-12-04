"use client";

import { useEffect, useRef, useState } from "react";

import { formatPrice } from "@/lib/utils";

const DURATION = 800;

interface StockFiguresProps {
  count: number;
  lowestPrice: number | null;
  currency: string | null;
}

export function StockFigures({
  count,
  lowestPrice,
  currency,
}: StockFiguresProps) {
  const box = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState({ count, price: lowestPrice });

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    if (typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let handle = 0;
    let stopped = false;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();

        const floor = lowestPrice;
        const start = performance.now();
        setShown({ count: 0, price: floor === null ? null : 0 });

        const tick = (now: number) => {
          if (stopped) return;

          const progress = Math.min((now - start) / DURATION, 1);
          const eased = 1 - (1 - progress) ** 3;

          setShown({
            count: Math.round(count * eased),
            price: floor === null ? null : Math.round(floor * eased),
          });

          if (progress < 1) handle = window.requestAnimationFrame(tick);
        };

        handle = window.requestAnimationFrame(tick);
      },
      { threshold: 0.5 },
    );

    observer.observe(element);

    return () => {
      stopped = true;
      observer.disconnect();
      if (handle) window.cancelAnimationFrame(handle);
    };
  }, [count, lowestPrice]);

  return (
    <div
      ref={box}
      data-slot="stock-figures"
      className="mt-6 flex flex-col gap-1 sm:mt-8"
    >
      <p data-slot="stock-count" className="text-lead">
        {shown.count} {count === 1 ? "unidad publicada" : "unidades publicadas"}
      </p>

      {lowestPrice !== null ? (
        <p className="text-body text-muted-foreground">
          La más accesible,{" "}
          <span data-slot="stock-price" className="text-foreground">
            {formatPrice(shown.price ?? lowestPrice, currency ?? "ARS")}
          </span>
        </p>
      ) : null}
    </div>
  );
}
