import { describe, expect, it } from 'vitest';
import { formatHour, formToProfileUpdate, profileToForm, validateProfileForm } from './profileForm.js';

const profile = {
  display_name: 'Thrity',
  location_label: 'Long Beach, CA',
  latitude: 33.7701,
  longitude: -118.1937,
  skill_level: 'intermediate',
  units: 'metric',
  care_reminders: false,
  reminder_hour: 18,
  garden_types: ['balcony'],
};

describe('profile form', () => {
  it('round-trips a saved profile', () => {
    const form = profileToForm(profile);
    expect(validateProfileForm(form)).toEqual({});
    expect(formToProfileUpdate(form)).toEqual({
      display_name: 'Thrity',
      location_label: 'Long Beach, CA',
      latitude: 33.77,
      longitude: -118.19,
      skill_level: 'intermediate',
      units: 'metric',
      care_reminders: false,
      reminder_hour: 18,
      garden_types: ['balcony'],
    });
  });

  it('defaults preferences for profiles created before 0003', () => {
    const form = profileToForm({ display_name: 'A', location_label: 'Austin', skill_level: 'beginner' });
    expect(form).toMatchObject({ units: 'imperial', careReminders: true, reminderHour: 8, gardenTypes: [] });
  });

  it('reports invalid fields', () => {
    const errors = validateProfileForm({ ...profileToForm(profile), displayName: '', skillLevel: 'pro', reminderHour: 30, gardenTypes: ['moon'] });
    expect(Object.keys(errors).sort()).toEqual(['displayName', 'gardenTypes', 'reminderHour', 'skillLevel']);
  });

  it('keeps garden types in a stable order and trims text', () => {
    const update = formToProfileUpdate({ ...profileToForm(profile), displayName: '  T  ', gardenTypes: ['greenhouse', 'indoor'] });
    expect(update.display_name).toBe('T');
    expect(update.garden_types).toEqual(['indoor', 'greenhouse']);
  });

  it('formats reminder hours', () => {
    expect(formatHour(0)).toBe('12:00 AM');
    expect(formatHour(8)).toBe('8:00 AM');
    expect(formatHour(12)).toBe('12:00 PM');
    expect(formatHour(18)).toBe('6:00 PM');
  });
});
