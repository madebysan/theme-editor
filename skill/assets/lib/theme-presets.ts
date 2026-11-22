import type { FontFamilyCategory, ThemeToken } from './theme-defaults'
import { getFontRole, getTokenDefault } from './theme-defaults'
import type { ThemeOverrides } from './theme-storage'
import { createRoleOverrides } from './theme-config'
import { THEME_EDITOR_CONFIG } from './theme-config'

const { roles } = THEME_EDITOR_CONFIG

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
    overrides: createRoleOverrides({
      accent,
      accentText,
      accentInk,
      accentContainer: `color-mix(in srgb, var(${roles.accent}) 18%, var(${roles.background}))`,
      accentHover: `color-mix(in srgb, var(${roles.accent}) 86%, var(${roles.text}))`,
    }),
  }
}

export const PRESETS: ThemePreset[] = [
  // The host's own accent, read from the registry so the swatch matches the product.
  { name: 'Current', overrides: {}, dot: getTokenDefault(roles.accent) ?? '#6366F1' },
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

interface BuiltInFontDirection {
  name: string
  primary: string
  supporting: string
}

const BUILT_IN_FONT_DIRECTIONS: BuiltInFontDirection[] = [
  // Editorial and literary display faces with mono-forward interfaces.
  {
    name: 'Space Grotesk + Space',
    supporting: "'Space Mono', monospace",
    primary: "'Space Grotesk', sans-serif",
  },
  {
    name: 'Lora + Source',
    supporting: "'Source Code Pro', monospace",
    primary: "'Lora', serif",
  },
  {
    name: 'Manrope + Fira',
    supporting: "'Fira Code', monospace",
    primary: "'Manrope', sans-serif",
  },
  {
    name: 'Sora + JetBrains',
    supporting: "'JetBrains Mono', monospace",
    primary: "'Sora', sans-serif",
  },
  {
    name: 'Fraunces + DM Mono',
    supporting: "'DM Mono', monospace",
    primary: "'Fraunces', serif",
  },
  {
    name: 'Cormorant + Plex',
    supporting: 'var(--font-mono), monospace',
    primary: "'Cormorant Garamond', serif",
  },
  {
    name: 'Bodoni Moda + Roboto',
    supporting: "'Roboto Mono', monospace",
    primary: "'Bodoni Moda', serif",
  },
  {
    name: 'Instrument + Azeret',
    supporting: "'Azeret Mono', monospace",
    primary: "'Instrument Serif', serif",
  },
  {
    name: 'DM Serif + DM Mono',
    supporting: "'DM Mono', monospace",
    primary: "'DM Serif Display', serif",
  },
  {
    name: 'Libre Caslon + Courier',
    supporting: "'Courier Prime', monospace",
    primary: "'Libre Caslon Display', serif",
  },
  {
    name: 'Playfair + Source',
    supporting: "'Source Code Pro', monospace",
    primary: "'Playfair Display', serif",
  },
  {
    name: 'Crimson + Inconsolata',
    supporting: "'Inconsolata', monospace",
    primary: "'Crimson Pro', serif",
  },
  {
    name: 'Vollkorn + Martian',
    supporting: "'Martian Mono', monospace",
    primary: "'Vollkorn', serif",
  },
  {
    name: 'Spectral + Noto Mono',
    supporting: "'Noto Sans Mono', monospace",
    primary: "'Spectral', serif",
  },
  {
    name: 'Literata + Roboto',
    supporting: "'Roboto Mono', monospace",
    primary: "'Literata', serif",
  },
  {
    name: 'Young Serif + Space',
    supporting: "'Space Mono', monospace",
    primary: "'Young Serif', serif",
  },
  {
    name: 'Gloock + Fira',
    supporting: "'Fira Code', monospace",
    primary: "'Gloock', serif",
  },
  {
    name: 'Prata + Plex',
    supporting: 'var(--font-mono), monospace',
    primary: "'Prata', serif",
  },
  {
    name: 'Libre Baskerville + Courier',
    supporting: "'Courier Prime', monospace",
    primary: "'Libre Baskerville', serif",
  },
  // Poster, grotesk, and experimental display directions.
  {
    name: 'Bebas Neue + Plex',
    supporting: 'var(--font-mono), monospace',
    primary: "'Bebas Neue', sans-serif",
  },
  {
    name: 'Oswald + Roboto',
    supporting: "'Roboto Mono', monospace",
    primary: "'Oswald', sans-serif",
  },
  {
    name: 'Archivo Black + Noto',
    supporting: "'Noto Sans Mono', monospace",
    primary: "'Archivo Black', sans-serif",
  },
  {
    name: 'Syne + Space',
    supporting: "'Space Mono', monospace",
    primary: "'Syne', sans-serif",
  },
  {
    name: 'Unbounded + JetBrains',
    supporting: "'JetBrains Mono', monospace",
    primary: "'Unbounded', sans-serif",
  },
  {
    name: 'Barlow Condensed + Fira',
    supporting: "'Fira Code', monospace",
    primary: "'Barlow Condensed', sans-serif",
  },
  {
    name: 'Urbanist + DM Mono',
    supporting: "'DM Mono', monospace",
    primary: "'Urbanist', sans-serif",
  },
  {
    name: 'Albert Sans + Source',
    supporting: "'Source Code Pro', monospace",
    primary: "'Albert Sans', sans-serif",
  },
  {
    name: 'Outfit + Plex',
    supporting: 'var(--font-mono), monospace',
    primary: "'Outfit', sans-serif",
  },
  {
    name: 'Chakra Petch + Chivo',
    supporting: "'Chivo Mono', monospace",
    primary: "'Chakra Petch', sans-serif",
  },
  {
    name: 'Cinzel + Inconsolata',
    supporting: "'Inconsolata', monospace",
    primary: "'Cinzel', serif",
  },
]

const SYSTEM_FONTS = [
  'system-ui',
  '-apple-system',
  'sans-serif',
  'monospace',
  'ui-monospace',
  'serif',
]

export interface FontSet {
  name: string
  values: Record<string, string>
}

export function createFontSets(
  primaryRole: string,
  supportingRole: string,
): FontSet[] {
  if (primaryRole === supportingRole) return []

  return BUILT_IN_FONT_DIRECTIONS.map((direction) => ({
    name: direction.name,
    values: {
      [primaryRole]: direction.primary,
      [supportingRole]: direction.supporting,
    },
  }))
}

/**
 * Default adapter. Host projects may replace or prepend sets with their own role IDs
 * while keeping the shared catalog and createFontSets helper.
 */
export const FONT_SETS: FontSet[] = createFontSets('display', 'interface')

const FONT_FAMILY_OPTIONS_BY_CATEGORY: Record<FontFamilyCategory, string[]> = {
  sans: [
    "'Inter', system-ui, sans-serif",
    "'Archivo', sans-serif",
    "'IBM Plex Sans', sans-serif",
    "'DM Sans', sans-serif",
    "'Manrope', sans-serif",
    "'Sora', sans-serif",
    "'Albert Sans', sans-serif",
    "'Urbanist', sans-serif",
    "'Outfit', sans-serif",
    "'Roboto', sans-serif",
    "'Noto Sans', sans-serif",
    "'Source Sans 3', sans-serif",
    "'Work Sans', sans-serif",
  ],
  serif: [
    "'Lora', serif",
    "'Fraunces', serif",
    "'Cormorant Garamond', serif",
    "'Bodoni Moda', serif",
    "'Instrument Serif', serif",
    "'DM Serif Display', serif",
    "'Libre Caslon Display', serif",
    "'Playfair Display', serif",
    "'Crimson Pro', serif",
    "'Vollkorn', serif",
    "'Spectral', serif",
    "'Literata', serif",
    "'Young Serif', serif",
    "'Gloock', serif",
    "'Prata', serif",
    "'Libre Baskerville', serif",
    "'Cinzel', serif",
  ],
  display: [
    "'Space Grotesk', sans-serif",
    "'Bebas Neue', sans-serif",
    "'Oswald', sans-serif",
    "'Archivo Black', sans-serif",
    "'Syne', sans-serif",
    "'Unbounded', sans-serif",
    "'Barlow Condensed', sans-serif",
    "'Chakra Petch', sans-serif",
  ],
  mono: [
    "'Space Mono', monospace",
    "'Source Code Pro', monospace",
    "'Fira Code', monospace",
    "'JetBrains Mono', monospace",
    "'DM Mono', monospace",
    "'IBM Plex Mono', monospace",
    "'Roboto Mono', monospace",
    "'Azeret Mono', monospace",
    "'Courier Prime', monospace",
    "'Inconsolata', monospace",
    "'Martian Mono', monospace",
    "'Noto Sans Mono', monospace",
    "'Chivo Mono', monospace",
  ],
  system: [
    'system-ui',
    '-apple-system',
    'ui-sans-serif',
    'sans-serif',
    'ui-monospace',
    'monospace',
    'serif',
  ],
}

const ALL_FONT_CATEGORIES: FontFamilyCategory[] = ['sans', 'serif', 'display', 'mono', 'system']

function uniqueFontFamilies(fontFamilies: string[]): string[] {
  return [...new Set(fontFamilies)]
}

export const FONT_FAMILY_OPTIONS = uniqueFontFamilies([
  ...Object.values(FONT_FAMILY_OPTIONS_BY_CATEGORY).flat(),
  ...BUILT_IN_FONT_DIRECTIONS.flatMap((direction) => [direction.primary, direction.supporting]),
])

export const GOOGLE_FONT_FAMILY_OPTIONS = FONT_FAMILY_OPTIONS.filter(
  (fontFamily) => !fontFamily.trim().startsWith('var(') && !SYSTEM_FONTS.includes(fontFamily.toLowerCase()),
)

export function getFontFamilyOptions(token: ThemeToken): string[] {
  const categories = token.fontCategories?.length
    ? token.fontCategories
    : ALL_FONT_CATEGORIES
  const catalogOptions = categories.flatMap((category) => FONT_FAMILY_OPTIONS_BY_CATEGORY[category])

  return uniqueFontFamilies([
    token.defaultValue,
    ...(token.fontOptions ?? []),
    ...catalogOptions,
  ])
}

export function getCompatibleFontSets(fontTokens: ThemeToken[]): FontSet[] {
  const roles = fontTokens.map(getFontRole)
  if (roles.some((role) => !role)) return []

  const resolvedRoles = roles as string[]
  if (new Set(resolvedRoles).size !== resolvedRoles.length) return []

  return FONT_SETS.filter((fontSet) => (
    resolvedRoles.every((role) => typeof fontSet.values[role] === 'string')
  ))
}

export function getFontSetOverrides(
  fontSet: FontSet,
  fontTokens: ThemeToken[],
): Record<string, string> {
  return Object.fromEntries(fontTokens.flatMap((token) => {
    const role = getFontRole(token)
    const value = role ? fontSet.values[role] : undefined
    return value ? [[token.cssVar, value]] : []
  }))
}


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
