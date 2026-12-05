"use client";

import { useRef, useState } from "react";

import {
  useLeadSubmission,
  type LeadFormValues,
} from "@/components/leads/use-lead-submission";
import { LEAD_HONEYPOT_FIELD } from "@/lib/leads/honeypot";
import { formatPrice } from "@/lib/utils";

type LeadIntent = "reserve" | "search" | "finance";

const INTENTS: ReadonlyArray<{
  value: LeadIntent;
  label: string;
  hint: string;
}> = [
  {
    value: "reserve",
    label: "Quiero reservar un auto",
    hint: "Elegís la unidad y coordinamos la visita",
  },
  {
    value: "search",
    label: "Busco un auto que no veo",
    hint: "Nos decís cuál y seguimos el stock",
  },
  {
    value: "finance",
    label: "Quiero consultar financiación",
    hint: "Nos decís qué querés saber",
  },
];

const SUCCESS: Record<LeadIntent, { title: string; body: string }> = {
  reserve: {
    title: "Recibimos tu pedido.",
    body: "Coordinás con el vendedor la visita y la forma de pago: la reserva no queda confirmada por este formulario.",
  },
  search: {
    title: "Recibimos tu búsqueda.",
    body: "Seguimos el stock y te avisamos en cuanto entre una unidad que encaje con lo que buscás.",
  },
  finance: {
    title: "Recibimos tu consulta.",
    body: "La cuota y las condiciones te las confirman antes de firmar: este formulario no aprueba el crédito, solo deja tu consulta.",
  },
};

const SUBMIT_LABEL: Record<LeadIntent, string> = {
  reserve: "Pedir reserva",
  search: "Pedir que la busquen.",
  finance: "Consultar financiación",
};

const CONSENT_LABEL: Record<LeadIntent, string> = {
  reserve: "Acepto que me contacten por esta reserva.",
  search: "Acepto que me contacten por esta búsqueda.",
  finance: "Acepto que me contacten por esta consulta.",
};

const SEARCH_OTHER = "busco-otra-cosa";

const FINANCE_MESSAGE_PREFIX = "Financiación: ";

const initialValues: LeadFormValues = {
  carSlug: "",
  name: "",
  phone: "",
  message: "",
  consent: false,
  [LEAD_HONEYPOT_FIELD]: "",
};

export type ConsultUnit = {
  id: string;
  slug: string;
  title: string;
  year: number;
  price: number;
  currency: string;
};

type ConsultFormProps = {
  units: ConsultUnit[];
  dealerName: string;
  phoneDisplay: string;
  telHref: string;
  whatsappHref: string;
};

function unitLabel(unit: ConsultUnit): string {
  return [
    unit.title,
    unit.title.includes(String(unit.year)) ? null : unit.year,
    formatPrice(unit.price, unit.currency),
  ]
    .filter(Boolean)
    .join(", ");
}

export function ConsultForm({
  units,
  dealerName,
  phoneDisplay,
  telHref,
  whatsappHref,
}: ConsultFormProps) {
  const [intent, setIntent] = useState<LeadIntent>("reserve");
  const messageRef = useRef<HTMLTextAreaElement>(null);

  const submission = useLeadSubmission({
    initialValues,
    messageRequired: intent !== "reserve",
    unitRequired: intent === "reserve",
    messagePrefix: intent === "finance" ? FINANCE_MESSAGE_PREFIX : undefined,
    messageEmpty:
      intent === "finance"
        ? "Contanos qué querés saber de la financiación"
        : undefined,
  });

  const financing = intent === "finance";
  const searching = intent === "search";

  function chooseIntent(next: LeadIntent) {
    if (next === intent) return;
    setIntent(next);
    if (next === "search") submission.update("carSlug", "");
    submission.update("message", "");
  }

  function chooseUnit(value: string) {
    if (value === SEARCH_OTHER) {
      chooseIntent("search");
      requestAnimationFrame(() => messageRef.current?.focus());
      return;
    }
    submission.update("carSlug", value);
    if (searching) {
      setIntent("reserve");
      submission.update("message", "");
    }
  }

  if (submission.status === "sent") {
    const success = SUCCESS[intent];

    return (
      <div
        ref={submission.successRef}
        role="status"
        tabIndex={-1}
        className="cs-success"
      >
        <p className="cs-success__title">{success.title}</p>
        <p className="cs-success__text">
          Te va a escribir {dealerName} por WhatsApp o te va a llamar por
          teléfono. {success.body}
        </p>
        <p className="cs-stock__more">
          <a className="cs-more" href={telHref}>
            {phoneDisplay}
          </a>
        </p>
        <p className="cs-stock__more">
          <a className="cs-more" href={whatsappHref}>
            Escribinos por WhatsApp
          </a>
        </p>
      </div>
    );
  }

  return (
    <form
      ref={submission.formRef}
      onSubmit={submission.handleSubmit}
      noValidate
      className="cs-slip"
    >
      <fieldset className="cs-intents">
        <legend>¿Qué querés hacer?</legend>
        {INTENTS.map((option) => (
          <label key={option.value} className="cs-radio">
            <input
              type="radio"
              name="intent"
              value={option.value}
              checked={intent === option.value}
              onChange={() => chooseIntent(option.value)}
            />
            <span>
              <span className="cs-radio__label">{option.label}</span>
              <span className="cs-radio__hint">{option.hint}</span>
            </span>
          </label>
        ))}
      </fieldset>

      {searching ? (
        <div className="cs-field">
          <label htmlFor="consulta-busqueda">¿Qué estás buscando?</label>
          <textarea
            ref={messageRef}
            id="consulta-busqueda"
            name="message"
            rows={4}
            className="cs-textarea"
            placeholder="Ej.: SUV automática, 2022 o más nueva."
            required
            value={submission.values.message}
            onChange={(event) =>
              submission.update("message", event.target.value)
            }
            onBlur={() => submission.validate("message")}
            aria-invalid={Boolean(submission.errorFor("message"))}
            aria-describedby={
              submission.errorFor("message")
                ? "consulta-busqueda-error"
                : undefined
            }
          />
          {submission.errorFor("message") ? (
            <p id="consulta-busqueda-error" className="cs-error">
              {submission.errorFor("message")}
            </p>
          ) : null}
        </div>
      ) : (
        <div className="cs-field">
          <label htmlFor="consulta-unidad">
            {financing
              ? "¿Para qué unidad es la consulta?"
              : "¿Qué unidad te interesa?"}
          </label>
          <select
            id="consulta-unidad"
            name="unit"
            className="cs-select"
            required={intent === "reserve"}
            value={submission.values.carSlug}
            onChange={(event) => chooseUnit(event.target.value)}
            onBlur={() => submission.validate("carSlug")}
            aria-invalid={Boolean(submission.errorFor("carSlug"))}
            aria-describedby={
              submission.errorFor("carSlug")
                ? "consulta-unidad-error"
                : undefined
            }
          >
            <option value="">Elegí una unidad</option>
            {units.map((unit) => (
              <option key={unit.id} value={unit.slug}>
                {unitLabel(unit)}
              </option>
            ))}
            <option value={SEARCH_OTHER}>
              No la encontré: busco otra cosa
            </option>
          </select>
          {submission.errorFor("carSlug") ? (
            <p id="consulta-unidad-error" className="cs-error">
              {submission.errorFor("carSlug")}
            </p>
          ) : null}
        </div>
      )}

      {financing ? (
        <div className="cs-field">
          <label htmlFor="consulta-financiacion">
            ¿Qué querés saber de la financiación?
          </label>
          <textarea
            ref={messageRef}
            id="consulta-financiacion"
            name="message"
            rows={4}
            className="cs-textarea"
            placeholder="Ej.: Quiero financiar parte del auto con un prendario."
            required
            value={submission.values.message}
            onChange={(event) =>
              submission.update("message", event.target.value)
            }
            onBlur={() => submission.validate("message")}
            aria-invalid={Boolean(submission.errorFor("message"))}
            aria-describedby={
              submission.errorFor("message")
                ? "consulta-financiacion-error"
                : undefined
            }
          />
          {submission.errorFor("message") ? (
            <p id="consulta-financiacion-error" className="cs-error">
              {submission.errorFor("message")}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="cs-field">
        <label htmlFor="consulta-nombre">Tu nombre</label>
        <input
          id="consulta-nombre"
          name="name"
          type="text"
          autoComplete="name"
          className="cs-input"
          required
          value={submission.values.name}
          onChange={(event) => submission.update("name", event.target.value)}
          onBlur={() => submission.validate("name")}
          aria-invalid={Boolean(submission.errorFor("name"))}
          aria-describedby={
            submission.errorFor("name") ? "consulta-nombre-error" : undefined
          }
        />
        {submission.errorFor("name") ? (
          <p id="consulta-nombre-error" className="cs-error">
            {submission.errorFor("name")}
          </p>
        ) : null}
      </div>

      <div className="cs-field">
        <label htmlFor="consulta-telefono">Tu teléfono</label>
        <input
          id="consulta-telefono"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="Ej.: 342 555 1234"
          className="cs-input"
          required
          value={submission.values.phone}
          onChange={(event) => submission.update("phone", event.target.value)}
          onBlur={() => submission.validate("phone")}
          aria-invalid={Boolean(submission.errorFor("phone"))}
          aria-describedby={
            submission.errorFor("phone") ? "consulta-telefono-error" : undefined
          }
        />
        {submission.errorFor("phone") ? (
          <p id="consulta-telefono-error" className="cs-error">
            {submission.errorFor("phone")}
          </p>
        ) : null}
      </div>

      <div className="cs-field">
        <label htmlFor="consulta-consentimiento" className="cs-check">
          <input
            id="consulta-consentimiento"
            name="consent"
            type="checkbox"
            required
            checked={submission.values.consent}
            onChange={(event) =>
              submission.update("consent", event.target.checked)
            }
            onBlur={() => submission.validate("consent")}
            aria-invalid={Boolean(submission.errorFor("consent"))}
            aria-describedby={
              submission.errorFor("consent")
                ? "consulta-consentimiento-error"
                : undefined
            }
          />
          <span>{CONSENT_LABEL[intent]}</span>
        </label>
        {submission.errorFor("consent") ? (
          <p id="consulta-consentimiento-error" className="cs-error">
            {submission.errorFor("consent")}
          </p>
        ) : null}
      </div>

      <input
        type="text"
        name={LEAD_HONEYPOT_FIELD}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={submission.values[LEAD_HONEYPOT_FIELD]}
        onChange={(event) =>
          submission.update(LEAD_HONEYPOT_FIELD, event.target.value)
        }
        className="cs-honeypot"
      />

      {submission.formError ? (
        <p role="alert" className="cs-error">
          {submission.formError}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={submission.status === "sending"}
        className="cs-action"
      >
        {submission.status === "sending" ? "Enviando…" : SUBMIT_LABEL[intent]}
      </button>
    </form>
  );
}
