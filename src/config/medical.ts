/**
 * Medical and safety rules. Configuration, not logic: compatibility and eligibility are
 * decided by deterministic code and Cypher that read these values, never by the LLM.
 *
 * IMPORTANT: verify every value against the current NBTC (National Blood Transfusion
 * Council, India) donor selection guidelines before any real use. The blood bank always
 * does the final screening.
 */

export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;
export type BloodGroup = (typeof BLOOD_GROUPS)[number];

export const SEXES = ["M", "F"] as const;
export type Sex = (typeof SEXES)[number];

/** Only red cell requests are handled in the MVP. Others are an extension point. */
export const SUPPORTED_COMPONENTS = ["PRBC", "WHOLE_BLOOD"] as const;
export const UNSUPPORTED_COMPONENTS = ["PLATELETS", "PLASMA"] as const;
export type Component = (typeof SUPPORTED_COMPONENTS)[number] | (typeof UNSUPPORTED_COMPONENTS)[number];
export const DEFAULT_COMPONENT: Component = "PRBC";

export const MIN_AGE = 18;
export const MAX_AGE = 65;
export const MIN_WEIGHT_KG = 45;

/** Minimum days between whole blood donations, by sex. */
export const INTERVAL_DAYS: Record<Sex, number> = {
  M: 90,
  F: 120,
};

/** Red cell compatibility: donor group -> recipient groups it can donate to (includes itself). */
export const CAN_DONATE_TO: Record<BloodGroup, readonly BloodGroup[]> = {
  "O-": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
  "O+": ["O+", "A+", "B+", "AB+"],
  "A-": ["A-", "A+", "AB-", "AB+"],
  "A+": ["A+", "AB+"],
  "B-": ["B-", "B+", "AB-", "AB+"],
  "B+": ["B+", "AB+"],
  "AB-": ["AB-", "AB+"],
  "AB+": ["AB+"],
};

/** Donor groups that can give red cells to a recipient group. */
export function compatibleDonorGroups(recipient: BloodGroup): BloodGroup[] {
  return BLOOD_GROUPS.filter((donor) => CAN_DONATE_TO[donor].includes(recipient));
}

/** Shown in the UI and appended to every donor message. */
export const SCREENING_NOTICE = "The blood bank will check your eligibility before donation.";

/** Fixed reply to any medical question. The LLM never gives medical advice. */
export const MEDICAL_QUESTION_REPLY =
  "I can't give medical advice. Please ask the hospital blood bank or a doctor. They will check everything before donation.";
