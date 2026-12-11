// Pure validation helpers shared by registration, login, onboarding and account settings.
// Each returns an error message string, or '' when the value is valid.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const SKILL_LEVELS = [
  { value: 'beginner', label: 'Beginner', hint: 'New to gardening or keeping my first few plants alive.' },
  { value: 'intermediate', label: 'Intermediate', hint: 'I grow a few things each season and know the basics.' },
  { value: 'advanced', label: 'Advanced', hint: 'I plan beds, start seeds, and troubleshoot pests myself.' },
];

export function validateEmail(email) {
  const value = (email ?? '').trim();
  if (!value) return 'Enter your email address.';
  if (!EMAIL_RE.test(value)) return 'Enter a valid email address, like name@example.com.';
  return '';
}

export function validatePassword(password) {
  const value = password ?? '';
  if (value.length < 8) return 'Use at least 8 characters.';
  if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) return 'Use at least one letter and one number.';
  return '';
}

export function validatePasswordConfirm(password, confirm) {
  return password === confirm ? '' : 'Passwords do not match.';
}

export function validateDisplayName(name) {
  const value = (name ?? '').trim();
  if (!value) return 'Enter a name so we know what to call you.';
  if (value.length > 60) return 'Keep your name under 60 characters.';
  return '';
}

export function validateLocation(label) {
  const value = (label ?? '').trim();
  if (value.length < 2) return 'Enter your city or ZIP code.';
  if (value.length > 120) return 'Keep your location under 120 characters.';
  return '';
}

export function validateSkillLevel(level) {
  return SKILL_LEVELS.some((s) => s.value === level) ? '' : 'Choose your gardening skill level.';
}

/** Turn Supabase auth errors into messages a user can act on. */
export function friendlyAuthError(error) {
  if (!error) return '';
  const msg = (error.message ?? '').toLowerCase();
  if (msg.includes('invalid login credentials')) return 'That email and password do not match an account.';
  if (msg.includes('email not confirmed')) return 'Confirm your email first. Check your inbox for the verification link.';
  if (msg.includes('already registered') || msg.includes('already been registered'))
    return 'An account with that email already exists. Try logging in instead.';
  if (msg.includes('rate limit') || error.status === 429) return 'Too many attempts. Wait a minute and try again.';
  if (msg.includes('same') && msg.includes('email')) return 'That is already your current email.';
  return error.message || 'Something went wrong. Please try again.';
}
