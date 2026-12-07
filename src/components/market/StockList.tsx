"use client";

import { useState } from "react";

import { formatKm, formatPrice } from "@/lib/utils";

export interface StockRow {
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

type StockFilter = "all" | "zero" | "used";

function matches(row: StockRow, filter: StockFilter): boolean {
  if (filter === "zero") return row.kilometers === 0;
  if (filter === "used") return row.kilometers !== 0;
  return true;
}

function kmLine(kilometers: number): string {
  if (kilometers === 0) return "0 km";
  return `${formatKm(kilometers)} km`;
}

interface StockListProps {
  rows: StockRow[];
  totalCars: number;
  zeroKmCars: number;
}

export function StockList({ rows, totalCars, zeroKmCars }: StockListProps) {
  const [filter, setFilter] = useState<StockFilter>("all");
  const zeroCount = rows.filter((row) => row.kilometers === 0).length;
  const usedCount = rows.length - zeroCount;
  const visible = rows.filter((row) => matches(row, filter));

  if (rows.length === 0) {
    return <p className="mk-stock-empty">Sin unidades publicadas por ahora.</p>;
  }

  return (
    <>
      <div className="mk-chips" role="group" aria-label="Filtrar el stock">
        <button
          type="button"
          className="mk-chip"
          aria-pressed={filter === "all"}
          onClick={() => setFilter("all")}
        >
          Todas ({rows.length})
        </button>
        <button
          type="button"
          className="mk-chip"
          aria-pressed={filter === "zero"}
          onClick={() => setFilter("zero")}
        >
          0 km ({zeroCount})
        </button>
        <button
          type="button"
          className="mk-chip"
          aria-pressed={filter === "used"}
          onClick={() => setFilter("used")}
        >
          Usadas ({usedCount})
        </button>
      </div>
      <ul className="mk-stock-grid" aria-label="Unidades publicadas">
        {visible.map((row) => (
          <li key={row.id}>
            <a className="mk-stock-card" href={"/autos/" + row.slug}>
              <img
                src={row.image}
                alt={row.title}
                loading="lazy"
                decoding="async"
                width={400}
                height={300}
              />
              <span className="mk-stock-body">
                <span className="mk-stock-title">{row.title}</span>
                {row.version ? (
                  <span className="mk-stock-version">{row.version}</span>
                ) : null}
                <span className="mk-stock-meta">
                  {row.year} · {row.fuel} · {kmLine(row.kilometers)}
                </span>
                <span className="mk-stock-price">
                  {formatPrice(row.price, row.currency)}
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mk-stock-more">
        {totalCars} publicadas: {zeroKmCars} de 0 km, {totalCars - zeroKmCars}{" "}
        usadas.{" "}
        <a className="mk-link" href="/catalogo">
          Ver el catálogo completo
        </a>
      </p>
    </>
  );
}
