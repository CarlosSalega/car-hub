"use client";

import { useEffect, useRef, useState } from "react";

import { LEAD_HONEYPOT_FIELD } from "@/lib/leads/honeypot";

import {
  LeadConsentField,
  LeadFormAlert,
  LeadHoneypot,
  LeadSelectField,
  LeadSubmitButton,
  LeadSuccess,
  LeadTextareaField,
  LeadTextField,
  type LeadContact,
  type LeadUnitOption,
} from "./lead-form-parts";
import { useLeadSubmission, type LeadFormValues } from "./use-lead-submission";

const SEARCH_OTHER = "busco-otra-cosa";
const UNIT_EVENT = "lead-unit";

const initialValues: LeadFormValues = {
  carSlug: "",
  name: "",
  phone: "",
  message: "",
  consent: false,
  [LEAD_HONEYPOT_FIELD]: "",
};

interface LeadRequestFormProps {
  units: LeadUnitOption[];
  contact: LeadContact;
}

export function LeadRequestForm({ units, contact }: LeadRequestFormProps) {
  const [choice, setChoice] = useState("");
  const requestRef = useRef<HTMLTextAreaElement>(null);
  const searching = choice === SEARCH_OTHER;

  const submission = useLeadSubmission({
    initialValues,
    messageRequired: searching,
    unitRequired: !searching,
  });

  useEffect(() => {
    if (searching) requestRef.current?.focus();
  }, [searching]);

  useEffect(() => {
    function takeUnit(event: Event) {
      const slug = (event as CustomEvent<{ slug?: string }>).detail?.slug;

      if (!slug) return;
      if (!units.some((unit) => unit.slug === slug)) return;

      choose(slug);
    }

    window.addEventListener(UNIT_EVENT, takeUnit);

    return () => window.removeEventListener(UNIT_EVENT, takeUnit);
  }, [units, choose]);

  function choose(value: string) {
    const asksForSearch = value === SEARCH_OTHER;

    setChoice(value);
    submission.update("carSlug", asksForSearch ? "" : value);
    if (!asksForSearch) submission.update("message", "");
  }

  if (submission.status === "sent") {
    return (
      <LeadSuccess
        containerRef={submission.successRef}
        title={searching ? "Recibimos tu búsqueda." : "Recibimos tu pedido."}
        body={
          searching
            ? `Te va a escribir ${contact.dealerName} por WhatsApp o te va a llamar por teléfono. Seguimos el stock y te avisamos en cuanto entre una unidad que encaje con lo que buscás.`
            : `Te va a escribir ${contact.dealerName} por WhatsApp o te va a llamar por teléfono. Coordinás con el vendedor la visita y la forma de pago: la reserva no queda confirmada por este formulario.`
        }
        contact={contact}
      />
    );
  }

  return (
    <form
      ref={submission.formRef}
      onSubmit={submission.handleSubmit}
      noValidate
      className="border-border bg-card rounded-xl border p-6 sm:p-8"
    >
      <div className="grid gap-4">
        <LeadSelectField
          id="lead-unidad"
          name="unit"
          label="¿Qué unidad te interesa?"
          placeholder="Elegí una unidad"
          lastOption={{
            value: SEARCH_OTHER,
            label: "No la encontré: busco otra cosa",
          }}
          value={choice}
          options={units}
          onChange={choose}
          onBlur={() => submission.validate("carSlug")}
          error={submission.errorFor("carSlug")}
        />

        {searching ? (
          <LeadTextareaField
            id="lead-buscas"
            name="message"
            label="¿Qué estás buscando?"
            placeholder="Ej.: SUV automática, 2022 o más nueva, hasta $40.000.000."
            rows={4}
            inputRef={requestRef}
            value={submission.values.message}
            onChange={(value) => submission.update("message", value)}
            onBlur={() => submission.validate("message")}
            error={submission.errorFor("message")}
          />
        ) : null}

        <LeadTextField
          id="lead-nombre"
          name="name"
          label="Tu nombre"
          autoComplete="name"
          value={submission.values.name}
          onChange={(value) => submission.update("name", value)}
          onBlur={() => submission.validate("name")}
          error={submission.errorFor("name")}
        />

        <LeadTextField
          id="lead-telefono"
          name="phone"
          label="Tu teléfono"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="Ej.: 342 555 1234"
          value={submission.values.phone}
          onChange={(value) => submission.update("phone", value)}
          onBlur={() => submission.validate("phone")}
          error={submission.errorFor("phone")}
        />

        <LeadConsentField
          id="lead-consentimiento"
          label={
            searching
              ? "Acepto que me contacten por esta búsqueda."
              : "Acepto que me contacten por esta reserva."
          }
          checked={submission.values.consent}
          onChange={(checked) => submission.update("consent", checked)}
          onBlur={() => submission.validate("consent")}
          error={submission.errorFor("consent")}
        />

        <LeadHoneypot
          id="lead-empresa"
          value={submission.values[LEAD_HONEYPOT_FIELD]}
          onChange={(value) => submission.update(LEAD_HONEYPOT_FIELD, value)}
        />

        <LeadFormAlert id="lead-form-error" message={submission.formError} />

        <LeadSubmitButton
          pending={submission.status === "sending"}
          idleLabel={searching ? "Pedir que la busquen." : "Pedir reserva"}
        />
      </div>
    </form>
  );
}
