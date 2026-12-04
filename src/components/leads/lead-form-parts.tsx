"use client";

import type { ReactNode, Ref } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { LEAD_HONEYPOT_FIELD } from "@/lib/leads/honeypot";
import { formatPrice } from "@/lib/utils";

export interface LeadContact {
  dealerName: string;
  phoneDisplay: string;
  telHref: string;
  whatsappHref: string;
}

interface LeadLabelProps {
  htmlFor: string;
  optional?: boolean;
  children: ReactNode;
}

function LeadLabel({ htmlFor, optional = false, children }: LeadLabelProps) {
  return (
    <Label htmlFor={htmlFor}>
      {children}{" "}
      {optional ? (
        <span className="text-muted-foreground font-normal">(opcional)</span>
      ) : (
        <span aria-hidden="true">*</span>
      )}
    </Label>
  );
}

interface LeadTextFieldProps {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  error?: string;
  type?: "text" | "tel" | "email";
  autoComplete?: string;
  inputMode?: "text" | "tel" | "email";
  placeholder?: string;
  optional?: boolean;
}

export function LeadTextField({
  id,
  name,
  label,
  value,
  onChange,
  onBlur,
  error,
  type = "text",
  autoComplete,
  inputMode,
  placeholder,
  optional = false,
}: LeadTextFieldProps) {
  const errorId = `${id}-error`;

  return (
    <div className="grid gap-1.5">
      <LeadLabel htmlFor={id} optional={optional}>
        {label}
      </LeadLabel>
      <Input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        inputMode={inputMode}
        placeholder={placeholder}
        required={!optional}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className="h-11"
      />
      {error ? (
        <p id={errorId} className="text-destructive text-xs">
          {error}
        </p>
      ) : null}
    </div>
  );
}

interface LeadTextareaFieldProps {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  error?: string;
  placeholder?: string;
  rows?: number;
  inputRef?: Ref<HTMLTextAreaElement>;
}

export function LeadTextareaField({
  id,
  name,
  label,
  value,
  onChange,
  onBlur,
  error,
  placeholder,
  rows = 4,
  inputRef,
}: LeadTextareaFieldProps) {
  const errorId = `${id}-error`;

  return (
    <div className="grid gap-1.5">
      <LeadLabel htmlFor={id}>{label}</LeadLabel>
      <Textarea
        ref={inputRef}
        id={id}
        name={name}
        rows={rows}
        placeholder={placeholder}
        required
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className="min-h-24"
      />
      {error ? (
        <p id={errorId} className="text-destructive text-xs">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export interface LeadUnitOption {
  id: string;
  slug: string;
  title: string;
  year: number;
  price: number;
  currency: string;
}

export interface LeadIntentOption {
  value: string;
  label: string;
  hint?: string;
}

interface LeadIntentFieldProps {
  name: string;
  legend: string;
  value: string;
  options: LeadIntentOption[];
  onChange: (value: string) => void;
}

export function LeadIntentField({
  name,
  legend,
  value,
  options,
  onChange,
}: LeadIntentFieldProps) {
  return (
    <fieldset className="grid gap-1.5">
      <legend className="text-sm leading-none font-medium">{legend}</legend>
      <div className="grid gap-1 sm:grid-cols-3 sm:gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className="border-input has-checked:border-ink has-checked:bg-paper-2 has-focus-visible:outline-ember flex min-h-11 cursor-pointer items-start gap-2.5 rounded-none border bg-transparent px-3 py-2.5 text-sm leading-[1.5] has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={(event) => onChange(event.target.value)}
              className="accent-primary mt-0.5 size-4 shrink-0"
            />
            <span>
              {option.label}
              {option.hint ? (
                <span className="text-muted-foreground block text-xs">
                  {option.hint}
                </span>
              ) : null}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

interface LeadSelectFieldProps {
  id: string;
  name: string;
  label: string;
  placeholder: string;
  value: string;
  options: LeadUnitOption[];
  lastOption?: { value: string; label: string };
  onChange: (value: string) => void;
  onBlur: () => void;
  error?: string;
  optional?: boolean;
}

export function LeadSelectField({
  id,
  name,
  label,
  placeholder,
  value,
  options,
  lastOption,
  onChange,
  onBlur,
  error,
  optional = false,
}: LeadSelectFieldProps) {
  const errorId = `${id}-error`;

  return (
    <div className="grid gap-1.5">
      <LeadLabel htmlFor={id} optional={optional}>
        {label}
      </LeadLabel>
      <select
        id={id}
        name={name}
        required={!optional}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className="border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive h-11 w-full max-w-full min-w-0 rounded-lg border bg-transparent px-3 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-2 md:text-sm"
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.id} value={option.slug}>
            {[
              option.title,
              option.title.includes(String(option.year)) ? null : option.year,
              formatPrice(option.price, option.currency),
            ]
              .filter(Boolean)
              .join(" · ")}
          </option>
        ))}
        {lastOption ? (
          <option value={lastOption.value}>{lastOption.label}</option>
        ) : null}
      </select>
      {error ? (
        <p id={errorId} className="text-destructive text-xs">
          {error}
        </p>
      ) : null}
    </div>
  );
}

interface LeadConsentFieldProps {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  onBlur: () => void;
  error?: string;
}

export function LeadConsentField({
  id,
  label,
  checked,
  onChange,
  onBlur,
  error,
}: LeadConsentFieldProps) {
  const errorId = `${id}-error`;

  return (
    <div className="grid gap-1.5">
      <label
        htmlFor={id}
        className="flex min-h-11 items-start gap-2.5 py-1 text-sm leading-[1.5]"
      >
        <input
          id={id}
          name="consent"
          type="checkbox"
          required
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          onBlur={onBlur}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className="accent-primary mt-0.5 size-4 shrink-0"
        />
        <span>{label}</span>
      </label>
      {error ? (
        <p id={errorId} className="text-destructive text-xs">
          {error}
        </p>
      ) : null}
    </div>
  );
}

interface LeadHoneypotProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
}

export function LeadHoneypot({ id, value, onChange }: LeadHoneypotProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden"
    >
      <label htmlFor={id}>No completar</label>
      <input
        id={id}
        name={LEAD_HONEYPOT_FIELD}
        tabIndex={-1}
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

interface LeadFormAlertProps {
  id: string;
  message?: string | null;
}

export function LeadFormAlert({ id, message }: LeadFormAlertProps) {
  if (!message) return null;

  return (
    <p id={id} role="alert" className="text-destructive text-sm">
      {message}
    </p>
  );
}

interface LeadSubmitButtonProps {
  pending: boolean;
  idleLabel: string;
  pendingLabel?: string;
}

export function LeadSubmitButton({
  pending,
  idleLabel,
  pendingLabel = "Enviando…",
}: LeadSubmitButtonProps) {
  return (
    <Button type="submit" size="lg" disabled={pending} className="w-full">
      {pending ? pendingLabel : idleLabel}
    </Button>
  );
}

interface LeadSuccessProps {
  containerRef: Ref<HTMLDivElement>;
  title: string;
  body: ReactNode;
  contact: LeadContact;
}

export function LeadSuccess({
  containerRef,
  title,
  body,
  contact,
}: LeadSuccessProps) {
  return (
    <div
      ref={containerRef}
      tabIndex={-1}
      role="status"
      className="border-ink bg-plate shadow-card border-2 p-6 outline-none sm:p-8"
    >
      <p className="text-lg font-semibold tracking-tight">{title}</p>
      <p className="text-muted-foreground mt-2 text-sm leading-[1.65] text-pretty">
        {body}
      </p>
      <div className="mt-5 flex flex-col gap-3 sm:items-start">
        <a
          href={contact.telHref}
          className="text-foreground inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-4"
        >
          {contact.phoneDisplay}
        </a>
        <a
          href={contact.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({
            variant: "outline",
            size: "lg",
            className: "w-full sm:w-fit",
          })}
        >
          Escribinos por WhatsApp
        </a>
      </div>
    </div>
  );
}
