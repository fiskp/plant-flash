import { describe, expect, it } from 'vitest';
import { validateRegistration } from '../auth/RegisterPage.jsx';
import { answersFromProfile, roundCoord, toProfileRow, validateStep } from '../onboarding/onboardingData.js';
import {
  friendlyAuthError,
  validateEmail,
  validateLocation,
  validatePassword,
  validateSkillLevel,
} from './validation.js';

describe('registration validation', () => {
  it('accepts a complete, valid form', () => {
    expect(
      validateRegistration({ displayName: 'Daksha', email: 'd@example.com', password: 'garden123', confirm: 'garden123' }),
    ).toEqual({});
  });

  it('reports each invalid field', () => {
    const errors = validateRegistration({ displayName: ' ', email: 'nope', password: 'short', confirm: 'other' });
    expect(Object.keys(errors).sort()).toEqual(['confirm', 'displayName', 'email', 'password']);
  });

  it('checks email format and password strength', () => {
    expect(validateEmail('  user@site.org ')).toBe('');
    expect(validateEmail('user@site')).not.toBe('');
    expect(validatePassword('abcdefgh')).not.toBe('');
    expect(validatePassword('12345678')).not.toBe('');
    expect(validatePassword('abcd1234')).toBe('');
  });
});

describe('onboarding', () => {
  it('validates only the current step', () => {
    expect(validateStep('location', { locationLabel: 'Long Beach', skillLevel: '' })).toEqual({});
    expect(validateStep('skill', { locationLabel: '', skillLevel: 'beginner' })).toEqual({});
    expect(Object.keys(validateStep('review', { locationLabel: '', skillLevel: 'pro' }))).toEqual([
      'locationLabel',
      'skillLevel',
    ]);
  });

  it('rejects unknown skill levels and too-short locations', () => {
    expect(validateSkillLevel('expert')).not.toBe('');
    expect(validateLocation('a')).not.toBe('');
  });

  it('builds the profile row with rounded coordinates', () => {
    const now = new Date('2026-11-21T12:00:00Z');
    const row = toProfileRow(
      'user-1',
      { locationLabel: ' Long Beach, CA ', latitude: 33.78309, longitude: -118.11489, skillLevel: 'beginner' },
      now,
    );
    expect(row).toEqual({
      id: 'user-1',
      location_label: 'Long Beach, CA',
      latitude: 33.78,
      longitude: -118.11,
      skill_level: 'beginner',
      onboarding_completed_at: '2026-11-21T12:00:00.000Z',
    });
  });

  it('stores null coordinates when location was typed, not shared', () => {
    expect(roundCoord(null)).toBeNull();
    expect(roundCoord(Number.NaN)).toBeNull();
  });

  it('pre-fills answers from an existing profile', () => {
    expect(answersFromProfile(null)).toEqual({ locationLabel: '', latitude: null, longitude: null, skillLevel: '' });
    expect(answersFromProfile({ location_label: '90840', skill_level: 'advanced' }).skillLevel).toBe('advanced');
  });
});

describe('friendlyAuthError', () => {
  it('maps common Supabase errors', () => {
    expect(friendlyAuthError({ message: 'Invalid login credentials' })).toMatch(/do not match/);
    expect(friendlyAuthError({ message: 'Email not confirmed' })).toMatch(/Confirm your email/);
    expect(friendlyAuthError({ message: 'x', status: 429 })).toMatch(/Too many/);
    expect(friendlyAuthError(null)).toBe('');
  });
});
