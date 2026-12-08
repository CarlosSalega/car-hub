"use client";

import { useState } from "react";

import { formatPrice } from "@/lib/utils";

export interface FachadaTradeUnit {
  slug: string;
  title: string;
  year: number;
  price: number;
  currency: string;
}

interface FachadaTradeProps {
  units: FachadaTradeUnit[];
  whatsappHref: string;
}

function tradeValueOf(raw: string): number | null {
  const digits = raw.replace(/\D/g, "");
  if (digits === "") return null;
  return Number(digits);
}

export function FachadaTrade({ units, whatsappHref }: FachadaTradeProps) {
  const [slug, setSlug] = useState(units[0]?.slug ?? "");
  const [trade, setTrade] = useState("");
  const selected = units.find((unit) => unit.slug === slug) ?? units[0];
  const tradeValue = tradeValueOf(trade);

  if (!selected) {
    return (
      <>
        <p>Sin unidades publicadas por ahora.</p>
        <p className="dt-trade-links">
          <a className="dt-action" href={whatsappHref}>
            Coordinar por WhatsApp
          </a>
        </p>
      </>
    );
  }

  const balance = selected.price - (tradeValue ?? 0);
  const covered = tradeValue !== null && tradeValue >= selected.price;

  return (
    <div className="dt-trade-grid">
      <div className="dt-trade-fields">
        <p className="dt-field">
          <label htmlFor="dt-trade-unit">La unidad que te interesa</label>
          <select
            id="dt-trade-unit"
            value={selected.slug}
            onChange={(event) => setSlug(event.target.value)}
          >
            {units.map((unit) => (
              <option key={unit.slug} value={unit.slug}>
                {unit.title}, {formatPrice(unit.price, unit.currency)}
              </option>
            ))}
          </select>
        </p>
        <p className="dt-field">
          <label htmlFor="dt-trade-value">Cuánto vale tu usado</label>
          <input
            id="dt-trade-value"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="Ej.: 15000000"
            value={trade}
            onChange={(event) => setTrade(event.target.value)}
          />
        </p>
      </div>
      <div>
        <dl className="dt-readout">
          <div className="dt-readout-row">
            <dt>Precio final</dt>
            <dd className="dt-readout-price">
              {formatPrice(selected.price, selected.currency)}
            </dd>
          </div>
          {tradeValue !== null ? (
            <div className="dt-readout-row">
              <dt>Tu usado vale</dt>
              <dd className="dt-readout-price">
                {formatPrice(tradeValue, selected.currency)}
              </dd>
            </div>
          ) : null}
          {tradeValue !== null ? (
            <div className="dt-readout-row">
              <dt>
                {covered ? "El valor de tu usado cubre la unidad" : "Resta"}
              </dt>
              <dd className="dt-balance">
                {covered
                  ? "Cubrís el precio final"
                  : `Te quedan ${formatPrice(balance, selected.currency)}`}
              </dd>
            </div>
          ) : null}
        </dl>
        <p className="dt-trade-links">
          <a className="dt-action" href={whatsappHref}>
            Coordinar por WhatsApp
          </a>
          <a className="dt-ghost" href={`/autos/${selected.slug}`}>
            Consultar por esta unidad
          </a>
        </p>
      </div>
    </div>
  );
}
