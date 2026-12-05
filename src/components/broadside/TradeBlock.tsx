"use client";

import { useState } from "react";

import { formatPrice } from "@/lib/utils";

export interface TradeUnit {
  slug: string;
  title: string;
  year: number;
  price: number;
  currency: string;
}

interface TradeBlockProps {
  units: TradeUnit[];
  whatsappHref: string;
}

function tradeValueOf(raw: string): number | null {
  const digits = raw.replace(/\D/g, "");
  if (digits === "") return null;
  return Number(digits);
}

export function TradeBlock({ units, whatsappHref }: TradeBlockProps) {
  const [slug, setSlug] = useState(units[0]?.slug ?? "");
  const [trade, setTrade] = useState("");
  const selected = units.find((unit) => unit.slug === slug) ?? units[0];
  const tradeValue = tradeValueOf(trade);

  if (!selected) {
    return (
      <>
        <p>Sin unidades publicadas por ahora.</p>
        <p className="bs-more">
          <a href={whatsappHref}>Coordinar una tasación por WhatsApp</a>
        </p>
      </>
    );
  }

  const balance = selected.price - (tradeValue ?? 0);
  const covered = tradeValue !== null && tradeValue >= selected.price;

  return (
    <div className="bs-trade-grid">
      <div>
        <p className="bs-field">
          <label htmlFor="permuta-unidad">La unidad que te interesa</label>
          <select
            id="permuta-unidad"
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
        <p className="bs-field">
          <label htmlFor="permuta-valor">Cuánto vale tu usado</label>
          <input
            id="permuta-valor"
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
        <dl className="bs-readout">
          <div className="bs-readout-row">
            <dt>Precio final</dt>
            <dd className="bs-readout-price">
              {formatPrice(selected.price, selected.currency)}
            </dd>
          </div>
          {tradeValue !== null ? (
            <div className="bs-readout-row">
              <dt>Tu usado vale</dt>
              <dd className="bs-readout-price">
                {formatPrice(tradeValue, selected.currency)}
              </dd>
            </div>
          ) : null}
          {tradeValue !== null ? (
            <div className="bs-readout-row">
              <dt>
                {covered ? "El valor de tu usado cubre la unidad" : "Resta"}
              </dt>
              <dd className="bs-balance">
                {covered
                  ? "Cubrís el precio final"
                  : `Te quedan ${formatPrice(balance, selected.currency)}`}
              </dd>
            </div>
          ) : null}
        </dl>
        {!covered || tradeValue === null ? (
          <p className="bs-balance-meta">{selected.title}, por financiar</p>
        ) : null}
        <p className="bs-trade-links">
          <a className="bs-action" href={whatsappHref}>
            Coordinar por WhatsApp
          </a>
          <a href={`/autos/${selected.slug}`}>Consultar por esta unidad</a>
        </p>
      </div>
    </div>
  );
}
