// Pure helpers for the profile and preferences screen (UC7).
import { roundCoord } from '../onboarding/onboardingData.js';
import { validateDisplayName, validateLocation, validateSkillLevel } from '../lib/validation.js';

export const UNITS = [
  { value: 'imperial', label: 'Imperial', hint: '°F, inches, gallons' },
  { value: 'metric', label: 'Metric', hint: '°C, centimetres, litres' },
];

export const GARDEN_TYPES = [
  { value: 'indoor', label: 'Indoor / houseplants' },
  { value: 'balcony', label: 'Balcony or patio' },
  { value: 'backyard', label: 'Backyard beds' },
  { value: 'community_plot', label: 'Community plot' },
  { value: 'greenhouse', label: 'Greenhouse' },
];

export function formatHour(hour) {
  const h = Number(hour);
  const suffix = h < 12 ? 'AM' : 'PM';
  return `${h % 12 === 0 ? 12 : h % 12}:00 ${suffix}`;
}

export function profileToForm(profile) {
  return {
    displayName: profile?.display_name ?? '',
    locationLabel: profile?.location_label ?? '',
    latitude: profile?.latitude ?? null,
    longitude: profile?.longitude ?? null,
    skillLevel: profile?.skill_level ?? '',
    units: profile?.units ?? 'imperial',
    careReminders: profile?.care_reminders ?? true,
    reminderHour: profile?.reminder_hour ?? 8,
    gardenTypes: profile?.garden_types ?? [],
  };
}

export function validateProfileForm(form) {
  const errors = {
    displayName: validateDisplayName(form.displayName),
    locationLabel: validateLocation(form.locationLabel),
    skillLevel: validateSkillLevel(form.skillLevel),
    units: UNITS.some((u) => u.value === form.units) ? '' : 'Choose a unit system.',
    reminderHour:
      Number.isInteger(Number(form.reminderHour)) && form.reminderHour >= 0 && form.reminderHour <= 23
        ? ''
        : 'Choose a reminder time.',
    gardenTypes: form.gardenTypes.every((g) => GARDEN_TYPES.some((t) => t.value === g)) ? '' : 'Unknown garden type.',
  };
  return Object.fromEntries(Object.entries(errors).filter(([, msg]) => msg));
}

/** The columns written to public.profiles when the form is saved. */
export function formToProfileUpdate(form) {
  return {
    display_name: form.displayName.trim(),
    location_label: form.locationLabel.trim(),
    latitude: roundCoord(form.latitude),
    longitude: roundCoord(form.longitude),
    skill_level: form.skillLevel,
    units: form.units,
    care_reminders: Boolean(form.careReminders),
    reminder_hour: Number(form.reminderHour),
    garden_types: GARDEN_TYPES.map((t) => t.value).filter((v) => form.gardenTypes.includes(v)),
  };
}

/** Clears the onboarding answers so the user goes through onboarding again; keeps the name. */
export const RESET_PROFILE_UPDATE = {
  location_label: null,
  latitude: null,
  longitude: null,
  skill_level: null,
  garden_types: [],
  onboarding_completed_at: null,
};
