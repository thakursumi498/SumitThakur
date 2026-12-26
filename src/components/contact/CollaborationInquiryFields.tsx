"use client";

import { Controller, type Control, type FieldErrors, type UseFormRegister } from "react-hook-form";
import { Check } from "@/components/ui/Icons";
import { contactConfig } from "@/config/contact";
import type {
  CollaborationTypeId,
  ContactChoiceOption,
  ContactFormValuesState,
} from "@/types/contact";
import { ContactField } from "./ContactField";

export interface CollaborationInquiryFieldsProps {
  register: UseFormRegister<ContactFormValuesState>;
  control: Control<ContactFormValuesState>;
  errors: FieldErrors<ContactFormValuesState>;
  collaborationTypes: readonly ContactChoiceOption<CollaborationTypeId>[];
  disabled?: boolean;
}

/**
 * Conditional fields for Collaboration inquiries (`03`–`05`) (Phase 7.2 Section 06).
 */
export function CollaborationInquiryFields({
  register,
  control,
  errors,
  collaborationTypes,
  disabled = false,
}: CollaborationInquiryFieldsProps) {
  const fields = contactConfig.form.fields;

  return (
    <div data-inquiry-branch="collaboration">
      {/* 03 — Organization (optional) */}
      <ContactField
        number="03"
        label={fields.organization.label}
        htmlFor="contact-organization"
        error={errors.organization?.message}
        errorId="contact-organization-error"
      >
        <input
          id="contact-organization"
          type="text"
          autoComplete={fields.organization.autoComplete}
          disabled={disabled}
          placeholder={fields.organization.placeholder}
          aria-invalid={errors.organization ? "true" : undefined}
          aria-describedby={errors.organization ? "contact-organization-error" : undefined}
          className="ct-input"
          {...register("organization")}
        />
      </ContactField>

      {/* 04 — Collaboration type */}
      <ContactField
        number="04"
        label={fields.collaborationType.label}
        labelId="contact-collab-type-label"
        helperText={fields.collaborationType.helperText}
        helperId="contact-collab-type-helper"
        error={errors.collaborationType?.message}
        errorId="contact-collab-type-error"
      >
        <Controller
          control={control}
          name="collaborationType"
          render={({ field }) => (
            <div
              role="group"
              aria-labelledby="contact-collab-type-label"
              aria-describedby="contact-collab-type-helper"
              data-contact-collaboration-type=""
              className="ct-choice-group"
            >
              {collaborationTypes.map((option) => {
                const isSelected = field.value === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isSelected}
                    data-collaboration-option={option.id}
                    disabled={disabled}
                    onClick={() => field.onChange(isSelected ? "" : option.id)}
                    className="ct-choice-pill"
                  >
                    {isSelected ? (
                      <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                    ) : null}
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        />
      </ContactField>

      {/* 05 — Relevant website or portfolio (optional) */}
      <ContactField
        number="05"
        label={fields.portfolioUrl.label}
        htmlFor="contact-portfolio-url"
        helperText={fields.portfolioUrl.helperText}
        helperId="contact-portfolio-url-helper"
        error={errors.portfolioUrl?.message}
        errorId="contact-portfolio-url-error"
      >
        <input
          id="contact-portfolio-url"
          type="url"
          inputMode="url"
          autoComplete="url"
          disabled={disabled}
          placeholder={fields.portfolioUrl.placeholder}
          aria-invalid={errors.portfolioUrl ? "true" : undefined}
          aria-describedby={
            errors.portfolioUrl
              ? "contact-portfolio-url-helper contact-portfolio-url-error"
              : "contact-portfolio-url-helper"
          }
          className="ct-input"
          {...register("portfolioUrl")}
        />
      </ContactField>
    </div>
  );
}
