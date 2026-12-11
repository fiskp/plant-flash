// Main navigation and the later-phase areas the shell shows as "planned" until they are built.

export const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: '🏡', end: true },
  { to: '/plants', label: 'Plants', icon: '🪴' },
  { to: '/care', label: 'Care', icon: '💧' },
  { to: '/community', label: 'Community', icon: '🤝' },
  { to: '/settings', label: 'Settings', icon: '⚙️' },
];

export const PLANNED_FEATURES = {
  identify: {
    title: 'Identify a plant',
    icon: '📷',
    summary: 'Take a photo and get the likely species with care tips for your climate.',
    phase: 'Later phase · computer vision species identification',
  },
  community: {
    title: 'Community',
    icon: '🤝',
    summary: 'Share progress with local gardeners, swap tips and earn rewards for consistent care.',
    phase: 'Later phase · community and rewards',
  },
  offline: {
    title: 'Offline mode',
    icon: '📶',
    summary: 'Keep using your garden in the yard with no signal; changes sync when you reconnect.',
    phase: 'Later phase · offline synchronization',
  },
};

const TIPS = {
  beginner: 'Check soil with a finger before watering: if the top 2 cm are still damp, wait a day.',
  intermediate: 'Water deeply and less often so roots grow down; early morning loses the least to evaporation.',
  advanced: 'Keep a care log through the season so you can compare yields and adjust next year’s plan.',
};

/** A short care tip matched to the user's skill level from onboarding. */
export function tipForSkill(level) {
  return TIPS[level] ?? TIPS.beginner;
}
