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

export function MarketEnquiry() {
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
        className="mk-success"
      >
        <p className="mk-success-title">Recibimos tu consulta.</p>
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
      className="mk-enquiry-form"
    >
      <p className="mk-field">
        <label htmlFor="mk-enquiry-name">Tu nombre</label>
        <input
          id="mk-enquiry-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          value={submission.values.name}
          onChange={(event) => submission.update("name", event.target.value)}
          onBlur={() => submission.validate("name")}
          aria-invalid={Boolean(nameError)}
          aria-describedby={nameError ? "mk-enquiry-name-error" : undefined}
        />
        {nameError ? (
          <span id="mk-enquiry-name-error" className="mk-error">
            {nameError}
          </span>
        ) : null}
      </p>
      <p className="mk-field">
        <label htmlFor="mk-enquiry-phone">Tu teléfono</label>
        <input
          id="mk-enquiry-phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          required
          value={submission.values.phone}
          onChange={(event) => submission.update("phone", event.target.value)}
          onBlur={() => submission.validate("phone")}
          aria-invalid={Boolean(phoneError)}
          aria-describedby={phoneError ? "mk-enquiry-phone-error" : undefined}
        />
        {phoneError ? (
          <span id="mk-enquiry-phone-error" className="mk-error">
            {phoneError}
          </span>
        ) : null}
      </p>
      <p className="mk-field">
        <label htmlFor="mk-enquiry-message">Qué estás buscando</label>
        <textarea
          id="mk-enquiry-message"
          name="message"
          rows={4}
          required
          placeholder="Ej.: busco una Hilux 4x4 automática hasta 45 millones"
          value={submission.values.message}
          onChange={(event) => submission.update("message", event.target.value)}
          onBlur={() => submission.validate("message")}
          aria-invalid={Boolean(messageError)}
          aria-describedby={
            messageError ? "mk-enquiry-message-error" : undefined
          }
        />
        {messageError ? (
          <span id="mk-enquiry-message-error" className="mk-error">
            {messageError}
          </span>
        ) : null}
      </p>
      <p className="mk-consent">
        <input
          id="mk-enquiry-consent"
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
            consentError ? "mk-enquiry-consent-error" : undefined
          }
        />
        <label htmlFor="mk-enquiry-consent">
          Acepto que Car Hub me contacte por esta consulta.
        </label>
        {consentError ? (
          <span id="mk-enquiry-consent-error" className="mk-error">
            {consentError}
          </span>
        ) : null}
      </p>
      <div className="mk-honeypot" aria-hidden="true">
        <label htmlFor="mk-enquiry-company">No completar</label>
        <input
          id="mk-enquiry-company"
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
        <p id="mk-enquiry-form-error" role="alert" className="mk-alert">
          {submission.formError}
        </p>
      ) : null}
      <button
        type="submit"
        className="mk-action"
        disabled={submission.status === "sending"}
      >
        Enviar la consulta
      </button>
    </form>
  );
}
