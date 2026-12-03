"use client";

import type { Car } from "@generated/prisma/client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { CarImage } from "@/components/cars";
import { fuelLabels } from "@/lib/constants";
import { safeJsonParse, formatPrice, formatKm } from "@/lib/utils";
import { sitePath } from "@/site/paths";

interface CarCardProps {
  car: Car & {
    brand: { name: string };
    model: { name: string };
  };
}

export function CarCard({ car }: CarCardProps) {
  const { title, year, kilometers, fuelType, price, currency, slug } = car;

  const images: string[] = Array.isArray(car.images)
    ? car.images
    : safeJsonParse<string[]>((car.images as unknown as string) ?? "", []);

  const imageKey = images[0] ?? undefined;

  return (
    <Link href={sitePath(`/autos/${slug}`)} className="group block w-full">
      {/* A hairline makes the edge deliberate: without it the photo's edge
        dissolves into the page behind it. */}
      <article className="bg-card border-border relative aspect-4/3 overflow-hidden rounded-xl border">
        {/* IMAGE */}
        <CarImage
          imageKey={imageKey}
          alt={title}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* GRADIENT: neutro, sin tintes de color (design system). The ramp has to
            be this tall and this strong where the title starts: on a 264px card
            the title's top sits 110px above the bottom edge, and lighter type on
            a bright photograph drops under 4.5:1 there. */}
        <div className="from-foreground via-foreground/95 pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t via-45% to-transparent" />

        {/* CONTENT OVERLAY */}
        <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-2.5 p-3.5">
          <div className="flex flex-col gap-0.5">
            <h3 className="text-background truncate text-base leading-6 font-semibold tracking-tight">
              {title}
            </h3>
            <p className="text-background/85 truncate text-xs leading-[18px] tracking-[0.01em]">
              {year} · {fuelLabels[fuelType] ?? fuelType} ·{" "}
              {formatKm(kilometers)} km
            </p>
          </div>

          <div className="border-border flex items-center justify-between gap-3 border-t pt-2.5">
            <div className="flex min-w-0 items-baseline gap-1">
              <span className="text-background truncate font-mono text-lg leading-6 font-bold tracking-[-0.02em]">
                {formatPrice(price, currency)}
              </span>
              <span className="text-background/75 font-mono text-[10px] font-medium">
                {currency}
              </span>
            </div>

            <span className="border-input bg-background/80 text-foreground group-hover:border-primary-foreground group-hover:bg-primary group-hover:text-primary-foreground flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs font-medium whitespace-nowrap backdrop-blur-md transition-colors">
              Ver
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}
