"use client";

import { useMemo, useRef, useState } from "react";
import { useForm, useWatch, type FieldErrors, type Resolver } from "react-hook-form";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { TransitionLink } from "@/components/transitions";
import { contactConfig } from "@/config/contact";
import { trackPortfolioEvent } from "@/lib/analytics/client";
import { ensureGsapRegistered, gsap, MOTION_TOKENS, useGSAP } from "@/lib/animations";
import { formatDiscriminatedInquirySummary } from "@/lib/contact/contactConfig";
import {
  buildInquiryPayloadFromForm,
  createContactInquirySchema,
  type ContactInquiryPayload,
} from "@/lib/contact/schema";
import { generateClientSubmissionId, submitContactInquiry } from "@/lib/contact/submit";
import { showToast } from "@/lib/interactions/toast-store";
import type {
  CollaborationTypeId,
  ContactBudgetOption,
  ContactChoiceOption,
  ContactFieldErrorKey,
  ContactFormValuesState,
  ContactInitialSelection,
  ContactInquiryKind,
  ContactServiceOption,
  ContactSubmissionErrorCode,
  ContactSubmissionStatus,
  EmploymentTypeId,
  ProjectTimelineId,
  WorkArrangementId,
} from "@/types/contact";
import { CollaborationInquiryFields } from "./CollaborationInquiryFields";
import { ContactError } from "./ContactError";
import { ContactField } from "./ContactField";
import { ContactSubmitButton } from "./ContactSubmitButton";
import { ContactSuccess } from "./ContactSuccess";
import { GeneralInquiryFields } from "./GeneralInquiryFields";
import { InquiryTypeSelector } from "./InquiryTypeSelector";
import { JobInquiryFields } from "./JobInquiryFields";
import { MessageCharacterCounter } from "./MessageCharacterCounter";
import { ProjectInquiryFields } from "./ProjectInquiryFields";

export interface ContactFormProps {
  serviceOptions: readonly ContactServiceOption[];
  budgetOptions: readonly ContactBudgetOption[];
  timelineOptions: readonly ContactChoiceOption<ProjectTimelineId>[];
  employmentTypes: readonly ContactChoiceOption<EmploymentTypeId>[];
  workArrangements: readonly ContactChoiceOption<WorkArrangementId>[];
  collaborationTypes: readonly ContactChoiceOption<CollaborationTypeId>[];
  initialSelection: ContactInitialSelection;
  verifiedEmail: string | null;
  deliveryConfigured: boolean;
}

/**
 * Builds a React Hook Form resolver backed by our shared discriminated-union Zod schema.
 * Strictly validates ONLY the active inquiry type's fields so inactive branch fields
 * never block submission while typed values remain preserved in memory.
 */
function createContactFormResolver(
  allowedServiceIds: readonly string[]
): Resolver<ContactFormValuesState> {
  const schema = createContactInquirySchema(allowedServiceIds);

  return async (values) => {
    const candidate = buildInquiryPayloadFromForm(values);
    const result = schema.safeParse(candidate);

    if (result.success) {
      return { values, errors: {} };
    }

    const fieldErrors: FieldErrors<ContactFormValuesState> = {};
    for (const issue of result.error.issues) {
      const pathKey = issue.path[0];
      if (typeof pathKey === "string" && !(pathKey in fieldErrors)) {
        fieldErrors[pathKey as keyof ContactFormValuesState] = {
          type: issue.code,
          message: issue.message,
        };
      }
    }

    return { values: {}, errors: fieldErrors };
  };
}

const CONTACT_DOM_FIELD_ORDER: readonly (keyof ContactFormValuesState)[] = [
  "name",
  "email",
  "organization",
  "company",
  "roleTitle",
  "websiteUrl",
  "jobUrl",
  "portfolioUrl",
  "subject",
  "message",
];

function resolveFirstInvalidFieldInDomOrder(
  errorKeys: Iterable<string>
): keyof ContactFormValuesState | null {
  const keySet = new Set(errorKeys);
  for (const field of CONTACT_DOM_FIELD_ORDER) {
    if (keySet.has(field)) return field;
  }
  return null;
}

function getMessageRowNumber(
  inquiryType: ContactInquiryKind,
  hasBudget: boolean,
  hasTimeline: boolean
): string {
  switch (inquiryType) {
    case "project": {
      const count = 4 + (hasBudget ? 1 : 0) + (hasTimeline ? 1 : 0) + 2;
      return String(count).padStart(2, "0");
    }
    case "job":
      return "08";
    case "collaboration":
      return "06";
    case "general":
      return "04";
  }
}

/**
 * Dynamic, context-aware professional inquiry system powered by React Hook Form +
 * discriminated Zod validation (Phase 7.2).
 *
 * - Supports 4 tailored inquiry types (`project`, `job`, `collaboration`, `general`).
 * - Keeps shared inputs (`name`, `email`, `message`) mounted across type switches so
 *   focused inputs never remount and typed data stays safely in memory (zero unopted storage).
 * - Strips irrelevant fields cleanly from outgoing payloads.
 * - Implements an honest submission state machine (`idle | validating | submitting | success | error`)
 *   with duplicate-submission lock and transparent unconfigured-backend handling.
 */
export function ContactForm({
  serviceOptions,
  budgetOptions,
  timelineOptions,
  employmentTypes,
  workArrangements,
  collaborationTypes,
  initialSelection,
  verifiedEmail,
  deliveryConfigured,
}: ContactFormProps) {
  const allowedServiceIds = useMemo(() => serviceOptions.map((opt) => opt.id), [serviceOptions]);

  const resolver = useMemo(() => createContactFormResolver(allowedServiceIds), [allowedServiceIds]);

  const defaultValues = useMemo<ContactFormValuesState>(
    () => ({
      inquiryType: initialSelection.inquiryType,
      name: "",
      email: "",
      organization: "",
      message: "",
      services: [...initialSelection.selectedServiceIds],
      budget: "",
      timeline: "",
      websiteUrl: "",
      company: "",
      roleTitle: "",
      employmentType: "",
      workArrangement: "",
      jobUrl: "",
      collaborationType: "",
      portfolioUrl: "",
      subject: "",
    }),
    [initialSelection]
  );

  const {
    register,
    control,
    handleSubmit,
    setValue,
    getValues,
    clearErrors,
    setError,
    setFocus,
    reset,
    formState: { errors },
  } = useForm<ContactFormValuesState>({
    defaultValues,
    resolver,
    mode: "onTouched",
    reValidateMode: "onChange",
    shouldUnregister: false,
    shouldFocusError: false,
  });

  const activeInquiryType =
    useWatch({ control, name: "inquiryType" }) ?? initialSelection.inquiryType;

  const [contextBanner, setContextBanner] = useState<string | null>(initialSelection.contextLabel);
  const [status, setStatus] = useState<ContactSubmissionStatus>("idle");
  const [errorState, setErrorState] = useState<{
    code: ContactSubmissionErrorCode;
    message: string;
  } | null>(null);
  const [successInfo, setSuccessInfo] = useState<{
    inquiryId: string | null;
    message: string | null;
  } | null>(null);
  const [lastValidatedPayload, setLastValidatedPayload] = useState<ContactInquiryPayload | null>(
    null
  );
  const [honeypotValue, setHoneypotValue] = useState("");

  const inFlightRef = useRef(false);
  const hasSwitchedTypeRef = useRef(false);
  const branchRef = useRef<HTMLDivElement | null>(null);
  /** Stable idempotency key bound to the active payload JSON so retries reuse the same key */
  const submissionKeyRef = useRef<{ id: string; fingerprint: string } | null>(null);

  const { isReducedMotion, motionProfile } = useAnimationContext();
  const shouldAnimateBranch = !isReducedMotion && motionProfile !== "reduced";

  // Subtle restrained transition strictly on conditional branch switches (never moves focused shared inputs)
  useGSAP(
    () => {
      const panel = branchRef.current;
      if (!panel || !shouldAnimateBranch || !hasSwitchedTypeRef.current) {
        return;
      }

      ensureGsapRegistered();
      gsap.fromTo(
        panel,
        { opacity: 0, y: contactConfig.motion.branchOffsetY },
        {
          opacity: 1,
          y: 0,
          duration: contactConfig.motion.branchDuration,
          ease: MOTION_TOKENS.easings.standard,
          clearProps: "transform,opacity",
        }
      );
    },
    {
      scope: branchRef,
      dependencies: [activeInquiryType, shouldAnimateBranch],
      revertOnUpdate: true,
    }
  );

  const handleInquiryTypeChange = (nextType: ContactInquiryKind) => {
    if (nextType === activeInquiryType || inFlightRef.current) return;

    const current = getValues();

    // Seamlessly carry organization <-> company forward when target is still blank
    if (nextType === "job" && !current.company.trim() && current.organization.trim()) {
      setValue("company", current.organization, { shouldDirty: false });
    } else if (
      (nextType === "project" || nextType === "collaboration") &&
      !current.organization.trim() &&
      current.company.trim()
    ) {
      setValue("organization", current.company, { shouldDirty: false });
    }

    hasSwitchedTypeRef.current = true;
    setValue("inquiryType", nextType, { shouldDirty: false, shouldValidate: false });
    clearErrors();
    setErrorState(null);
    if (status === "error") {
      setStatus("idle");
    }
  };

  const clearContextBanner = () => {
    setContextBanner(null);
    if (activeInquiryType === "project") {
      setValue("services", [], { shouldDirty: true });
    }
  };

  const executeSubmission = async (formValues: ContactFormValuesState) => {
    if (inFlightRef.current) return;

    setStatus("validating");
    setErrorState(null);

    const schema = createContactInquirySchema(allowedServiceIds);
    const parsed = schema.safeParse(buildInquiryPayloadFromForm(formValues));

    if (!parsed.success) {
      const invalidKeys: string[] = [];
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === "string") {
          invalidKeys.push(key);
          setError(key as keyof ContactFormValuesState, {
            type: issue.code,
            message: issue.message,
          });
        }
      }
      const firstKey = resolveFirstInvalidFieldInDomOrder(invalidKeys);
      setStatus("error");
      setErrorState({
        code: "validation_error",
        message: "Please review the highlighted fields above before submitting.",
      });
      if (firstKey) setFocus(firstKey);
      return;
    }

    const cleanPayload = parsed.data;
    setLastValidatedPayload(cleanPayload);

    // Reuse the same submissionId across retries of identical inquiry details;
    // rotate to a fresh submissionId automatically if the visitor edits their payload.
    const payloadFingerprint = JSON.stringify(cleanPayload);
    if (!submissionKeyRef.current || submissionKeyRef.current.fingerprint !== payloadFingerprint) {
      submissionKeyRef.current = {
        id: generateClientSubmissionId(),
        fingerprint: payloadFingerprint,
      };
    }
    const activeSubmissionId = submissionKeyRef.current.id;

    inFlightRef.current = true;
    setStatus("submitting");

    try {
      const response = await submitContactInquiry(cleanPayload, {
        submissionId: activeSubmissionId,
        companyWebsiteConfirm: honeypotValue,
      });

      if (response.ok && response.code === "accepted") {
        trackPortfolioEvent(
          "contact_submitted",
          { inquiryType: activeInquiryType },
          { dedupeKey: `contact-submitted:${activeSubmissionId}` }
        );
        setStatus("success");
        setSuccessInfo({
          inquiryId: response.id ?? null,
          message: response.message,
        });
        showToast({
          kind: "success",
          title: "Inquiry received",
          description: "Your message was delivered successfully.",
        });
        setErrorState(null);
        setLastValidatedPayload(null);
        setContextBanner(null);
        setHoneypotValue("");
        submissionKeyRef.current = null;
        reset({
          ...defaultValues,
          inquiryType: activeInquiryType,
          services: [],
        });
        return;
      }

      if (response.fieldErrors) {
        let firstServerKey: ContactFieldErrorKey | null = null;
        for (const [key, msg] of Object.entries(response.fieldErrors)) {
          if (!msg) continue;
          if (!firstServerKey) firstServerKey = key as ContactFieldErrorKey;
          setError(key as keyof ContactFormValuesState, {
            type: "server",
            message: msg,
          });
        }
        if (firstServerKey) {
          setFocus(firstServerKey);
        }
      }

      setStatus("error");
      setErrorState({
        code: response.code === "accepted" ? "unexpected_response" : response.code,
        message: response.message,
      });
    } finally {
      inFlightRef.current = false;
    }
  };

  const onInvalidSubmit = (invalidErrors: FieldErrors<ContactFormValuesState>) => {
    setStatus("error");
    setErrorState({
      code: "validation_error",
      message: "Please check the highlighted required fields above.",
    });
    const firstInvalid = resolveFirstInvalidFieldInDomOrder(Object.keys(invalidErrors));
    if (firstInvalid) {
      // Focus the first invalid field strictly in DOM reading order (e.g. Company name 03 before Message 08)
      window.requestAnimationFrame(() => {
        setFocus(firstInvalid);
      });
    }
  };

  const handleCopySummary = async (): Promise<boolean> => {
    const schema = createContactInquirySchema(allowedServiceIds);
    const currentParsed = schema.safeParse(buildInquiryPayloadFromForm(getValues()));
    const payloadToCopy = currentParsed.success ? currentParsed.data : lastValidatedPayload;
    if (!payloadToCopy) return false;

    const text = formatDiscriminatedInquirySummary(payloadToCopy, serviceOptions);
    try {
      if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
        return false;
      }
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  };

  const handleResetAfterSuccess = () => {
    setStatus("idle");
    setSuccessInfo(null);
    setErrorState(null);
    submissionKeyRef.current = null;
    reset({
      ...defaultValues,
      inquiryType: activeInquiryType,
      services: [],
    });
  };

  const isLocked = status === "validating" || status === "submitting";

  if (status === "success") {
    return (
      <ContactSuccess
        inquiryId={successInfo?.inquiryId}
        message={successInfo?.message}
        onSendAnother={handleResetAfterSuccess}
      />
    );
  }

  const fields = contactConfig.form.fields;
  const isJob = activeInquiryType === "job";
  const messageRowNumber = getMessageRowNumber(
    activeInquiryType,
    budgetOptions.length > 0,
    timelineOptions.length > 0
  );

  const messageLabel =
    activeInquiryType === "project"
      ? fields.message.projectLabel
      : activeInquiryType === "job"
        ? fields.message.jobLabel
        : activeInquiryType === "collaboration"
          ? fields.message.collaborationLabel
          : fields.message.generalLabel;

  const messagePlaceholder =
    activeInquiryType === "project"
      ? fields.message.projectPlaceholder
      : activeInquiryType === "job"
        ? fields.message.jobPlaceholder
        : activeInquiryType === "collaboration"
          ? fields.message.collaborationPlaceholder
          : fields.message.generalPlaceholder;

  return (
    <form
      onFocusCapture={() => {
        trackPortfolioEvent(
          "contact_started",
          { inquiryType: activeInquiryType },
          { dedupeKey: "contact-started" }
        );
      }}
      onSubmit={(event) => {
        void handleSubmit(executeSubmission, onInvalidSubmit)(event);
      }}
      noValidate
      aria-label="Professional inquiry form"
      data-contact-form=""
      data-active-inquiry-type={activeInquiryType}
      data-delivery-configured={deliveryConfigured ? "true" : "false"}
      className="ct-form"
    >
      {/* Non-visible anti-spam honeypot excluded from tab order & assistive technologies */}
      <div aria-hidden="true" className="ct-hp-field">
        <label htmlFor="contact-company-website-confirm">Leave this field blank</label>
        <input
          id="contact-company-website-confirm"
          name="companyWebsiteConfirm"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypotValue}
          onChange={(e) => setHoneypotValue(e.target.value)}
        />
      </div>

      {/* Validated Contextual Inquiry Banner (changeable/clearable) */}
      {contextBanner ? (
        <div
          data-ct-context-banner=""
          data-validated-contact-inquiry={
            initialSelection.context?.inquiryType ?? activeInquiryType
          }
          data-validated-contact-service={initialSelection.context?.serviceSlug ?? undefined}
          className="ct-context-banner"
        >
          <p className="ct-context-label">{contextBanner}</p>
          <button type="button" onClick={clearContextBanner} className="ct-context-clear">
            Clear context
          </button>
        </div>
      ) : null}

      {/* Dynamic 4-Option Inquiry Type Selector */}
      <div data-ct-form-row="">
        <InquiryTypeSelector
          value={activeInquiryType}
          onChange={handleInquiryTypeChange}
          disabled={isLocked}
        />
      </div>

      <p className="ct-meta-label mt-8 mb-5">{contactConfig.form.requiredNote}</p>

      {/* 01 — Shared Name (stays mounted across inquiry switches) */}
      <div data-ct-form-row="">
        <ContactField
          number="01"
          label={isJob ? fields.name.jobLabel : fields.name.label}
          htmlFor="contact-name"
          required
          error={errors.name?.message}
          errorId="contact-name-error"
        >
          <input
            id="contact-name"
            type="text"
            autoComplete={fields.name.autoComplete}
            required
            disabled={isLocked}
            placeholder={isJob ? fields.name.jobPlaceholder : fields.name.placeholder}
            aria-invalid={errors.name ? "true" : undefined}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
            className="ct-input"
            {...register("name")}
          />
        </ContactField>
      </div>

      {/* 02 — Shared Email (stays mounted across inquiry switches) */}
      <div data-ct-form-row="">
        <ContactField
          number="02"
          label={isJob ? fields.email.jobLabel : fields.email.label}
          htmlFor="contact-email"
          required
          error={errors.email?.message}
          errorId="contact-email-error"
        >
          <input
            id="contact-email"
            type="email"
            inputMode="email"
            autoComplete={fields.email.autoComplete}
            required
            disabled={isLocked}
            placeholder={isJob ? fields.email.jobPlaceholder : fields.email.placeholder}
            aria-invalid={errors.email ? "true" : undefined}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
            className="ct-input"
            {...register("email")}
          />
        </ContactField>
      </div>

      {/* Conditional Inquiry-Specific Middle Fields */}
      <div ref={branchRef} data-ct-branch-panel="" data-ct-form-row="">
        {activeInquiryType === "project" ? (
          <ProjectInquiryFields
            register={register}
            control={control}
            errors={errors}
            serviceOptions={serviceOptions}
            budgetOptions={budgetOptions}
            timelineOptions={timelineOptions}
            disabled={isLocked}
          />
        ) : activeInquiryType === "job" ? (
          <JobInquiryFields
            register={register}
            control={control}
            errors={errors}
            employmentTypes={employmentTypes}
            workArrangements={workArrangements}
            disabled={isLocked}
          />
        ) : activeInquiryType === "collaboration" ? (
          <CollaborationInquiryFields
            register={register}
            control={control}
            errors={errors}
            collaborationTypes={collaborationTypes}
            disabled={isLocked}
          />
        ) : (
          <GeneralInquiryFields register={register} errors={errors} disabled={isLocked} />
        )}
      </div>

      {/* Final Row — Shared Message (stays mounted across inquiry switches) + Character Counter */}
      <div data-ct-form-row="" data-ct-message-row="">
        <ContactField
          number={messageRowNumber}
          label={messageLabel}
          htmlFor="contact-message"
          required
          error={errors.message?.message}
          errorId="contact-message-error"
        >
          <textarea
            id="contact-message"
            required
            disabled={isLocked}
            rows={fields.message.rows}
            maxLength={contactConfig.limits.messageMax}
            placeholder={messagePlaceholder}
            aria-invalid={errors.message ? "true" : undefined}
            aria-describedby={
              errors.message
                ? "contact-message-counter contact-message-error"
                : "contact-message-counter"
            }
            className="ct-textarea"
            {...register("message")}
          />
          <MessageCharacterCounter control={control} maxLength={contactConfig.limits.messageMax} />
        </ContactField>
      </div>

      {/* Truthful Data-Minimization Privacy Note (Phase 10.1 Section 37) */}
      <p data-ct-privacy-note="" className="ct-privacy-note">
        {contactConfig.form.privacyNote}{" "}
        <TransitionLink
          href="/privacy"
          transitionTitle="Privacy Policy"
          className="underline underline-offset-4 transition-colors hover:text-white"
        >
          Privacy Policy
        </TransitionLink>
        .
      </p>

      {!deliveryConfigured ? (
        <p className="ct-privacy-note">{contactConfig.form.deliveryUnavailableNote}</p>
      ) : null}

      {/* Signature Intersecting Hairline + Electric Blue Circular Magnetic Submit Button */}
      <div className="ct-submit-section">
        <div className="ct-submit-rule-row">
          <div data-ct-divider="" className="ct-submit-rule" aria-hidden="true" />
          <ContactSubmitButton
            status={status}
            errorCode={errorState?.code ?? null}
            disabled={isLocked}
          />
        </div>

        {/* Accessible Actionable Error / Unconfigured Backend Feedback */}
        {status === "error" && errorState ? (
          <ContactError
            code={errorState.code}
            message={errorState.message}
            verifiedEmail={verifiedEmail}
            onRetry={
              errorState.code !== "validation_error" && errorState.code !== "not_configured"
                ? () => handleSubmit(executeSubmission, onInvalidSubmit)()
                : undefined
            }
            onCopySummary={handleCopySummary}
          />
        ) : null}
      </div>
    </form>
  );
}
