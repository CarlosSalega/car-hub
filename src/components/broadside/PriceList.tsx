"use client";

import { useState } from "react";

import { formatKm, formatPrice } from "@/lib/utils";

export interface PriceRow {
  id: string;
  slug: string;
  title: string;
  version: string;
  year: number;
  kilometers: number;
  fuel: string;
  price: number;
  currency: string;
  image: string;
}

type Filter = "all" | "zero" | "used";

function matches(row: PriceRow, filter: Filter): boolean {
  if (filter === "zero") return row.kilometers === 0;
  if (filter === "used") return row.kilometers !== 0;
  return true;
}

function kmLine(kilometers: number): string {
  if (kilometers === 0) return "0 km";
  return `${formatKm(kilometers)} km`;
}

interface PriceListProps {
  rows: PriceRow[];
  totalCars: number;
  zeroKmCars: number;
}

export function PriceList({ rows, totalCars, zeroKmCars }: PriceListProps) {
  const [filter, setFilter] = useState<Filter>("all");
  const zeroCount = rows.filter((row) => row.kilometers === 0).length;
  const usedCount = rows.length - zeroCount;
  const visible = rows.filter((row) => matches(row, filter));

  if (rows.length === 0) {
    return <p>Sin unidades publicadas por ahora.</p>;
  }

  return (
    <>
      <div className="bs-filters" role="group" aria-label="Filtrar la lista">
        <button
          type="button"
          className="bs-chip"
          aria-pressed={filter === "all"}
          onClick={() => setFilter("all")}
        >
          Todas ({rows.length})
        </button>
        <button
          type="button"
          className="bs-chip"
          aria-pressed={filter === "zero"}
          onClick={() => setFilter("zero")}
        >
          0 km ({zeroCount})
        </button>
        <button
          type="button"
          className="bs-chip"
          aria-pressed={filter === "used"}
          onClick={() => setFilter("used")}
        >
          Usadas ({usedCount})
        </button>
      </div>
      {visible.length === 0 ? (
        <p>Ninguna unidad en este estado por ahora.</p>
      ) : (
        <ul className="bs-ledger">
          {visible.map((row) => (
            <li key={row.id} className="bs-row">
              <a className="bs-row-link" href={`/autos/${row.slug}`}>
                <span className="bs-row-plate">
                  <img
                    src={row.image}
                    alt={row.title}
                    width={320}
                    height={240}
                    loading="lazy"
                    decoding="async"
                  />
                </span>
                <span className="bs-row-main">
                  <span className="bs-row-title">{row.title}</span>
                  <span className="bs-row-version">{row.version}</span>
                  <span className="bs-row-meta">
                    {row.year} · {row.fuel} ·{" "}
                    {row.kilometers === 0
                      ? "0 km"
                      : `${kmLine(row.kilometers)} · Usado`}
                  </span>
                </span>
                <span className="bs-row-price">
                  {formatPrice(row.price, row.currency)}
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
      <p className="bs-more">
        {totalCars} publicadas: {zeroKmCars} de 0 km, {totalCars - zeroKmCars}{" "}
        usadas. <a href="/catalogo">Abrir el catálogo completo</a>
      </p>
    </>
  );
}
