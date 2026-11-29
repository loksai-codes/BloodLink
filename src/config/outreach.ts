/**
 * Outreach, matching and scheduling settings (requirements.md §5.3-5.6, agents.md §4-5, §9).
 */

export const URGENCIES = ["CRITICAL", "URGENT", "NORMAL"] as const;
export type Urgency = (typeof URGENCIES)[number];

/** Needed-by thresholds used by code to map time-to-need into urgency. */
export const URGENCY_HOURS = {
  CRITICAL_BELOW: 6,
  URGENT_BELOW: 24,
} as const;

// Waves
export const WAVE_SIZE = 5;
export const MAX_WAVES = 6;
/** Radius per wave (1-based). Waves past the last step keep the largest radius. */
export const RADIUS_STEPS_KM = [5, 10, 20, 40] as const;
export const WAVE_TIMEOUT_MIN: Record<Urgency, number> = {
  CRITICAL: 15,
  URGENT: 30,
  NORMAL: 60,
};

export function radiusForWave(wave: number): number {
  const index = Math.min(Math.max(wave, 1), RADIUS_STEPS_KM.length) - 1;
  return RADIUS_STEPS_KM[index];
}

// Coverage
/** Extra confirmed donor beyond units needed before outreach stops. */
export const BUFFER_DONORS = 1;
/** A LATER reply with a time before neededBy counts as this much toward coverage. */
export const TENTATIVE_WEIGHT = 0.5;

// Donor fatigue
export const DONOR_ASK_COOLDOWN_DAYS = 7;
export const UNWELL_PAUSE_DAYS = 14;

/** Quiet hours in APP_TIMEZONE: no new asks except CRITICAL. */
export const QUIET_HOURS = { startHour: 22, endHour: 7 } as const;

// Scoring (agents.md §4)
export const SCORE_WEIGHTS = {
  distance: 0.35,
  reliability: 0.3,
  responsiveness: 0.15,
  exactBonus: 0.25,
  fatiguePerAskLast30Days: 0.05,
  perNoShow: 0.1,
} as const;
export const CANDIDATE_LIMIT = 50;

// Verification
export const SLIP_TIMEOUT_MIN: Record<Urgency, number> = {
  CRITICAL: 5,
  URGENT: 20,
  NORMAL: 20,
};
export const SLIP_MAX_ASKS = 2;

// Coordination
export const REMINDER_BEFORE_AGREED_MIN = 120;
export const CRITICAL_REMINDER_AFTER_ACCEPT_MIN = 30;
export const DONATION_CHECK_AFTER_AGREED_MIN = 120;

// Closure
export const AUTO_CLOSE_AFTER_NEEDED_BY_HOURS = 12;

// Orchestrator
export const TICK_MAX_JOBS = 25;
export const INBOUND_RATE_LIMIT_PER_MIN = 20;
