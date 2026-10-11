/** Token registry generated for the host project during Theme Editor injection. */

export type ThemeTokenCategory =
  | 'color'
  | 'surface'
  | 'state'
  | 'font'
  | 'font-size'
  | 'radius'
  | 'spacing'
  | 'border'
  | 'shadow'
  | 'motion'

export type FontFamilyCategory = 'sans' | 'serif' | 'display' | 'mono' | 'system'

interface ThemeRangeConfig {
  min: number
  max: number
  step: number
  unit: string
}

export interface ThemeToken {
  cssVar: string
  label: string
  defaultValue: string
  category: ThemeTokenCategory
  control: 'color' | 'css' | 'font' | 'font-size' | 'range'
  description?: string
  range?: ThemeRangeConfig
  /** Links font-family and optical-size tokens without assuming project-specific role names. */
  fontRole?: string
  /** Limits the dropdown while arbitrary typed Google Font names remain available. */
  fontCategories?: FontFamilyCategory[]
  /** Adds host-provided local or bundled font stacks to this role. */
  fontOptions?: string[]
  /** Backward compatibility for installations created before configurable font roles. */
  role?: 'body' | 'display'
}

export const THEME_TOKENS: ThemeToken[] = [
  { cssVar: '--primary', label: 'Primary accent', defaultValue: '#6366F1', category: 'color', control: 'color' },
  { cssVar: '--theme-accent-text', label: 'Accent text', defaultValue: '#A5B4FC', category: 'color', control: 'color' },
  { cssVar: '--primary-foreground', label: 'Accent foreground', defaultValue: '#FFFFFF', category: 'color', control: 'color' },
  {
    cssVar: '--theme-accent-container',
    label: 'Accent container',
    defaultValue: 'color-mix(in srgb, var(--primary) 18%, var(--background))',
    category: 'color',
    control: 'css',
    description: 'A soft accent-family surface for selected badges, tags, and panels.',
  },
  {
    cssVar: '--theme-accent-hover',
    label: 'Accent hover',
    defaultValue: 'color-mix(in srgb, var(--primary) 86%, var(--foreground))',
    category: 'color',
    control: 'css',
    description: 'The interactive shade used when a filled accent control is hovered.',
  },
  { cssVar: '--background', label: 'Page surface', defaultValue: '#0A0A0B', category: 'surface', control: 'color' },
  { cssVar: '--card', label: 'Panel surface', defaultValue: '#111113', category: 'surface', control: 'color' },
  { cssVar: '--secondary', label: 'Input surface', defaultValue: '#18181B', category: 'surface', control: 'color' },
  { cssVar: '--foreground', label: 'Primary text', defaultValue: '#F4F4F5', category: 'surface', control: 'color' },
  {
    cssVar: '--theme-hover',
    label: 'Hover surface',
    defaultValue: 'rgba(244, 244, 245, 0.06)',
    category: 'state',
    control: 'css',
    description: 'Accepts any valid CSS color, including rgba() and color-mix().',
  },
  {
    cssVar: '--theme-active',
    label: 'Active surface',
    defaultValue: 'rgba(244, 244, 245, 0.1)',
    category: 'state',
    control: 'css',
    description: 'Used for selected and pressed surfaces.',
  },
  {
    cssVar: '--font-sans',
    label: 'Interface font',
    defaultValue: "'Inter', system-ui, sans-serif",
    category: 'font',
    control: 'font',
    fontRole: 'interface',
    fontCategories: ['sans', 'mono', 'system'],
  },
  {
    cssVar: '--font-heading',
    label: 'Display font',
    defaultValue: "'Space Grotesk', system-ui, sans-serif",
    category: 'font',
    control: 'font',
    fontRole: 'display',
    fontCategories: ['display', 'serif', 'sans', 'system'],
  },
  {
    cssVar: '--font-body-size-adjust',
    label: 'Interface size',
    defaultValue: '0.520',
    category: 'font-size',
    control: 'font-size',
    fontRole: 'interface',
  },
  {
    cssVar: '--font-display-size-adjust',
    label: 'Display size',
    defaultValue: '0.520',
    category: 'font-size',
    control: 'font-size',
    fontRole: 'display',
  },
  { cssVar: '--radius-sm', label: 'Small radius', defaultValue: '4px', category: 'radius', control: 'range', range: { min: 0, max: 20, step: 1, unit: 'px' } },
  { cssVar: '--radius-md', label: 'Medium radius', defaultValue: '6px', category: 'radius', control: 'range', range: { min: 0, max: 24, step: 1, unit: 'px' } },
  { cssVar: '--radius', label: 'Base radius', defaultValue: '8px', category: 'radius', control: 'range', range: { min: 0, max: 28, step: 1, unit: 'px' } },
  { cssVar: '--radius-lg', label: 'Large radius', defaultValue: '10px', category: 'radius', control: 'range', range: { min: 0, max: 32, step: 1, unit: 'px' } },
  {
    cssVar: '--control-height',
    label: 'Control height',
    defaultValue: '34px',
    category: 'spacing',
    control: 'range',
    range: { min: 28, max: 48, step: 2, unit: 'px' },
  },
  { cssVar: '--border', label: 'Subtle border', defaultValue: 'rgba(244, 244, 245, 0.08)', category: 'border', control: 'css' },
  { cssVar: '--input', label: 'Medium border', defaultValue: 'rgba(244, 244, 245, 0.14)', category: 'border', control: 'css' },
  { cssVar: '--ring', label: 'Strong border', defaultValue: 'rgba(244, 244, 245, 0.24)', category: 'border', control: 'css' },
  { cssVar: '--shadow-theme', label: 'Ambient shadow', defaultValue: 'rgba(0, 0, 0, 0.5)', category: 'shadow', control: 'css' },
  { cssVar: '--shadow-heavy', label: 'Heavy shadow', defaultValue: 'rgba(0, 0, 0, 0.7)', category: 'shadow', control: 'css' },
  { cssVar: '--duration-micro', label: 'Micro duration', defaultValue: '140ms', category: 'motion', control: 'range', range: { min: 0, max: 400, step: 20, unit: 'ms' } },
  { cssVar: '--duration-ui', label: 'UI duration', defaultValue: '220ms', category: 'motion', control: 'range', range: { min: 0, max: 800, step: 20, unit: 'ms' } },
  { cssVar: '--motion-y-sm', label: 'Movement distance', defaultValue: '6px', category: 'motion', control: 'range', range: { min: 0, max: 24, step: 1, unit: 'px' } },
]

export function getTokensByCategory(category: ThemeTokenCategory): ThemeToken[] {
  return THEME_TOKENS.filter((token) => token.category === category)
}

export function getTokenDefault(cssVar: string): string | undefined {
  return THEME_TOKENS.find((token) => token.cssVar === cssVar)?.defaultValue
}

export function getFontRole(token: ThemeToken): string | undefined {
  return token.fontRole ?? token.role
}
