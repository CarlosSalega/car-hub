"use client";

import Link from "next/link";
import { useState } from "react";

import { formatPrice } from "@/lib/utils";

export interface TradeUnit {
  slug: string;
  title: string;
  year: number;
  price: number;
  currency: string;
}

interface TradeCalculatorProps {
  units: TradeUnit[];
  consultHref: string;
}

function parseTrade(raw: string): number | null {
  const digits = raw.replace(/\D/g, "");

  if (digits === "") return null;

  const value = Number(digits);

  return Number.isSafeInteger(value) ? value : null;
}

export function TradeCalculator({ units, consultHref }: TradeCalculatorProps) {
  const [slug, setSlug] = useState(units[0]?.slug ?? "");
  const [trade, setTrade] = useState("");
  const unit = units.find((candidate) => candidate.slug === slug) ?? units[0];
  const tradeValue = parseTrade(trade);
  const balance = unit && tradeValue !== null ? unit.price - tradeValue : null;

  return (
    <div className="sr-trade__calc">
      <div className="sr-field">
        <label htmlFor="trade-unit">La unidad que te interesa</label>
        <select
          id="trade-unit"
          name="unit"
          value={slug}
          onChange={(event) => setSlug(event.target.value)}
        >
          {units.map((candidate) => (
            <option key={candidate.slug} value={candidate.slug}>
              {candidate.title} ·{" "}
              {formatPrice(candidate.price, candidate.currency)}
            </option>
          ))}
        </select>
      </div>
      <div className="sr-field">
        <label htmlFor="trade-value">Cuánto vale tu usado</label>
        <input
          id="trade-value"
          name="trade"
          inputMode="numeric"
          autoComplete="off"
          placeholder="Ej.: 15000000"
          value={trade}
          onChange={(event) => setTrade(event.target.value)}
        />
      </div>
      {balance !== null && unit ? (
        <p className="sr-balance" aria-live="polite">
          <span className="sr-balance__figure">
            {balance > 0
              ? `Te quedan ${formatPrice(balance, unit.currency)}`
              : "Cubrís el precio final"}
          </span>
          <span className="sr-balance__meta">
            {balance > 0
              ? `por financiar · ${unit.title}`
              : `${unit.title} · ${formatPrice(unit.price, unit.currency)}`}
          </span>
        </p>
      ) : null}
      <Link href={consultHref} className="sr-link">
        Consultar por esta unidad
      </Link>
    </div>
  );
}
