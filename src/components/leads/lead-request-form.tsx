"use client";

import { useEffect, useRef, useState } from "react";

import { LEAD_HONEYPOT_FIELD } from "@/lib/leads/honeypot";

import {
  LeadConsentField,
  LeadFormAlert,
  LeadHoneypot,
  LeadIntentField,
  LeadSelectField,
  LeadSubmitButton,
  LeadSuccess,
  LeadTextareaField,
  LeadTextField,
  type LeadContact,
  type LeadIntentOption,
  type LeadUnitOption,
} from "./lead-form-parts";
import { useLeadSubmission, type LeadFormValues } from "./use-lead-submission";

const SEARCH_OTHER = "busco-otra-cosa";

const FINANCE_MESSAGE_PREFIX = "Financiación: ";

type LeadIntent = "reserve" | "search" | "finance";

const INTENTS: LeadIntentOption[] = [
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
  const [intent, setIntent] = useState<LeadIntent>("reserve");
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const steerFocus = useRef(false);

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

  useEffect(() => {
    if (!steerFocus.current) return;
    steerFocus.current = false;
    if (!searching && !financing) return;
    messageRef.current?.focus();
  }, [searching, financing]);

  function chooseIntent(next: LeadIntent) {
    if (next === intent) return;
    setIntent(next);
    if (next === "search") submission.update("carSlug", "");
    submission.update("message", "");
  }

  function chooseUnit(value: string) {
    if (value === SEARCH_OTHER) {
      steerFocus.current = true;
      chooseIntent("search");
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
      <LeadSuccess
        containerRef={submission.successRef}
        title={success.title}
        body={`Te va a escribir ${contact.dealerName} por WhatsApp o te va a llamar por teléfono. ${success.body}`}
        contact={contact}
      />
    );
  }

  return (
    <form
      ref={submission.formRef}
      onSubmit={submission.handleSubmit}
      noValidate
      className="border-ink bg-plate shadow-card border-2 p-6 sm:p-8"
    >
      <div className="grid gap-4">
        <LeadIntentField
          name="intent"
          legend="¿Qué querés hacer?"
          value={intent}
          options={INTENTS}
          onChange={(value) => chooseIntent(value as LeadIntent)}
        />

        {searching ? (
          <LeadTextareaField
            id="lead-buscas"
            name="message"
            label="¿Qué estás buscando?"
            placeholder="Ej.: SUV automática, 2022 o más nueva, hasta $40.000.000."
            rows={4}
            inputRef={messageRef}
            value={submission.values.message}
            onChange={(value) => submission.update("message", value)}
            onBlur={() => submission.validate("message")}
            error={submission.errorFor("message")}
          />
        ) : (
          <LeadSelectField
            id="lead-unidad"
            name="unit"
            label={
              financing
                ? "¿Para qué unidad es la consulta?"
                : "¿Qué unidad te interesa?"
            }
            placeholder="Elegí una unidad"
            optional={financing}
            lastOption={{
              value: SEARCH_OTHER,
              label: "No la encontré: busco otra cosa",
            }}
            value={submission.values.carSlug}
            options={units}
            onChange={chooseUnit}
            onBlur={() => submission.validate("carSlug")}
            error={submission.errorFor("carSlug")}
          />
        )}

        {financing ? (
          <LeadTextareaField
            id="lead-financiacion"
            name="message"
            label="¿Qué querés saber de la financiación?"
            placeholder="Ej.: Quiero financiar parte del auto con un prendario y saber qué necesito."
            rows={4}
            inputRef={messageRef}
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
          label={CONSENT_LABEL[intent]}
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
          idleLabel={SUBMIT_LABEL[intent]}
        />
      </div>
    </form>
  );
}
