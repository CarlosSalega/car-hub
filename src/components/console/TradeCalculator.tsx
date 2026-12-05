"use client";

import { useState } from "react";

import { formatPrice } from "@/lib/utils";

export type TradeUnit = {
  slug: string;
  title: string;
  year: number;
  price: number;
  currency: string;
};

type TradeCalculatorProps = {
  units: TradeUnit[];
  consultHref: string;
};

function tradeValueOf(raw: string): number | null {
  const digits = raw.replace(/\D/g, "");
  if (digits === "") return null;
  return Number(digits);
}

export function TradeCalculator({ units, consultHref }: TradeCalculatorProps) {
  const [slug, setSlug] = useState(units[0]?.slug ?? "");
  const [trade, setTrade] = useState("");
  const selected = units.find((unit) => unit.slug === slug) ?? units[0];
  const tradeValue = tradeValueOf(trade);

  if (!selected) {
    return (
      <p className="cs-stock__empty">Sin unidades publicadas por ahora.</p>
    );
  }

  const balance = selected.price - (tradeValue ?? 0);
  const covered = tradeValue !== null && tradeValue >= selected.price;

  return (
    <div className="cs-trade__grid">
      <div>
        <div className="cs-field">
          <label htmlFor="permuta-unidad">La unidad que te interesa</label>
          <select
            id="permuta-unidad"
            className="cs-select"
            value={selected.slug}
            onChange={(event) => setSlug(event.target.value)}
          >
            {units.map((unit) => (
              <option key={unit.slug} value={unit.slug}>
                {unit.title}, {formatPrice(unit.price, unit.currency)}
              </option>
            ))}
          </select>
        </div>
        <div className="cs-field">
          <label htmlFor="permuta-valor">Cuánto vale tu usado</label>
          <input
            id="permuta-valor"
            className="cs-input"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="Ej.: 15000000"
            value={trade}
            onChange={(event) => setTrade(event.target.value)}
          />
        </div>
      </div>
      <div>
        <div className="cs-readout">
          <div className="cs-readout__row">
            <span>Precio final</span>
            <span className="cs-readout__value cs-reading">
              {formatPrice(selected.price, selected.currency)}
            </span>
          </div>
          {tradeValue !== null ? (
            <div className="cs-readout__row">
              <span>Tu usado vale</span>
              <span className="cs-readout__value cs-reading">
                {formatPrice(tradeValue, selected.currency)}
              </span>
            </div>
          ) : null}
          {tradeValue !== null ? (
            <div className="cs-readout__balance">
              <span className="cs-readout__figure">
                {covered
                  ? "Cubrís el precio final"
                  : `Te quedan ${formatPrice(balance, selected.currency)}`}
              </span>
              <span className="cs-readout__meta">
                {covered
                  ? "El valor de tu usado cubre la unidad"
                  : `${selected.title}, por financiar`}
              </span>
            </div>
          ) : null}
        </div>
        <p className="cs-stock__more">
          <a className="cs-more" href={consultHref}>
            Consultar por esta unidad
          </a>
        </p>
      </div>
    </div>
  );
}
