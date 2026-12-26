"use client";

import { Controller, type Control, type FieldErrors, type UseFormRegister } from "react-hook-form";
import { Check } from "@/components/ui/Icons";
import { contactConfig } from "@/config/contact";
import type {
  ContactChoiceOption,
  ContactFormValuesState,
  EmploymentTypeId,
  WorkArrangementId,
} from "@/types/contact";
import { ContactField } from "./ContactField";

export interface JobInquiryFieldsProps {
  register: UseFormRegister<ContactFormValuesState>;
  control: Control<ContactFormValuesState>;
  errors: FieldErrors<ContactFormValuesState>;
  employmentTypes: readonly ContactChoiceOption<EmploymentTypeId>[];
  workArrangements: readonly ContactChoiceOption<WorkArrangementId>[];
  disabled?: boolean;
}

/**
 * Conditional fields for Recruiter / Job Opportunity inquiries (`03`–`07`) (Phase 7.2 Section 05).
 * Strictly omits project budget and project service selectors.
 */
export function JobInquiryFields({
  register,
  control,
  errors,
  employmentTypes,
  workArrangements,
  disabled = false,
}: JobInquiryFieldsProps) {
  const fields = contactConfig.form.fields;

  return (
    <div data-inquiry-branch="job">
      {/* 03 — Company name (required) */}
      <ContactField
        number="03"
        label={fields.company.label}
        htmlFor="contact-company"
        required={fields.company.required}
        error={errors.company?.message}
        errorId="contact-company-error"
      >
        <input
          id="contact-company"
          type="text"
          autoComplete={fields.company.autoComplete}
          required
          disabled={disabled}
          placeholder={fields.company.placeholder}
          aria-invalid={errors.company ? "true" : undefined}
          aria-describedby={errors.company ? "contact-company-error" : undefined}
          className="ct-input"
          {...register("company")}
        />
      </ContactField>

      {/* 04 — Position or job title (required) */}
      <ContactField
        number="04"
        label={fields.roleTitle.label}
        htmlFor="contact-role-title"
        required={fields.roleTitle.required}
        error={errors.roleTitle?.message}
        errorId="contact-role-title-error"
      >
        <input
          id="contact-role-title"
          type="text"
          autoComplete="organization-title"
          required
          disabled={disabled}
          placeholder={fields.roleTitle.placeholder}
          aria-invalid={errors.roleTitle ? "true" : undefined}
          aria-describedby={errors.roleTitle ? "contact-role-title-error" : undefined}
          className="ct-input"
          {...register("roleTitle")}
        />
      </ContactField>

      {/* 05 — Employment type */}
      <ContactField
        number="05"
        label={fields.employmentType.label}
        labelId="contact-employment-label"
        helperText={fields.employmentType.helperText}
        helperId="contact-employment-helper"
        error={errors.employmentType?.message}
        errorId="contact-employment-error"
      >
        <Controller
          control={control}
          name="employmentType"
          render={({ field }) => (
            <div
              role="group"
              aria-labelledby="contact-employment-label"
              aria-describedby="contact-employment-helper"
              data-contact-employment=""
              className="ct-choice-group"
            >
              {employmentTypes.map((option) => {
                const isSelected = field.value === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isSelected}
                    data-employment-option={option.id}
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

      {/* 06 — Work arrangement */}
      <ContactField
        number="06"
        label={fields.workArrangement.label}
        labelId="contact-arrangement-label"
        helperText={fields.workArrangement.helperText}
        helperId="contact-arrangement-helper"
        error={errors.workArrangement?.message}
        errorId="contact-arrangement-error"
      >
        <Controller
          control={control}
          name="workArrangement"
          render={({ field }) => (
            <div
              role="group"
              aria-labelledby="contact-arrangement-label"
              aria-describedby="contact-arrangement-helper"
              data-contact-arrangement=""
              className="ct-choice-group"
            >
              {workArrangements.map((option) => {
                const isSelected = field.value === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isSelected}
                    data-arrangement-option={option.id}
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

      {/* 07 — Job description URL (optional) */}
      <ContactField
        number="07"
        label={fields.jobUrl.label}
        htmlFor="contact-job-url"
        helperText={fields.jobUrl.helperText}
        helperId="contact-job-url-helper"
        error={errors.jobUrl?.message}
        errorId="contact-job-url-error"
      >
        <input
          id="contact-job-url"
          type="url"
          inputMode="url"
          disabled={disabled}
          placeholder={fields.jobUrl.placeholder}
          aria-invalid={errors.jobUrl ? "true" : undefined}
          aria-describedby={
            errors.jobUrl
              ? "contact-job-url-helper contact-job-url-error"
              : "contact-job-url-helper"
          }
          className="ct-input"
          {...register("jobUrl")}
        />
      </ContactField>
    </div>
  );
}
