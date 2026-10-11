/** Host-specific adapter for the reusable Theme Editor runtime. */

export interface ThemeTokenRoles {
  accent: string
  accentText: string
  accentInk: string
  accentContainer: string
  accentHover: string
  background: string
  panelSurface: string
  inputSurface: string
  text: string
  hoverSurface: string
  activeSurface: string
  radiusSmall: string
  radiusMedium: string
  radiusBase: string
  radiusLarge: string
  controlHeight: string
  borderSubtle: string
  borderMedium: string
  borderStrong: string
  shadow: string
  shadowHeavy: string
  durationMicro: string
  durationUi: string
  motionDistance: string
}

export type ThemeTokenRole = keyof ThemeTokenRoles
export type ThemeAppearance = 'light' | 'dark'
export type ThemeAppearancePreference = ThemeAppearance | 'auto'

export const THEME_EDITOR_CONFIG = {
  creditsUrl: 'https://santiagoalonso.com',
  storageKey: 'theme-editor-overrides-v3',
  snapshotKey: 'theme-editor-snapshot-v2',
  appearance: 'auto' as ThemeAppearancePreference,
  roles: {
    accent: '--primary',
    accentText: '--theme-accent-text',
    accentInk: '--primary-foreground',
    accentContainer: '--theme-accent-container',
    accentHover: '--theme-accent-hover',
    background: '--background',
    panelSurface: '--card',
    inputSurface: '--secondary',
    text: '--foreground',
    hoverSurface: '--theme-hover',
    activeSurface: '--theme-active',
    radiusSmall: '--radius-sm',
    radiusMedium: '--radius-md',
    radiusBase: '--radius',
    radiusLarge: '--radius-lg',
    controlHeight: '--control-height',
    borderSubtle: '--border',
    borderMedium: '--input',
    borderStrong: '--ring',
    shadow: '--shadow-theme',
    shadowHeavy: '--shadow-heavy',
    durationMicro: '--duration-micro',
    durationUi: '--duration-ui',
    motionDistance: '--motion-y-sm',
  } satisfies ThemeTokenRoles,
  fontFamilyLabels: {} as Record<string, string>,
}

export function createRoleOverrides(
  values: Partial<Record<ThemeTokenRole, string>>,
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(values).map(([role, value]) => [
      THEME_EDITOR_CONFIG.roles[role as ThemeTokenRole],
      value,
    ]),
  )
}
