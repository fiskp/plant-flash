import { validateLocation, validateSkillLevel } from '../lib/validation.js';

export const STEPS = ['location', 'skill', 'review'];

/** Validation for a single onboarding step; returns { field: message } for anything wrong. */
export function validateStep(step, answers) {
  const errors = {};
  if (step === 'location' || step === 'review') {
    const msg = validateLocation(answers.locationLabel);
    if (msg) errors.locationLabel = msg;
  }
  if (step === 'skill' || step === 'review') {
    const msg = validateSkillLevel(answers.skillLevel);
    if (msg) errors.skillLevel = msg;
  }
  return errors;
}

/** Round coordinates to ~1 km so we store a useful region, not someone's exact home. */
export function roundCoord(value) {
  return typeof value === 'number' && Number.isFinite(value) ? Math.round(value * 100) / 100 : null;
}

/** Converts onboarding answers into the row we write to public.profiles. */
export function toProfileRow(userId, answers, now = new Date()) {
  return {
    id: userId,
    location_label: answers.locationLabel.trim(),
    latitude: roundCoord(answers.latitude),
    longitude: roundCoord(answers.longitude),
    skill_level: answers.skillLevel,
    onboarding_completed_at: now.toISOString(),
  };
}

/** Pre-fills the wizard from an existing profile, so re-running onboarding edits the saved values. */
export function answersFromProfile(profile) {
  return {
    locationLabel: profile?.location_label ?? '',
    latitude: profile?.latitude ?? null,
    longitude: profile?.longitude ?? null,
    skillLevel: profile?.skill_level ?? '',
  };
}
