import type { ThemeOverrides } from './theme-storage'
import { createRoleOverrides } from './theme-config'

interface ThemePreset {
  name: string
  overrides: ThemeOverrides
  dot: string
}

interface AccentPreset {
  name: string
  accent: string
  accentText: string
  accentInk?: string
}

function createAccentPreset({
  name,
  accent,
  accentText,
  accentInk = '#0A0A0B',
}: AccentPreset): ThemePreset {
  return {
    name,
    dot: accent,
    overrides: createRoleOverrides({ accent, accentText, accentInk }),
  }
}

export const PRESETS: ThemePreset[] = [
  { name: 'Current', overrides: {}, dot: '#6366F1' },
  createAccentPreset({ name: 'Cobalt', accent: '#3478F6', accentText: '#71A7FF' }),
  createAccentPreset({ name: 'Acid', accent: '#C7FF38', accentText: '#D3FF65' }),
  createAccentPreset({ name: 'Amber', accent: '#E19A35', accentText: '#EFB25F' }),
  createAccentPreset({ name: 'Magenta', accent: '#FF4FA3', accentText: '#FF79B9' }),
  createAccentPreset({ name: 'Cyan', accent: '#24D9E8', accentText: '#5CE7F0' }),
  createAccentPreset({
    name: 'Indigo',
    accent: '#6366F1',
    accentText: '#A5B4FC',
    accentInk: '#FFFFFF',
  }),
  createAccentPreset({ name: 'Ocean', accent: '#0EA5E9', accentText: '#7DD3FC' }),
  createAccentPreset({
    name: 'Rose',
    accent: '#E11D48',
    accentText: '#FB7185',
    accentInk: '#FFFFFF',
  }),
  createAccentPreset({ name: 'Forest', accent: '#22C55E', accentText: '#86EFAC' }),
  createAccentPreset({
    name: 'Lavender',
    accent: '#8B5CF6',
    accentText: '#C4B5FD',
    accentInk: '#FFFFFF',
  }),
  createAccentPreset({ name: 'Terracotta', accent: '#C2703A', accentText: '#E7A77D' }),
  createAccentPreset({ name: 'Coral', accent: '#FF7E5F', accentText: '#FFA38D' }),
  createAccentPreset({ name: 'Mint', accent: '#25E6A8', accentText: '#6FF0C5' }),
]

export interface FontPairing {
  name: string
  body: string
  display: string
}

export const FONT_PAIRINGS: FontPairing[] = [
  // Editorial and literary display faces with mono-forward interfaces.
  {
    name: 'Space Grotesk + Space',
    body: "'Space Mono', monospace",
    display: "'Space Grotesk', sans-serif",
  },
  {
    name: 'Lora + Source',
    body: "'Source Code Pro', monospace",
    display: "'Lora', serif",
  },
  {
    name: 'Manrope + Fira',
    body: "'Fira Code', monospace",
    display: "'Manrope', sans-serif",
  },
  {
    name: 'Sora + JetBrains',
    body: "'JetBrains Mono', monospace",
    display: "'Sora', sans-serif",
  },
  {
    name: 'Fraunces + DM Mono',
    body: "'DM Mono', monospace",
    display: "'Fraunces', serif",
  },
  {
    name: 'Cormorant + Plex',
    body: 'var(--font-mono), monospace',
    display: "'Cormorant Garamond', serif",
  },
  {
    name: 'Bodoni Moda + Roboto',
    body: "'Roboto Mono', monospace",
    display: "'Bodoni Moda', serif",
  },
  {
    name: 'Instrument + Azeret',
    body: "'Azeret Mono', monospace",
    display: "'Instrument Serif', serif",
  },
  {
    name: 'DM Serif + DM Mono',
    body: "'DM Mono', monospace",
    display: "'DM Serif Display', serif",
  },
  {
    name: 'Libre Caslon + Courier',
    body: "'Courier Prime', monospace",
    display: "'Libre Caslon Display', serif",
  },
  {
    name: 'Playfair + Source',
    body: "'Source Code Pro', monospace",
    display: "'Playfair Display', serif",
  },
  {
    name: 'Crimson + Inconsolata',
    body: "'Inconsolata', monospace",
    display: "'Crimson Pro', serif",
  },
  {
    name: 'Vollkorn + Martian',
    body: "'Martian Mono', monospace",
    display: "'Vollkorn', serif",
  },
  {
    name: 'Spectral + Noto Mono',
    body: "'Noto Sans Mono', monospace",
    display: "'Spectral', serif",
  },
  {
    name: 'Literata + Roboto',
    body: "'Roboto Mono', monospace",
    display: "'Literata', serif",
  },
  {
    name: 'Young Serif + Space',
    body: "'Space Mono', monospace",
    display: "'Young Serif', serif",
  },
  {
    name: 'Gloock + Fira',
    body: "'Fira Code', monospace",
    display: "'Gloock', serif",
  },
  {
    name: 'Prata + Plex',
    body: 'var(--font-mono), monospace',
    display: "'Prata', serif",
  },
  {
    name: 'Libre Baskerville + Courier',
    body: "'Courier Prime', monospace",
    display: "'Libre Baskerville', serif",
  },
  // Poster, grotesk, and experimental display directions.
  {
    name: 'Bebas Neue + Plex',
    body: 'var(--font-mono), monospace',
    display: "'Bebas Neue', sans-serif",
  },
  {
    name: 'Oswald + Roboto',
    body: "'Roboto Mono', monospace",
    display: "'Oswald', sans-serif",
  },
  {
    name: 'Archivo Black + Noto',
    body: "'Noto Sans Mono', monospace",
    display: "'Archivo Black', sans-serif",
  },
  {
    name: 'Syne + Space',
    body: "'Space Mono', monospace",
    display: "'Syne', sans-serif",
  },
  {
    name: 'Unbounded + JetBrains',
    body: "'JetBrains Mono', monospace",
    display: "'Unbounded', sans-serif",
  },
  {
    name: 'Barlow Condensed + Fira',
    body: "'Fira Code', monospace",
    display: "'Barlow Condensed', sans-serif",
  },
  {
    name: 'Urbanist + DM Mono',
    body: "'DM Mono', monospace",
    display: "'Urbanist', sans-serif",
  },
  {
    name: 'Albert Sans + Source',
    body: "'Source Code Pro', monospace",
    display: "'Albert Sans', sans-serif",
  },
  {
    name: 'Outfit + Plex',
    body: 'var(--font-mono), monospace',
    display: "'Outfit', sans-serif",
  },
  {
    name: 'Chakra Petch + Chivo',
    body: "'Chivo Mono', monospace",
    display: "'Chakra Petch', sans-serif",
  },
  {
    name: 'Cinzel + Inconsolata',
    body: "'Inconsolata', monospace",
    display: "'Cinzel', serif",
  },
]

/** Shared by both font roles so host projects do not artificially limit exploration by role. */
export const FONT_FAMILY_OPTIONS = [
  ...new Set(FONT_PAIRINGS.flatMap((pairing) => [pairing.body, pairing.display])),
]

export const GOOGLE_FONT_FAMILY_OPTIONS = FONT_FAMILY_OPTIONS.filter(
  (fontFamily) => !fontFamily.trim().startsWith('var('),
)

const SYSTEM_FONTS = [
  'system-ui',
  '-apple-system',
  'sans-serif',
  'monospace',
  'ui-monospace',
  'serif',
]

export function loadGoogleFont(fontName: string): void {
  if (fontName.startsWith('var(') || SYSTEM_FONTS.includes(fontName.toLowerCase())) return

  const encodedFamily = encodeURIComponent(fontName)
  const weightedHref = `https://fonts.googleapis.com/css2?family=${encodedFamily}:wght@400;500;600;700&display=swap`
  const fallbackHref = `https://fonts.googleapis.com/css2?family=${encodedFamily}&display=swap`

  const isAlreadyLoaded = Array.from(document.querySelectorAll<HTMLLinkElement>('link[data-theme-editor-google-font]'))
    .some((link) => link.dataset.themeEditorGoogleFont === fontName)
  if (isAlreadyLoaded) return

  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.dataset.themeEditorGoogleFont = fontName
  link.addEventListener('error', () => {
    link.href = fallbackHref
  }, { once: true })
  link.href = weightedHref
  document.head.appendChild(link)
}
