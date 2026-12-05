"use client";

import { useState } from "react";

import { formatKm, formatPrice } from "@/lib/utils";
import type { ConsoleRow } from "./StockPanel";

type Filter = "all" | "zero" | "used";

function matches(row: ConsoleRow, filter: Filter): boolean {
  if (filter === "zero") return row.kilometers === 0;
  if (filter === "used") return row.kilometers !== 0;
  return true;
}

function kmLine(kilometers: number): string {
  if (kilometers === 0) return "0 km";
  return `${formatKm(kilometers)} km`;
}

export function StockLedger({ rows }: { rows: ConsoleRow[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const zeroCount = rows.filter((row) => row.kilometers === 0).length;
  const usedCount = rows.length - zeroCount;
  const visible = rows.filter((row) => matches(row, filter));

  if (rows.length === 0) {
    return (
      <p className="cs-stock__empty">Sin unidades publicadas por ahora.</p>
    );
  }

  return (
    <>
      <div className="cs-filters" role="group" aria-label="Filtrar por estado">
        <button
          type="button"
          className="cs-chip"
          aria-pressed={filter === "all"}
          onClick={() => setFilter("all")}
        >
          Todas ({rows.length})
        </button>
        <button
          type="button"
          className="cs-chip"
          aria-pressed={filter === "zero"}
          onClick={() => setFilter("zero")}
        >
          0 km ({zeroCount})
        </button>
        <button
          type="button"
          className="cs-chip"
          aria-pressed={filter === "used"}
          onClick={() => setFilter("used")}
        >
          Usadas ({usedCount})
        </button>
      </div>
      {visible.length === 0 ? (
        <p className="cs-stock__empty">
          Ninguna unidad en este estado por ahora.
        </p>
      ) : (
        <ul className="cs-ledger">
          {visible.map((row) => (
            <li key={row.id} className="cs-row">
              <a className="cs-row__link" href={`/autos/${row.slug}`}>
                <span className="cs-proof">
                  <img
                    src={row.image}
                    alt={row.title}
                    width={320}
                    height={240}
                    loading="lazy"
                    decoding="async"
                  />
                </span>
                <span className="cs-row__main">
                  <span className="cs-row__title">{row.title}</span>
                  <span className="cs-row__sub">
                    <span className="cs-reading">{row.version}</span>
                    <span
                      className="cs-state"
                      data-kind={row.kilometers === 0 ? "zero" : "used"}
                    >
                      {row.kilometers === 0 ? "0 km" : "Usado"}
                    </span>
                  </span>
                </span>
                <span className="cs-row__readings">
                  <span className="cs-row__cell cs-reading">{row.year}</span>
                  <span className="cs-row__cell cs-reading">
                    {kmLine(row.kilometers)}
                  </span>
                  <span className="cs-row__cell cs-reading">{row.fuel}</span>
                  <span className="cs-row__price cs-reading">
                    {formatPrice(row.price, row.currency)}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
