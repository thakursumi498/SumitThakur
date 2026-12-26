"use client";

import { Controller, type Control, type FieldErrors, type UseFormRegister } from "react-hook-form";
import { contactConfig } from "@/config/contact";
import type {
  ContactBudgetOption,
  ContactChoiceOption,
  ContactFormValuesState,
  ContactServiceOption,
  ProjectTimelineId,
} from "@/types/contact";
import { BudgetSelector } from "./BudgetSelector";
import { ContactField } from "./ContactField";
import { ServiceSelector } from "./ServiceSelector";
import { TimelineSelector } from "./TimelineSelector";

export interface ProjectInquiryFieldsProps {
  register: UseFormRegister<ContactFormValuesState>;
  control: Control<ContactFormValuesState>;
  errors: FieldErrors<ContactFormValuesState>;
  serviceOptions: readonly ContactServiceOption[];
  budgetOptions: readonly ContactBudgetOption[];
  timelineOptions: readonly ContactChoiceOption<ProjectTimelineId>[];
  disabled?: boolean;
}

/**
 * Conditional fields for New Project inquiries (`03`–`07`) (Phase 7.2 Section 04).
 * Shared `01 Name`, `02 Email`, and `08 Project description` remain mounted outside this
 * panel so switching inquiry types never remounts focused common inputs.
 */
export function ProjectInquiryFields({
  register,
  control,
  errors,
  serviceOptions,
  budgetOptions,
  timelineOptions,
  disabled = false,
}: ProjectInquiryFieldsProps) {
  const fields = contactConfig.form.fields;
  let step = 3;
  const nextNumber = () => String(step++).padStart(2, "0");

  return (
    <div data-inquiry-branch="project">
      {/* 03 — Company or organization */}
      <ContactField
        number={nextNumber()}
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

      {/* 04 — Required services (multi-select from service registry) */}
      <ContactField
        number={nextNumber()}
        label={fields.services.label}
        labelId="contact-services-label"
        helperText={fields.services.helperText}
        helperId="contact-services-helper"
        error={errors.services?.message}
        errorId="contact-services-error"
      >
        <Controller
          control={control}
          name="services"
          render={({ field }) => (
            <ServiceSelector
              options={serviceOptions}
              selectedIds={field.value ?? []}
              onChange={field.onChange}
              labelledBy="contact-services-label"
              describedBy={
                errors.services
                  ? "contact-services-helper contact-services-error"
                  : "contact-services-helper"
              }
              disabled={disabled}
            />
          )}
        />
      </ContactField>

      {/* 05 — Estimated budget (configurable provisional ranges) */}
      {budgetOptions.length > 0 ? (
        <ContactField
          number={nextNumber()}
          label={fields.budget.label}
          labelId="contact-budget-label"
          helperText={fields.budget.helperText}
          helperId="contact-budget-helper"
          error={errors.budget?.message}
          errorId="contact-budget-error"
        >
          <Controller
            control={control}
            name="budget"
            render={({ field }) => (
              <BudgetSelector
                options={budgetOptions}
                value={field.value ?? ""}
                onChange={field.onChange}
                labelledBy="contact-budget-label"
                describedBy={
                  errors.budget
                    ? "contact-budget-helper contact-budget-error"
                    : "contact-budget-helper"
                }
                disabled={disabled}
              />
            )}
          />
        </ContactField>
      ) : null}

      {/* 06 — Preferred timeline */}
      {timelineOptions.length > 0 ? (
        <ContactField
          number={nextNumber()}
          label={fields.timeline.label}
          labelId="contact-timeline-label"
          helperText={fields.timeline.helperText}
          helperId="contact-timeline-helper"
          error={errors.timeline?.message}
          errorId="contact-timeline-error"
        >
          <Controller
            control={control}
            name="timeline"
            render={({ field }) => (
              <TimelineSelector
                options={timelineOptions}
                value={field.value ?? ""}
                onChange={field.onChange}
                labelledBy="contact-timeline-label"
                describedBy={
                  errors.timeline
                    ? "contact-timeline-helper contact-timeline-error"
                    : "contact-timeline-helper"
                }
                disabled={disabled}
              />
            )}
          />
        </ContactField>
      ) : null}

      {/* 07 — Existing website (optional HTTP/HTTPS URL) */}
      <ContactField
        number={nextNumber()}
        label={fields.websiteUrl.label}
        htmlFor="contact-website-url"
        helperText={fields.websiteUrl.helperText}
        helperId="contact-website-url-helper"
        error={errors.websiteUrl?.message}
        errorId="contact-website-url-error"
      >
        <input
          id="contact-website-url"
          type="url"
          inputMode="url"
          autoComplete="url"
          disabled={disabled}
          placeholder={fields.websiteUrl.placeholder}
          aria-invalid={errors.websiteUrl ? "true" : undefined}
          aria-describedby={
            errors.websiteUrl
              ? "contact-website-url-helper contact-website-url-error"
              : "contact-website-url-helper"
          }
          className="ct-input"
          {...register("websiteUrl")}
        />
      </ContactField>
    </div>
  );
}
