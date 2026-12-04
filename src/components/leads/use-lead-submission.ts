"use client";

import type { FormEvent } from "react";
import { useEffect, useRef, useState } from "react";

import { readAttribution } from "@/lib/leads/attribution";
import { LEAD_HONEYPOT_FIELD } from "@/lib/leads/honeypot";

export type LeadFieldName =
  | "name"
  | "phone"
  | "message"
  | "carSlug"
  | "consent";

export type LeadFieldErrors = Partial<Record<string, string[]>>;

export interface LeadFormValues {
  name: string;
  phone: string;
  message: string;
  carSlug: string;
  consent: boolean;
  [LEAD_HONEYPOT_FIELD]: string;
}

export type LeadFormStatus = "idle" | "sending" | "sent";

const MIN_PHONE_DIGITS = 6;
const MAX_NAME = 80;
const MAX_PHONE = 25;
const MAX_MESSAGE = 1000;

interface LeadRules {
  messageRequired: boolean;
  unitRequired: boolean;
  messageEmpty: string;
}

const MESSAGES = {
  name: "Decinos tu nombre",
  nameLong: "El nombre es demasiado largo",
  phone: "Dejanos un teléfono para contactarte",
  phoneLong: "El teléfono es demasiado largo",
  phoneDigits: "El teléfono debe tener al menos 6 dígitos",
  message: "Contanos qué estás buscando",
  messageLong: "El mensaje es demasiado largo",
  unit: "Elegí una unidad o contanos qué estás buscando",
  consent: "Necesitamos tu permiso para contactarte",
  network: "No pudimos enviar tu consulta. Revisá tu conexión.",
  send: "No pudimos enviar tu consulta. Probá otra vez.",
} as const;

function messageFor(
  field: LeadFieldName,
  values: LeadFormValues,
  rules: LeadRules,
  messagePrefix?: string,
): string | undefined {
  const value = values[field];

  switch (field) {
    case "name": {
      const name = String(value).trim();
      if (name.length < 2) return MESSAGES.name;
      if (name.length > MAX_NAME) return MESSAGES.nameLong;
      return undefined;
    }
    case "phone": {
      const phone = String(value).trim();
      if (phone.length < MIN_PHONE_DIGITS) return MESSAGES.phone;
      if (phone.length > MAX_PHONE) return MESSAGES.phoneLong;
      if ((phone.match(/\d/g) ?? []).length < MIN_PHONE_DIGITS)
        return MESSAGES.phoneDigits;
      return undefined;
    }
    case "message": {
      const message = String(value).trim();
      if (message === "")
        return rules.messageRequired ? rules.messageEmpty : undefined;
      const prefixed = messagePrefix ? `${messagePrefix}${message}` : message;
      return prefixed.length > MAX_MESSAGE ? MESSAGES.messageLong : undefined;
    }
    case "carSlug":
      return String(value) === "" && rules.unitRequired
        ? MESSAGES.unit
        : undefined;
    case "consent":
      return values.consent ? undefined : MESSAGES.consent;
  }
}

function fieldsFor(rules: LeadRules): LeadFieldName[] {
  return [
    ...(rules.unitRequired ? (["carSlug"] as const) : []),
    "name",
    "phone",
    ...(rules.messageRequired ? (["message"] as const) : []),
    "consent",
  ];
}

interface LeadSubmissionOptions {
  initialValues: LeadFormValues;
  messageRequired?: boolean;
  unitRequired?: boolean;
  messagePrefix?: string;
  messageEmpty?: string;
}

export function useLeadSubmission({
  initialValues,
  messageRequired = false,
  unitRequired = false,
  messagePrefix,
  messageEmpty = MESSAGES.message,
}: LeadSubmissionOptions) {
  const [values, setValues] = useState<LeadFormValues>(initialValues);
  const [fieldErrors, setFieldErrors] = useState<LeadFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [status, setStatus] = useState<LeadFormStatus>("idle");
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const focusPending = useRef(false);

  const rules: LeadRules = { messageRequired, unitRequired, messageEmpty };

  useEffect(() => {
    if (status !== "sent") return;
    successRef.current?.focus();
  }, [status]);

  useEffect(() => {
    if (!focusPending.current) return;
    focusPending.current = false;
    formRef.current
      ?.querySelector<HTMLElement>('[aria-invalid="true"]')
      ?.focus();
  }, [fieldErrors]);

  function update<K extends keyof LeadFormValues>(
    field: K,
    value: LeadFormValues[K],
  ) {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) =>
      current[field] ? { ...current, [field]: undefined } : current,
    );
  }

  function validate(field: LeadFieldName) {
    const message = messageFor(field, values, rules, messagePrefix);
    setFieldErrors((current) => ({
      ...current,
      [field]: message ? [message] : undefined,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (status === "sending") return;

    const nextErrors: LeadFieldErrors = {};

    for (const field of fieldsFor(rules)) {
      const message = messageFor(field, values, rules, messagePrefix);
      if (message) nextErrors[field] = [message];
    }

    if (Object.keys(nextErrors).length > 0) {
      focusPending.current = true;
      setFieldErrors(nextErrors);
      setFormError(null);
      return;
    }

    setStatus("sending");
    setFormError(null);
    setFieldErrors({});

    const trimmedMessage = values.message.trim();
    const body: Record<string, unknown> = {
      name: values.name,
      phone: values.phone,
      message:
        trimmedMessage && messagePrefix
          ? `${messagePrefix}${trimmedMessage}`
          : values.message,
      consent: values.consent,
      [LEAD_HONEYPOT_FIELD]: values[LEAD_HONEYPOT_FIELD],
      attribution: readAttribution(),
    };

    if (values.carSlug) body.carSlug = values.carSlug;

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const payload = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string | { fieldErrors?: LeadFieldErrors };
      } | null;

      if (!response.ok) {
        const error = payload?.error;

        if (error && typeof error === "object" && error.fieldErrors) {
          focusPending.current = true;
          setFieldErrors(error.fieldErrors);
          setStatus("idle");
          return;
        }

        setFormError(typeof error === "string" ? error : MESSAGES.send);
        setStatus("idle");
        return;
      }

      setValues(initialValues);
      setStatus("sent");
    } catch {
      setFormError(MESSAGES.network);
      setStatus("idle");
    }
  }

  return {
    values,
    fieldErrors,
    formError,
    status,
    formRef,
    successRef,
    update,
    validate,
    handleSubmit,
    errorFor(field: LeadFieldName) {
      return fieldErrors[field]?.[0];
    },
  };
}
