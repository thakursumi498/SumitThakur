"use client";

import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { contactConfig } from "@/config/contact";
import type { ContactFormValuesState } from "@/types/contact";
import { ContactField } from "./ContactField";

export interface GeneralInquiryFieldsProps {
  register: UseFormRegister<ContactFormValuesState>;
  errors: FieldErrors<ContactFormValuesState>;
  disabled?: boolean;
}

/**
 * Concise conditional field for General Inquiries (`03 Subject`) (Phase 7.2 Section 07).
 * Keeps the general inquiry workflow to 4 effortless rows total.
 */
export function GeneralInquiryFields({
  register,
  errors,
  disabled = false,
}: GeneralInquiryFieldsProps) {
  const fields = contactConfig.form.fields;

  return (
    <div data-inquiry-branch="general">
      <ContactField
        number="03"
        label={fields.subject.label}
        htmlFor="contact-subject"
        error={errors.subject?.message}
        errorId="contact-subject-error"
      >
        <input
          id="contact-subject"
          type="text"
          disabled={disabled}
          placeholder={fields.subject.placeholder}
          aria-invalid={errors.subject ? "true" : undefined}
          aria-describedby={errors.subject ? "contact-subject-error" : undefined}
          className="ct-input"
          {...register("subject")}
        />
      </ContactField>
    </div>
  );
}
