import { getTokensByCategory } from './theme-defaults'
import { THEME_EDITOR_CONFIG, createRoleOverrides } from './theme-config'
import { FONT_PAIRINGS } from './theme-presets'
import type { ThemeOverrides } from './theme-storage'

const { roles } = THEME_EDITOR_CONFIG

interface ThemeProfile {
  name: string
  overrides: ThemeOverrides
}

interface RandomThemeOptions {
  getToken: (cssVar: string) => string
  bodyFontCssVar?: string
  displayFontCssVar?: string
  currentFontPairingIndex: number
}

export interface RandomThemeVariation {
  label: string
  fontPairingIndex: number | null
  overrides: ThemeOverrides
}

export interface RandomTokenVariation {
  label: string
  overrides: ThemeOverrides
}

interface RandomColorOptions {
  background?: string
  random?: () => number
}

interface ColorCharacterProfile {
  name: string
  saturation: [number, number]
  lightness: [number, number]
}

const COLOR_CHARACTER_PROFILES: ColorCharacterProfile[] = [
  { name: 'Vivid', saturation: [76, 96], lightness: [48, 64] },
  { name: 'Muted', saturation: [24, 48], lightness: [44, 62] },
  { name: 'Deep', saturation: [52, 86], lightness: [28, 44] },
  { name: 'Soft', saturation: [34, 64], lightness: [70, 84] },
  { name: 'Earthy', saturation: [30, 58], lightness: [34, 54] },
]

const SURFACE_PROFILES: ThemeProfile[] = [
  {
    name: 'Charcoal',
    overrides: {
      [roles.background]: '#111315',
      [roles.panelSurface]: '#171A1D',
      [roles.inputSurface]: '#22262B',
      [roles.text]: '#F0F1EC',
    },
  },
  {
    name: 'Midnight blue',
    overrides: {
      [roles.background]: '#071018',
      [roles.panelSurface]: '#0C1823',
      [roles.inputSurface]: '#142536',
      [roles.text]: '#EDF6FF',
    },
  },
  {
    name: 'Espresso',
    overrides: {
      [roles.background]: '#140D0A',
      [roles.panelSurface]: '#1D130F',
      [roles.inputSurface]: '#2A1C15',
      [roles.text]: '#F5EEE7',
    },
  },
  {
    name: 'Plum',
    overrides: {
      [roles.background]: '#120D17',
      [roles.panelSurface]: '#1B1222',
      [roles.inputSurface]: '#291A33',
      [roles.text]: '#F4EEF7',
    },
  },
  {
    name: 'Evergreen',
    overrides: {
      [roles.background]: '#08120E',
      [roles.panelSurface]: '#0E1B15',
      [roles.inputSurface]: '#17271F',
      [roles.text]: '#EDF7F0',
    },
  },
  {
    name: 'Slate',
    overrides: {
      [roles.background]: '#101216',
      [roles.panelSurface]: '#171A21',
      [roles.inputSurface]: '#222733',
      [roles.text]: '#F0F2F7',
    },
  },
]

const SHAPE_PROFILES: ThemeProfile[] = [
  {
    name: 'Square compact',
    overrides: {
      [roles.radiusSmall]: '0px',
      [roles.radiusMedium]: '2px',
      [roles.radiusBase]: '4px',
      [roles.radiusLarge]: '6px',
      [roles.controlHeight]: '30px',
    },
  },
  {
    name: 'Sharp dense',
    overrides: {
      [roles.radiusSmall]: '2px',
      [roles.radiusMedium]: '4px',
      [roles.radiusBase]: '6px',
      [roles.radiusLarge]: '8px',
      [roles.controlHeight]: '32px',
    },
  },
  {
    name: 'Technical',
    overrides: {
      [roles.radiusSmall]: '1px',
      [roles.radiusMedium]: '3px',
      [roles.radiusBase]: '5px',
      [roles.radiusLarge]: '7px',
      [roles.controlHeight]: '36px',
    },
  },
  {
    name: 'Soft roomy',
    overrides: {
      [roles.radiusSmall]: '8px',
      [roles.radiusMedium]: '12px',
      [roles.radiusBase]: '16px',
      [roles.radiusLarge]: '20px',
      [roles.controlHeight]: '38px',
    },
  },
  {
    name: 'Rounded spacious',
    overrides: {
      [roles.radiusSmall]: '12px',
      [roles.radiusMedium]: '16px',
      [roles.radiusBase]: '20px',
      [roles.radiusLarge]: '24px',
      [roles.controlHeight]: '42px',
    },
  },
]

const BORDER_PROFILES: ThemeProfile[] = [
  {
    name: 'Hairline',
    overrides: {
      [roles.borderSubtle]: 'rgba(237, 234, 227, 0.04)',
      [roles.borderMedium]: 'rgba(237, 234, 227, 0.07)',
      [roles.borderStrong]: 'rgba(237, 234, 227, 0.12)',
    },
  },
  {
    name: 'Crisp',
    overrides: {
      [roles.borderSubtle]: 'rgba(237, 234, 227, 0.11)',
      [roles.borderMedium]: 'rgba(237, 234, 227, 0.18)',
      [roles.borderStrong]: 'rgba(237, 234, 227, 0.3)',
    },
  },
  {
    name: 'Accent edge',
    overrides: {
      [roles.borderSubtle]: `color-mix(in srgb, var(${roles.accent}) 10%, transparent)`,
      [roles.borderMedium]: `color-mix(in srgb, var(${roles.accent}) 18%, transparent)`,
      [roles.borderStrong]: `color-mix(in srgb, var(${roles.accent}) 32%, transparent)`,
    },
  },
  {
    name: 'Cool glass',
    overrides: {
      [roles.borderSubtle]: 'rgba(190, 205, 255, 0.07)',
      [roles.borderMedium]: 'rgba(190, 205, 255, 0.13)',
      [roles.borderStrong]: 'rgba(190, 205, 255, 0.22)',
    },
  },
]

const STATE_PROFILES: ThemeProfile[] = [
  {
    name: 'Quiet neutral',
    overrides: {
      [roles.hoverSurface]: `color-mix(in srgb, var(${roles.text}) 4%, transparent)`,
      [roles.activeSurface]: `color-mix(in srgb, var(${roles.text}) 8%, transparent)`,
    },
  },
  {
    name: 'Clear neutral',
    overrides: {
      [roles.hoverSurface]: `color-mix(in srgb, var(${roles.text}) 8%, transparent)`,
      [roles.activeSurface]: `color-mix(in srgb, var(${roles.text}) 14%, transparent)`,
    },
  },
  {
    name: 'Soft accent',
    overrides: {
      [roles.hoverSurface]: `color-mix(in srgb, var(${roles.accent}) 8%, transparent)`,
      [roles.activeSurface]: `color-mix(in srgb, var(${roles.accent}) 16%, transparent)`,
    },
  },
  {
    name: 'Bold accent',
    overrides: {
      [roles.hoverSurface]: `color-mix(in srgb, var(${roles.accent}) 14%, transparent)`,
      [roles.activeSurface]: `color-mix(in srgb, var(${roles.accent}) 24%, transparent)`,
    },
  },
]

const EFFECT_PROFILES: ThemeProfile[] = [
  {
    name: 'Snappy',
    overrides: {
      [roles.shadow]: 'rgba(0, 0, 0, 0.38)',
      [roles.shadowHeavy]: 'rgba(0, 0, 0, 0.58)',
      [roles.durationMicro]: '80ms',
      [roles.durationUi]: '140ms',
      [roles.motionDistance]: '3px',
    },
  },
  {
    name: 'Soft',
    overrides: {
      [roles.shadow]: 'rgba(0, 0, 0, 0.3)',
      [roles.shadowHeavy]: 'rgba(0, 0, 0, 0.5)',
      [roles.durationMicro]: '180ms',
      [roles.durationUi]: '280ms',
      [roles.motionDistance]: '8px',
    },
  },
  {
    name: 'Cinematic',
    overrides: {
      [roles.shadow]: 'rgba(0, 0, 0, 0.62)',
      [roles.shadowHeavy]: 'rgba(0, 0, 0, 0.86)',
      [roles.durationMicro]: '220ms',
      [roles.durationUi]: '420ms',
      [roles.motionDistance]: '14px',
    },
  },
  {
    name: 'Deliberate',
    overrides: {
      [roles.shadow]: 'rgba(0, 0, 0, 0.5)',
      [roles.shadowHeavy]: 'rgba(0, 0, 0, 0.76)',
      [roles.durationMicro]: '260ms',
      [roles.durationUi]: '560ms',
      [roles.motionDistance]: '10px',
    },
  },
]

const TYPE_SCALE_PROFILES = [
  { name: 'Compact type', bodyScale: 0.9, displayScale: 0.9 },
  { name: 'Tight type', bodyScale: 0.95, displayScale: 0.95 },
  { name: 'Airy type', bodyScale: 1.05, displayScale: 1.05 },
  { name: 'Poster type', bodyScale: 1, displayScale: 1.15 },
]

function normalizeThemeValue(value: string): string {
  return value.trim().toLowerCase()
}

function pickRandom<T>(options: T[]): T {
  return options[Math.floor(Math.random() * options.length)]
}

function hslToRgb(hue: number, saturation: number, lightness: number): [number, number, number] {
  const normalizedSaturation = saturation / 100
  const normalizedLightness = lightness / 100
  const chroma = (1 - Math.abs(2 * normalizedLightness - 1)) * normalizedSaturation
  const hueSegment = hue / 60
  const secondary = chroma * (1 - Math.abs((hueSegment % 2) - 1))
  const segmentColors: [number, number, number][] = [
    [chroma, secondary, 0],
    [secondary, chroma, 0],
    [0, chroma, secondary],
    [0, secondary, chroma],
    [secondary, 0, chroma],
    [chroma, 0, secondary],
  ]
  const [red, green, blue] = segmentColors[Math.floor(hueSegment) % 6]
  const match = normalizedLightness - chroma / 2
  return [red + match, green + match, blue + match].map((channel) => Math.round(channel * 255)) as [number, number, number]
}

function rgbToHex([red, green, blue]: [number, number, number]): string {
  return `#${[red, green, blue]
    .map((channel) => channel.toString(16).padStart(2, '0'))
    .join('')}`.toUpperCase()
}

function getRelativeLuminance([red, green, blue]: [number, number, number]): number {
  const [linearRed, linearGreen, linearBlue] = [red, green, blue].map((channel) => {
    const normalized = channel / 255
    return normalized <= 0.04045
      ? normalized / 12.92
      : ((normalized + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * linearRed + 0.7152 * linearGreen + 0.0722 * linearBlue
}

function getContrastRatio(
  firstColor: [number, number, number],
  secondColor: [number, number, number],
): number {
  const lighter = Math.max(getRelativeLuminance(firstColor), getRelativeLuminance(secondColor))
  const darker = Math.min(getRelativeLuminance(firstColor), getRelativeLuminance(secondColor))
  return (lighter + 0.05) / (darker + 0.05)
}

function parseHexColor(value: string): [number, number, number] | null {
  const match = value.trim().match(/^#([\da-f]{6})$/i)
  if (!match) return null
  return [
    Number.parseInt(match[1].slice(0, 2), 16),
    Number.parseInt(match[1].slice(2, 4), 16),
    Number.parseInt(match[1].slice(4, 6), 16),
  ]
}

function getContrastingInk(rgb: [number, number, number]): '#0A0A0B' | '#FFFFFF' {
  const luminance = getRelativeLuminance(rgb)
  const darkContrast = (luminance + 0.05) / 0.0503
  const lightContrast = 1.05 / (luminance + 0.05)
  return darkContrast >= lightContrast ? '#0A0A0B' : '#FFFFFF'
}

function randomInRange([minimum, maximum]: [number, number], random: () => number): number {
  return Math.round(minimum + random() * (maximum - minimum))
}

export function createRandomColorVariation({
  background = '#0A0A0B',
  random = Math.random,
}: RandomColorOptions = {}): RandomTokenVariation {
  const profile = COLOR_CHARACTER_PROFILES[Math.floor(random() * COLOR_CHARACTER_PROFILES.length)]
  const hue = Math.floor(random() * 360)
  const saturation = randomInRange(profile.saturation, random)
  const lightness = randomInRange(profile.lightness, random)
  const rgb = hslToRgb(hue, saturation, lightness)
  const accent = rgbToHex(rgb)
  const backgroundRgb = parseHexColor(background) ?? [10, 10, 11]
  const lightTextRgb = hslToRgb(hue, Math.min(saturation, 82), 78)
  const darkTextRgb = hslToRgb(hue, Math.min(saturation, 82), 28)
  const accentText = getContrastRatio(lightTextRgb, backgroundRgb) >= getContrastRatio(darkTextRgb, backgroundRgb)
    ? rgbToHex(lightTextRgb)
    : rgbToHex(darkTextRgb)

  return {
    label: `${profile.name} ${accent}`,
    overrides: createRoleOverrides({
      accent,
      accentText,
      accentInk: getContrastingInk(rgb),
    }),
  }
}

function pickAlternativeProfile(profiles: ThemeProfile[], getToken: (cssVar: string) => string): ThemeProfile {
  const alternatives = profiles.filter((profile) => {
    return !Object.entries(profile.overrides).every(([cssVar, value]) => (
      normalizeThemeValue(getToken(cssVar)) === normalizeThemeValue(value)
    ))
  })

  return pickRandom(alternatives.length > 0 ? alternatives : profiles)
}

function createTypeScaleProfile(): ThemeProfile {
  const profile = pickRandom(TYPE_SCALE_PROFILES)
  const bodySizeToken = getTokensByCategory('font-size').find((token) => token.role === 'body')
  const displaySizeToken = getTokensByCategory('font-size').find((token) => token.role === 'display')
  const overrides: ThemeOverrides = {}

  if (bodySizeToken) {
    overrides[bodySizeToken.cssVar] = (Number(bodySizeToken.defaultValue) * profile.bodyScale).toFixed(3)
  }
  if (displaySizeToken) {
    overrides[displaySizeToken.cssVar] = (Number(displaySizeToken.defaultValue) * profile.displayScale).toFixed(3)
  }

  return { name: profile.name, overrides }
}

function pickAlternativeFontPairing(currentIndex: number): number | null {
  if (FONT_PAIRINGS.length === 0) return null
  const alternatives = FONT_PAIRINGS.map((_, index) => index).filter((index) => index !== currentIndex)
  return pickRandom(alternatives.length > 0 ? alternatives : [0])
}

export function createRandomStateVariation(
  getToken: (cssVar: string) => string,
): RandomTokenVariation {
  const profile = pickAlternativeProfile(STATE_PROFILES, getToken)
  return { label: profile.name, overrides: profile.overrides }
}

export function createRandomThemeVariation({
  getToken,
  bodyFontCssVar,
  displayFontCssVar,
  currentFontPairingIndex,
}: RandomThemeOptions): RandomThemeVariation {
  const surfaceProfile = pickAlternativeProfile(SURFACE_PROFILES, getToken)
  const colorVariation = createRandomColorVariation({
    background: surfaceProfile.overrides[roles.background] ?? getToken(roles.background),
  })
  const shapeProfile = pickAlternativeProfile(SHAPE_PROFILES, getToken)
  const borderProfile = pickAlternativeProfile(BORDER_PROFILES, getToken)
  const stateProfile = pickAlternativeProfile(STATE_PROFILES, getToken)
  const effectProfile = pickAlternativeProfile(EFFECT_PROFILES, getToken)
  const typeScaleProfile = createTypeScaleProfile()
  const fontPairingIndex = pickAlternativeFontPairing(currentFontPairingIndex)
  const fontOverrides: ThemeOverrides = {}

  if (fontPairingIndex !== null && bodyFontCssVar && displayFontCssVar) {
    const pairing = FONT_PAIRINGS[fontPairingIndex]
    fontOverrides[bodyFontCssVar] = pairing.body
    fontOverrides[displayFontCssVar] = pairing.display
  }

  return {
    label: [colorVariation.label, surfaceProfile.name, shapeProfile.name, stateProfile.name, effectProfile.name].join(' · '),
    fontPairingIndex,
    overrides: {
      ...colorVariation.overrides,
      ...surfaceProfile.overrides,
      ...fontOverrides,
      ...typeScaleProfile.overrides,
      ...shapeProfile.overrides,
      ...borderProfile.overrides,
      ...stateProfile.overrides,
      ...effectProfile.overrides,
    },
  }
}
