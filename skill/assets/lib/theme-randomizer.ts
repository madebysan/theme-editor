import { getTokensByCategory } from './theme-defaults'
import { THEME_EDITOR_CONFIG, createRoleOverrides } from './theme-config'
import type { ThemeAppearance } from './theme-config'
import {
  getCompatibleFontSets,
  getFontFamilyOptions,
  getFontSetOverrides,
} from './theme-presets'
import type { ThemeOverrides } from './theme-storage'

const { roles } = THEME_EDITOR_CONFIG

interface ThemeProfile {
  name: string
  overrides: ThemeOverrides
}

interface RandomThemeOptions {
  getToken: (cssVar: string) => string
  currentFontSetIndex: number
  appearance?: ThemeAppearance
}

export interface RandomThemeVariation {
  label: string
  fontSetIndex: number | null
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

const SURFACE_PROFILES: Record<ThemeAppearance, ThemeProfile[]> = {
  light: [
    {
      name: 'Warm paper',
      overrides: {
        [roles.background]: '#FFFDF8',
        [roles.panelSurface]: '#FBF7EF',
        [roles.inputSurface]: '#F4EFE6',
        [roles.text]: '#211F1B',
      },
    },
    {
      name: 'Soft pearl',
      overrides: {
        [roles.background]: '#FCFCFA',
        [roles.panelSurface]: '#F5F6F3',
        [roles.inputSurface]: '#EBEEEA',
        [roles.text]: '#1D2420',
      },
    },
    {
      name: 'Cool daylight',
      overrides: {
        [roles.background]: '#F8FAFD',
        [roles.panelSurface]: '#EFF4F8',
        [roles.inputSurface]: '#E5EDF3',
        [roles.text]: '#17212B',
      },
    },
    {
      name: 'Blush paper',
      overrides: {
        [roles.background]: '#FFF9F7',
        [roles.panelSurface]: '#FAF0ED',
        [roles.inputSurface]: '#F3E5E1',
        [roles.text]: '#2B1C1A',
      },
    },
    {
      name: 'Sage paper',
      overrides: {
        [roles.background]: '#FAFCF8',
        [roles.panelSurface]: '#F0F5EC',
        [roles.inputSurface]: '#E5EDE0',
        [roles.text]: '#1C261B',
      },
    },
    {
      name: 'Lavender paper',
      overrides: {
        [roles.background]: '#FCFAFF',
        [roles.panelSurface]: '#F4F0FA',
        [roles.inputSurface]: '#EAE4F2',
        [roles.text]: '#241C2B',
      },
    },
  ],
  dark: [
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
  ],
}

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

const BORDER_PROFILES: Record<ThemeAppearance, ThemeProfile[]> = {
  light: [
    {
      name: 'Hairline',
      overrides: {
        [roles.borderSubtle]: 'rgba(33, 31, 27, 0.07)',
        [roles.borderMedium]: 'rgba(33, 31, 27, 0.12)',
        [roles.borderStrong]: 'rgba(33, 31, 27, 0.2)',
      },
    },
    {
      name: 'Crisp',
      overrides: {
        [roles.borderSubtle]: 'rgba(33, 31, 27, 0.12)',
        [roles.borderMedium]: 'rgba(33, 31, 27, 0.2)',
        [roles.borderStrong]: 'rgba(33, 31, 27, 0.32)',
      },
    },
    {
      name: 'Accent edge',
      overrides: {
        [roles.borderSubtle]: `color-mix(in srgb, var(${roles.accent}) 12%, transparent)`,
        [roles.borderMedium]: `color-mix(in srgb, var(${roles.accent}) 22%, transparent)`,
        [roles.borderStrong]: `color-mix(in srgb, var(${roles.accent}) 38%, transparent)`,
      },
    },
    {
      name: 'Cool line',
      overrides: {
        [roles.borderSubtle]: 'rgba(44, 62, 86, 0.08)',
        [roles.borderMedium]: 'rgba(44, 62, 86, 0.15)',
        [roles.borderStrong]: 'rgba(44, 62, 86, 0.26)',
      },
    },
  ],
  dark: [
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
  ],
}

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

const DARK_EFFECT_PROFILES: ThemeProfile[] = [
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

const LIGHT_EFFECT_PROFILES: ThemeProfile[] = DARK_EFFECT_PROFILES.map((profile, index) => ({
  ...profile,
  overrides: {
    ...profile.overrides,
    [roles.shadow]: ['rgba(45, 37, 29, 0.1)', 'rgba(45, 37, 29, 0.08)', 'rgba(45, 37, 29, 0.16)', 'rgba(45, 37, 29, 0.13)'][index],
    [roles.shadowHeavy]: ['rgba(45, 37, 29, 0.18)', 'rgba(45, 37, 29, 0.14)', 'rgba(45, 37, 29, 0.28)', 'rgba(45, 37, 29, 0.23)'][index],
  },
}))

const EFFECT_PROFILES: Record<ThemeAppearance, ThemeProfile[]> = {
  light: LIGHT_EFFECT_PROFILES,
  dark: DARK_EFFECT_PROFILES,
}

const TYPE_SCALE_PROFILES = [
  { name: 'Compact type', scale: 0.9 },
  { name: 'Tight type', scale: 0.95 },
  { name: 'Airy type', scale: 1.05 },
  { name: 'Expanded type', scale: 1.15 },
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

function rgbToHsl([red, green, blue]: [number, number, number]): [number, number, number] {
  const [r, g, b] = [red / 255, green / 255, blue / 255]
  const maximum = Math.max(r, g, b)
  const minimum = Math.min(r, g, b)
  const lightness = (maximum + minimum) / 2
  const delta = maximum - minimum
  if (delta === 0) return [0, 0, lightness * 100]

  const saturation = delta / (1 - Math.abs(2 * lightness - 1))
  const hueSegment = maximum === r
    ? ((g - b) / delta) % 6
    : maximum === g
      ? (b - r) / delta + 2
      : (r - g) / delta + 4
  return [(hueSegment * 60 + 360) % 360, saturation * 100, lightness * 100]
}

function rgbToHex([red, green, blue]: [number, number, number]): string {
  return `#${[red, green, blue]
    .map((channel) => channel.toString(16).padStart(2, '0'))
    .join('')}`.toUpperCase()
}

function mixRgb(
  foreground: [number, number, number],
  background: [number, number, number],
  foregroundWeight: number,
): [number, number, number] {
  return foreground.map((channel, index) => (
    Math.round(channel * foregroundWeight + background[index] * (1 - foregroundWeight))
  )) as [number, number, number]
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

function parseCssColor(value: string): [number, number, number] | null {
  const normalizedValue = value.trim()
  const hexMatch = normalizedValue.match(/^#([\da-f]{3}|[\da-f]{6})$/i)
  if (hexMatch) {
    const hex = hexMatch[1].length === 3
      ? hexMatch[1].split('').map((character) => character.repeat(2)).join('')
      : hexMatch[1]
    return [
      Number.parseInt(hex.slice(0, 2), 16),
      Number.parseInt(hex.slice(2, 4), 16),
      Number.parseInt(hex.slice(4, 6), 16),
    ]
  }

  const rgbMatch = normalizedValue.match(/^rgba?\((.+)\)$/i)
  if (!rgbMatch) return null
  const channels = rgbMatch[1].split(/[,\s/]+/).filter(Boolean).slice(0, 3)
  if (channels.length !== 3) return null

  const parsedChannels = channels.map((channel) => {
    const numericValue = Number.parseFloat(channel)
    if (!Number.isFinite(numericValue)) return Number.NaN
    return channel.endsWith('%') ? Math.round(numericValue * 2.55) : Math.round(numericValue)
  })
  if (parsedChannels.some((channel) => Number.isNaN(channel))) return null
  return parsedChannels.map((channel) => Math.min(255, Math.max(0, channel))) as [number, number, number]
}

export function inferThemeAppearance(background: string, text = ''): ThemeAppearance {
  const backgroundRgb = parseCssColor(background)
  const textRgb = parseCssColor(text)

  if (backgroundRgb && textRgb) {
    return getRelativeLuminance(backgroundRgb) >= getRelativeLuminance(textRgb) ? 'light' : 'dark'
  }
  if (backgroundRgb) {
    return getRelativeLuminance(backgroundRgb) >= 0.35 ? 'light' : 'dark'
  }
  return 'dark'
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
  const backgroundRgb = parseCssColor(background) ?? [10, 10, 11]
  const lightTextRgb = hslToRgb(hue, Math.min(saturation, 82), 78)
  const darkTextRgb = hslToRgb(hue, Math.min(saturation, 82), 28)
  const accentText = getContrastRatio(lightTextRgb, backgroundRgb) >= getContrastRatio(darkTextRgb, backgroundRgb)
    ? rgbToHex(lightTextRgb)
    : rgbToHex(darkTextRgb)
  const accentInk = getContrastingInk(rgb)
  const accentInkRgb = parseCssColor(accentInk) ?? [255, 255, 255]
  const lighterHoverRgb = mixRgb(rgb, [255, 255, 255], 0.86)
  const darkerHoverRgb = mixRgb(rgb, [0, 0, 0], 0.86)
  const accentHoverRgb = getContrastRatio(lighterHoverRgb, accentInkRgb) >= getContrastRatio(darkerHoverRgb, accentInkRgb)
    ? lighterHoverRgb
    : darkerHoverRgb
  const isLightBackground = getRelativeLuminance(backgroundRgb) >= 0.35
  const accentContainerRgb = mixRgb(rgb, backgroundRgb, isLightBackground ? 0.14 : 0.22)

  return {
    label: `${profile.name} ${accent}`,
    overrides: createRoleOverrides({
      accent,
      accentText,
      accentInk,
      accentContainer: rgbToHex(accentContainerRgb),
      accentHover: rgbToHex(accentHoverRgb),
    }),
  }
}

const READABLE_TEXT_CONTRAST = 4.5

export interface PresetPage {
  appearance: ThemeAppearance
  /** The page color as the browser resolves it, in hex or rgb(). */
  background: string
}

/**
 * Accent-colored text in the accent's own hue that reads on the given page color.
 * Starts where Shuffle does (dark on light pages, light on dark ones) and moves
 * further from the page until it reaches AA contrast for body text.
 */
export function createReadableAccentText(accent: string, page: PresetPage): string | null {
  const accentRgb = parseCssColor(accent)
  if (!accentRgb) return null

  const pageIsLight = page.appearance === 'light'
  const backgroundRgb = parseCssColor(page.background) ?? (pageIsLight ? [255, 255, 255] : [10, 10, 11])
  const [hue, saturation] = rgbToHsl(accentRgb)
  const cappedSaturation = Math.min(saturation, 82)
  let lightness = pageIsLight ? 28 : 78
  let text = hslToRgb(hue, cappedSaturation, lightness)

  while (
    getContrastRatio(text, backgroundRgb as [number, number, number]) < READABLE_TEXT_CONTRAST
    && lightness > 6
    && lightness < 96
  ) {
    lightness += pageIsLight ? -2 : 2
    text = hslToRgb(hue, cappedSaturation, lightness)
  }
  return rgbToHex(text)
}

/**
 * The curated directions carry accent text chosen for dark pages. On a light page
 * that text disappears, so the parts that depend on the page are worked out again:
 * accent text from the page color, and a lighter container mix.
 */
export function adaptPresetToPage(overrides: ThemeOverrides, page: PresetPage): ThemeOverrides {
  const accent = overrides[roles.accent]
  if (page.appearance !== 'light' || !accent) return overrides

  const accentText = createReadableAccentText(accent, page)
  return {
    ...overrides,
    ...(accentText ? { [roles.accentText]: accentText } : {}),
    [roles.accentContainer]: `color-mix(in srgb, var(${roles.accent}) 14%, var(${roles.background}))`,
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
  const overrides = Object.fromEntries(getTokensByCategory('font-size').flatMap((token) => {
    const defaultValue = Number(token.defaultValue)
    return Number.isFinite(defaultValue)
      ? [[token.cssVar, (defaultValue * profile.scale).toFixed(3)]]
      : []
  }))

  return { name: profile.name, overrides }
}

function pickAlternativeFontSet(fontSetCount: number, currentIndex: number): number | null {
  if (fontSetCount === 0) return null
  const alternatives = Array.from({ length: fontSetCount }, (_, index) => index)
    .filter((index) => index !== currentIndex)
  return pickRandom(alternatives.length > 0 ? alternatives : [0])
}

function createRandomFontOverrides(
  getToken: (cssVar: string) => string,
  currentFontSetIndex: number,
): { fontSetIndex: number | null; overrides: ThemeOverrides } {
  const fontTokens = getTokensByCategory('font')
  const compatibleFontSets = getCompatibleFontSets(fontTokens)
  const fontSetIndex = pickAlternativeFontSet(compatibleFontSets.length, currentFontSetIndex)

  if (fontSetIndex !== null) {
    return {
      fontSetIndex,
      overrides: getFontSetOverrides(compatibleFontSets[fontSetIndex], fontTokens),
    }
  }

  const overrides = Object.fromEntries(fontTokens.flatMap((token) => {
    const currentValue = getToken(token.cssVar)
    const alternatives = getFontFamilyOptions(token).filter((value) => value !== currentValue)
    const nextValue = alternatives.length > 0 ? pickRandom(alternatives) : currentValue
    return nextValue ? [[token.cssVar, nextValue]] : []
  }))

  return { fontSetIndex: null, overrides }
}

export function createRandomStateVariation(
  getToken: (cssVar: string) => string,
): RandomTokenVariation {
  const profile = pickAlternativeProfile(STATE_PROFILES, getToken)
  return { label: profile.name, overrides: profile.overrides }
}

export function createRandomThemeVariation({
  getToken,
  currentFontSetIndex,
  appearance = inferThemeAppearance(getToken(roles.background), getToken(roles.text)),
}: RandomThemeOptions): RandomThemeVariation {
  const surfaceProfile = pickAlternativeProfile(SURFACE_PROFILES[appearance], getToken)
  const colorVariation = createRandomColorVariation({
    background: surfaceProfile.overrides[roles.background] ?? getToken(roles.background),
  })
  const shapeProfile = pickAlternativeProfile(SHAPE_PROFILES, getToken)
  const borderProfile = pickAlternativeProfile(BORDER_PROFILES[appearance], getToken)
  const stateProfile = pickAlternativeProfile(STATE_PROFILES, getToken)
  const effectProfile = pickAlternativeProfile(EFFECT_PROFILES[appearance], getToken)
  const typeScaleProfile = createTypeScaleProfile()
  const fontVariation = createRandomFontOverrides(getToken, currentFontSetIndex)

  return {
    label: [colorVariation.label, surfaceProfile.name, shapeProfile.name, stateProfile.name, effectProfile.name].join(' · '),
    fontSetIndex: fontVariation.fontSetIndex,
    overrides: {
      ...colorVariation.overrides,
      ...surfaceProfile.overrides,
      ...fontVariation.overrides,
      ...typeScaleProfile.overrides,
      ...shapeProfile.overrides,
      ...borderProfile.overrides,
      ...stateProfile.overrides,
      ...effectProfile.overrides,
    },
  }
}
