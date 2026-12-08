"use client";

import { useState } from "react";

import { formatKm, formatPrice } from "@/lib/utils";

export interface FachadaStockRow {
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

type FachadaStockFilter = "all" | "zero" | "used";

function matches(row: FachadaStockRow, filter: FachadaStockFilter): boolean {
  if (filter === "zero") return row.kilometers === 0;
  if (filter === "used") return row.kilometers !== 0;
  return true;
}

function kmLine(kilometers: number): string {
  if (kilometers === 0) return "0 km";
  return `${formatKm(kilometers)} km`;
}

interface FachadaStockProps {
  rows: FachadaStockRow[];
  totalCars: number;
  zeroKmCars: number;
}

export function FachadaStock({
  rows,
  totalCars,
  zeroKmCars,
}: FachadaStockProps) {
  const [filter, setFilter] = useState<FachadaStockFilter>("all");
  const zeroCount = rows.filter((row) => row.kilometers === 0).length;
  const usedCount = rows.length - zeroCount;
  const visible = rows.filter((row) => matches(row, filter));

  if (rows.length === 0) {
    return <p className="dt-stock-empty">Sin unidades publicadas por ahora.</p>;
  }

  return (
    <>
      <div className="dt-chips" role="group" aria-label="Filtrar el stock">
        <button
          type="button"
          className="dt-chip"
          aria-pressed={filter === "zero"}
          onClick={() => setFilter("zero")}
        >
          0 KM ({zeroCount})
        </button>
        <button
          type="button"
          className="dt-chip"
          aria-pressed={filter === "used"}
          onClick={() => setFilter("used")}
        >
          USADOS SELECCIONADOS ({usedCount})
        </button>
        <button
          type="button"
          className="dt-chip"
          aria-pressed={filter === "all"}
          onClick={() => setFilter("all")}
        >
          Todo ({rows.length})
        </button>
      </div>
      <ul className="dt-stock-grid" aria-label="Unidades publicadas">
        {visible.map((row) => (
          <li key={row.id}>
            <a className="dt-stock-card" href={"/autos/" + row.slug}>
              <img
                src={row.image}
                alt={row.title}
                loading="lazy"
                decoding="async"
                width={400}
                height={300}
              />
              <span className="dt-stock-body">
                <span className="dt-stock-title">{row.title}</span>
                {row.version ? (
                  <span className="dt-stock-version">{row.version}</span>
                ) : null}
                <span className="dt-stock-meta">
                  {row.year} · {row.fuel} · {kmLine(row.kilometers)}
                </span>
                <span className="dt-stock-price">
                  {formatPrice(row.price, row.currency)}
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className="dt-stock-more">
        {totalCars} publicadas: {zeroKmCars} de 0 km, {totalCars - zeroKmCars}{" "}
        usadas. <a href="/catalogo">Ver el catálogo completo</a>
      </p>
    </>
  );
}
