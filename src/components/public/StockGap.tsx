"use client";

import type { MouseEvent } from "react";
import { useState } from "react";

import { formatKm, formatPrice } from "@/lib/utils";

import { Container } from "./ui/Container";

const FORM_SELECT_ID = "lead-unidad";
const MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export interface StockGapUnit {
  id: string;
  slug: string;
  title: string;
  year: number;
  kilometers: number;
  price: number;
  currency: string;
}

interface StockGapProps {
  units: StockGapUnit[];
}

function groupThousands(digits: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function handOver(event: MouseEvent<HTMLAnchorElement>, slug: string) {
  const select = document.getElementById(FORM_SELECT_ID);

  if (!select) return;

  event.preventDefault();

  window.dispatchEvent(new CustomEvent("lead-unit", { detail: { slug } }));

  const reduced = window.matchMedia(MOTION_QUERY).matches;

  select.focus({ preventScroll: true });
  select.scrollIntoView({
    behavior: reduced ? "auto" : "smooth",
    block: "center",
  });
}

export function StockGap({ units }: StockGapProps) {
  const [digits, setDigits] = useState("");
  const amount = digits === "" ? null : Number(digits);
  const reached =
    amount === null ? 0 : units.filter((unit) => unit.price <= amount).length;

  if (units.length === 0) return null;

  return (
    <div
      data-slot="gap-band"
      className="bg-field text-field-ink mt-16 sm:mt-20"
    >
      <Container className="py-16 sm:py-20 lg:py-24">
        <div className="grid min-w-0 gap-10 lg:grid-cols-12 lg:items-end lg:gap-16">
          <div className="min-w-0 lg:col-span-6">
            <p className="text-lead max-w-[24ch] text-balance">
              El hueco entre lo que tenés y el precio.
            </p>
            <p className="text-body text-field-muted mt-3 max-w-[46ch]">
              Poné cuánto podés poner: cada unidad de abajo contesta con su
              precio y con lo que falta.
            </p>
          </div>

          <div className="grid min-w-0 gap-2 lg:col-span-6">
            <label htmlFor="gap-amount" className="text-fine text-field-muted">
              ¿Cuánto podés poner?
            </label>

            <div className="border-field-ink/30 focus-within:border-field-ink flex items-baseline gap-2 border-b pb-1">
              <span aria-hidden="true" className="text-lead text-field-muted">
                $
              </span>
              <input
                id="gap-amount"
                data-slot="gap-amount"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="0"
                value={groupThousands(digits)}
                onChange={(event) =>
                  setDigits(
                    event.target.value
                      .replace(/\D/g, "")
                      .replace(/^0+(?=\d)/, ""),
                  )
                }
                className="text-lead text-field-ink placeholder:text-field-muted focus-visible:ring-field-ink/40 w-full min-w-0 rounded-sm bg-transparent tabular-nums outline-none focus-visible:ring-2"
              />
            </div>

            <p
              data-slot="gap-answer"
              aria-live="polite"
              className="text-body min-h-6"
            >
              {amount === null
                ? null
                : `Alcanzás ${reached} de ${units.length} ${
                    units.length === 1 ? "unidad" : "unidades"
                  }`}
            </p>
          </div>
        </div>

        <ul data-slot="gap-list" className="mt-12 flex flex-col sm:mt-16">
          {units.map((unit) => (
            <li
              key={unit.id}
              data-slot="gap-row"
              className="border-field-ink/15 grid min-w-0 grid-cols-1 gap-x-8 gap-y-2 border-t py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
            >
              <div className="min-w-0">
                <p
                  data-slot="gap-title"
                  className="text-lead min-w-0 font-semibold wrap-anywhere"
                >
                  {unit.title}
                </p>
                <p
                  data-slot="gap-figures"
                  className="text-fine text-field-muted"
                >
                  {unit.year}, {formatKm(unit.kilometers)} km
                </p>
              </div>

              <div className="flex min-w-0 flex-wrap items-baseline gap-x-4 gap-y-1 sm:justify-end">
                <p
                  data-slot="gap-price"
                  className="text-plate text-body whitespace-nowrap"
                >
                  {formatPrice(unit.price, unit.currency)}
                </p>

                {amount === null ? null : (
                  <p
                    data-slot="gap-line"
                    className="text-plate text-body whitespace-nowrap"
                  >
                    {unit.price <= amount
                      ? "te alcanza"
                      : `te faltan ${formatPrice(
                          unit.price - amount,
                          unit.currency,
                        )}`}
                  </p>
                )}

                <a
                  data-slot="gap-action"
                  href="#reserva"
                  onClick={(event) => handOver(event, unit.slug)}
                  className="text-fine inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:no-underline"
                >
                  Reservar
                </a>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </div>
  );
}
