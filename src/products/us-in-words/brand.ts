import type { ProductBrand } from '../ProductShell';

/** Colours are the app's own theme values (between-us/src/theme/index.ts). */
export const US_IN_WORDS: ProductBrand = {
  name: 'Us in Words',
  iconUrl: '/images/products/us-in-words/icon.png',
  tagline: 'Meaningful questions. Beautiful moments. A deeper connection.',
  routes: { home: 'us-in-words', privacy: 'us-in-words-privacy', support: 'us-in-words-support' },
  theme: {
    background: '#FAF3EC',
    surface: '#FFFFFF',
    soft: '#EBD9D9',
    line: '#E5D6D2',
    brand: '#492E44',
    onBrand: '#FAF3EC',
    onBrandMuted: '#D9C6CF',
    accent: '#D16B87',
    accentText: '#A64B68',
    text: '#292329',
    muted: '#6F6370',
    headingFont: 'Georgia, "Noto Serif", "Times New Roman", serif',
  },
  legalNote: 'Apple and App Store are trademarks of Apple Inc., registered in the U.S. and other countries.',
};

/** The public address already used across nouvrix.com. */
export const SUPPORT_EMAIL = 'hello@nouvrix.com';
export const supportMailto = (subject: string) =>
  `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}`;

export const RELEASE_STATUS = 'Coming soon to the App Store';

/** Names and hints as shown in the app. */
export const STAGES = [
  { label: 'Talking Stage', hint: 'Getting to know each other' },
  { label: 'Dating', hint: 'Seeing where this goes' },
  { label: 'In a Relationship', hint: 'Building something together' },
  { label: 'Engaged', hint: 'Planning forever' },
  { label: 'Married', hint: 'Growing side by side' },
] as const;

export const CATEGORIES = [
  { id: 'deep', label: 'Deep Connection', tagline: 'Go beneath the surface', tint: '#492E44', ink: '#FFFFFF' },
  { id: 'romance', label: 'Romance', tagline: 'Affection, out loud', tint: '#D16B87', ink: '#FFFFFF' },
  { id: 'fun', label: 'Fun & Playful', tagline: 'Laugh together', tint: '#F2C9B8', ink: '#492E44' },
  { id: 'future', label: 'Dreams & Future', tagline: 'Imagine what’s next', tint: '#6E4A66', ink: '#FFFFFF' },
  { id: 'honest', label: 'Honest Conversations', tagline: 'Say the real thing', tint: '#EBD9D9', ink: '#492E44' },
  { id: 'intimacy', label: 'Physical & Emotional Intimacy', tagline: 'Closeness and comfort', tint: '#8D405A', ink: '#FFFFFF' },
  { id: 'values', label: 'Values & Compatibility', tagline: 'What matters most', tint: '#768474', ink: '#FFFFFF' },
  { id: 'flirty', label: 'Flirty Challenges', tagline: 'Playful moments together', tint: '#A64B68', ink: '#FFFFFF' },
] as const;
