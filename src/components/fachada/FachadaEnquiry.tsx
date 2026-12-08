"use client";

import {
  useLeadSubmission,
  type LeadFormValues,
} from "@/components/leads/use-lead-submission";
import { LEAD_HONEYPOT_FIELD } from "@/lib/leads/honeypot";

const initialValues: LeadFormValues = {
  carSlug: "",
  name: "",
  phone: "",
  message: "",
  consent: false,
  [LEAD_HONEYPOT_FIELD]: "",
};

export function FachadaEnquiry({ siteName }: { siteName: string }) {
  const submission = useLeadSubmission({
    initialValues,
    messageRequired: true,
    unitRequired: false,
    messageEmpty: "Contanos qué estás buscando",
  });

  if (submission.status === "sent") {
    return (
      <div
        ref={submission.successRef}
        tabIndex={-1}
        role="status"
        className="dt-success"
      >
        <p className="dt-success-title">Recibimos tu consulta.</p>
        <p>Te escribimos al teléfono que dejaste.</p>
      </div>
    );
  }

  const nameError = submission.errorFor("name");
  const phoneError = submission.errorFor("phone");
  const messageError = submission.errorFor("message");
  const consentError = submission.errorFor("consent");

  return (
    <form
      ref={submission.formRef}
      onSubmit={submission.handleSubmit}
      noValidate
      className="dt-enquiry-form"
    >
      <p className="dt-field">
        <label htmlFor="dt-enquiry-name">Tu nombre</label>
        <input
          id="dt-enquiry-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          value={submission.values.name}
          onChange={(event) => submission.update("name", event.target.value)}
          onBlur={() => submission.validate("name")}
          aria-invalid={Boolean(nameError)}
          aria-describedby={nameError ? "dt-enquiry-name-error" : undefined}
        />
        {nameError ? (
          <span id="dt-enquiry-name-error" className="dt-error">
            {nameError}
          </span>
        ) : null}
      </p>
      <p className="dt-field">
        <label htmlFor="dt-enquiry-phone">Tu teléfono</label>
        <input
          id="dt-enquiry-phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          required
          value={submission.values.phone}
          onChange={(event) => submission.update("phone", event.target.value)}
          onBlur={() => submission.validate("phone")}
          aria-invalid={Boolean(phoneError)}
          aria-describedby={phoneError ? "dt-enquiry-phone-error" : undefined}
        />
        {phoneError ? (
          <span id="dt-enquiry-phone-error" className="dt-error">
            {phoneError}
          </span>
        ) : null}
      </p>
      <p className="dt-field">
        <label htmlFor="dt-enquiry-message">Qué estás buscando</label>
        <textarea
          id="dt-enquiry-message"
          name="message"
          rows={4}
          required
          placeholder="Ej.: busco una Hilux 4x4 automática hasta 45 millones"
          value={submission.values.message}
          onChange={(event) => submission.update("message", event.target.value)}
          onBlur={() => submission.validate("message")}
          aria-invalid={Boolean(messageError)}
          aria-describedby={
            messageError ? "dt-enquiry-message-error" : undefined
          }
        />
        {messageError ? (
          <span id="dt-enquiry-message-error" className="dt-error">
            {messageError}
          </span>
        ) : null}
      </p>
      <p className="dt-consent">
        <input
          id="dt-enquiry-consent"
          name="consent"
          type="checkbox"
          required
          checked={submission.values.consent}
          onChange={(event) =>
            submission.update("consent", event.target.checked)
          }
          onBlur={() => submission.validate("consent")}
          aria-invalid={Boolean(consentError)}
          aria-describedby={
            consentError ? "dt-enquiry-consent-error" : undefined
          }
        />
        <label htmlFor="dt-enquiry-consent">
          Acepto que {siteName} me contacte por esta consulta.
        </label>
        {consentError ? (
          <span id="dt-enquiry-consent-error" className="dt-error">
            {consentError}
          </span>
        ) : null}
      </p>
      <div className="dt-honeypot" aria-hidden="true">
        <label htmlFor="dt-enquiry-company">No completar</label>
        <input
          id="dt-enquiry-company"
          name={LEAD_HONEYPOT_FIELD}
          tabIndex={-1}
          autoComplete="off"
          value={submission.values[LEAD_HONEYPOT_FIELD]}
          onChange={(event) =>
            submission.update(LEAD_HONEYPOT_FIELD, event.target.value)
          }
        />
      </div>
      {submission.formError ? (
        <p id="dt-enquiry-form-error" role="alert" className="dt-alert">
          {submission.formError}
        </p>
      ) : null}
      <button
        type="submit"
        className="dt-action"
        disabled={submission.status === "sending"}
      >
        Enviar la consulta
      </button>
    </form>
  );
}
