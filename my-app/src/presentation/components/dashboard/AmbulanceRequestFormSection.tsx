"use client";

import { FormEvent, useState } from "react";
import {
  CreateEmergencyRequestInput,
  EMERGENCY_PRIORITIES,
  EMERGENCY_TYPES,
  EmergencyFormFieldErrors,
  validateCreateEmergencyRequest,
} from "@/domain/value-objects/EmergencyRequestValidation";
import { AmbulanceIcon } from "@/presentation/components/dashboard/DashboardIcons";
import { DashboardSection } from "@/presentation/components/dashboard/DashboardSection";
import styles from "@/presentation/styles/dashboard.module.css";

interface AmbulanceRequestFormSectionProps {
  onSubmitRequest: (input: CreateEmergencyRequestInput) => Promise<{
    success: boolean;
    message: string;
    fieldErrors?: Record<string, string>;
  }>;
  onCancel?: () => void;
}

const INITIAL_FORM_STATE: CreateEmergencyRequestInput = {
  patientName: "",
  patientIdentifier: "",
  contactNumber: "",
  emergencyType: "Accident",
  priority: "High",
  emergencyDetails: "",
  pickupLocation: "",
  hospitalDestination: "MediEdge Hospital ER",
  additionalInstructions: "",
};

/**
 * Functional Receptionist form for registering a new emergency ambulance request.
 */
export function AmbulanceRequestFormSection({
  onSubmitRequest,
  onCancel,
}: AmbulanceRequestFormSectionProps) {
  const [form, setForm] = useState<CreateEmergencyRequestInput>(INITIAL_FORM_STATE);
  const [fieldErrors, setFieldErrors] = useState<EmergencyFormFieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitFeedback, setSubmitFeedback] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const generatedTimestamp = new Date().toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const handleReset = () => {
    setForm(INITIAL_FORM_STATE);
    setFieldErrors({});
    setSubmitFeedback(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setSubmitFeedback(null);
    const validation = validateCreateEmergencyRequest(form);
    if (!validation.isValid) {
      setFieldErrors(validation.fieldErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const result = await onSubmitRequest(form);
      if (!result.success) {
        if (result.fieldErrors) {
          setFieldErrors(result.fieldErrors as EmergencyFormFieldErrors);
        }
        setSubmitFeedback({
          tone: "error",
          message: result.message,
        });
        return;
      }

      setForm(INITIAL_FORM_STATE);
      setSubmitFeedback({
        tone: "success",
        message: result.message,
      });
    } catch {
      setSubmitFeedback({
        tone: "error",
        message: "Unable to submit ambulance request. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardSection
      title="Ambulance Request Registration"
      headerRight={
        <span className={`${styles.badge} ${styles.badgeWarning}`}>
          Initial Status: Pending
        </span>
      }
    >
      <form onSubmit={handleSubmit} className={styles.emergencyForm} noValidate>
        <div className={styles.formGrid3}>
          <div className={styles.formField}>
            <label className={styles.formLabel} htmlFor="amb-patient-name">
              Patient Name *
            </label>
            <input
              id="amb-patient-name"
              type="text"
              value={form.patientName}
              onChange={(e) => {
                setForm((p) => ({ ...p, patientName: e.target.value }));
                setFieldErrors((p) => ({ ...p, patientName: undefined }));
              }}
              placeholder="Enter patient full name"
              className={styles.formInput}
            />
            {fieldErrors.patientName && (
              <span className={styles.formErrorText} role="alert">
                {fieldErrors.patientName}
              </span>
            )}
          </div>

          <div className={styles.formField}>
            <label className={styles.formLabel} htmlFor="amb-patient-id">
              Patient ID (Optional)
            </label>
            <input
              id="amb-patient-id"
              type="text"
              value={form.patientIdentifier ?? ""}
              onChange={(e) =>
                setForm((p) => ({ ...p, patientIdentifier: e.target.value }))
              }
              placeholder="e.g. P72499 (if registered)"
              className={styles.formInput}
            />
          </div>

          <div className={styles.formField}>
            <label className={styles.formLabel} htmlFor="amb-contact">
              Contact Number *
            </label>
            <input
              id="amb-contact"
              type="tel"
              value={form.contactNumber}
              onChange={(e) => {
                setForm((p) => ({ ...p, contactNumber: e.target.value }));
                setFieldErrors((p) => ({ ...p, contactNumber: undefined }));
              }}
              placeholder="e.g. +91 9823011223"
              className={styles.formInput}
            />
            {fieldErrors.contactNumber && (
              <span className={styles.formErrorText} role="alert">
                {fieldErrors.contactNumber}
              </span>
            )}
          </div>
        </div>

        <div className={styles.formGrid3}>
          <div className={styles.formField}>
            <label className={styles.formLabel} htmlFor="amb-type">
              Emergency Type *
            </label>
            <select
              id="amb-type"
              value={form.emergencyType}
              onChange={(e) =>
                setForm((p) => ({ ...p, emergencyType: e.target.value }))
              }
              className={styles.formInput}
            >
              {EMERGENCY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.formField}>
            <label className={styles.formLabel} htmlFor="amb-priority">
              Priority *
            </label>
            <select
              id="amb-priority"
              value={form.priority}
              onChange={(e) =>
                setForm((p) => ({ ...p, priority: e.target.value }))
              }
              className={styles.formInput}
            >
              {EMERGENCY_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.formField}>
            <label className={styles.formLabel} htmlFor="amb-request-time">
              Request Date &amp; Time
            </label>
            <input
              id="amb-request-time"
              type="text"
              value={generatedTimestamp}
              readOnly
              className={styles.formInput}
              style={{ background: "#eff5fc", color: "#365075" }}
            />
          </div>
        </div>

        <div className={styles.formGrid2}>
          <div className={styles.formField}>
            <label className={styles.formLabel} htmlFor="amb-pickup">
              Pickup Location *
            </label>
            <input
              id="amb-pickup"
              type="text"
              value={form.pickupLocation}
              onChange={(e) => {
                setForm((p) => ({ ...p, pickupLocation: e.target.value }));
                setFieldErrors((p) => ({ ...p, pickupLocation: undefined }));
              }}
              placeholder="Enter pickup address / landmark"
              className={styles.formInput}
            />
            {fieldErrors.pickupLocation && (
              <span className={styles.formErrorText} role="alert">
                {fieldErrors.pickupLocation}
              </span>
            )}
          </div>

          <div className={styles.formField}>
            <label className={styles.formLabel} htmlFor="amb-destination">
              Hospital Destination *
            </label>
            <input
              id="amb-destination"
              type="text"
              value={form.hospitalDestination}
              onChange={(e) => {
                setForm((p) => ({ ...p, hospitalDestination: e.target.value }));
                setFieldErrors((p) => ({ ...p, hospitalDestination: undefined }));
              }}
              placeholder="Enter destination hospital/unit"
              className={styles.formInput}
            />
            {fieldErrors.hospitalDestination && (
              <span className={styles.formErrorText} role="alert">
                {fieldErrors.hospitalDestination}
              </span>
            )}
          </div>
        </div>

        <div className={styles.formGrid2}>
          <div className={styles.formField}>
            <label className={styles.formLabel} htmlFor="amb-details">
              Additional Emergency Details
            </label>
            <input
              id="amb-details"
              type="text"
              value={form.emergencyDetails ?? ""}
              onChange={(e) =>
                setForm((p) => ({ ...p, emergencyDetails: e.target.value }))
              }
              placeholder="Symptoms, trauma notes, or clinical context"
              className={styles.formInput}
            />
          </div>

          <div className={styles.formField}>
            <label className={styles.formLabel} htmlFor="amb-instructions">
              Additional Instructions
            </label>
            <input
              id="amb-instructions"
              type="text"
              value={form.additionalInstructions ?? ""}
              onChange={(e) =>
                setForm((p) => ({ ...p, additionalInstructions: e.target.value }))
              }
              placeholder="Gate number, oxygen/stretcher requirement"
              className={styles.formInput}
            />
          </div>
        </div>

        {submitFeedback && (
          <div
            className={`${styles.feedbackBanner} ${
              submitFeedback.tone === "success"
                ? styles.feedbackSuccess
                : styles.feedbackError
            }`}
            role="status"
          >
            {submitFeedback.message}
          </div>
        )}

        <div className={styles.formActions}>
          <button
            type="submit"
            className={styles.primaryActionBtn}
            disabled={isSubmitting}
          >
            <AmbulanceIcon width={16} height={16} />
            <span>{isSubmitting ? "Submitting..." : "Submit Ambulance Request"}</span>
          </button>

          <button
            type="button"
            className={styles.secondaryActionBtn}
            onClick={() => {
              handleReset();
              onCancel?.();
            }}
            disabled={isSubmitting}
          >
            Reset / Cancel
          </button>
        </div>
      </form>
    </DashboardSection>
  );
}
