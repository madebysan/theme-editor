/** Functions to set/remove CSS custom properties on document.documentElement. */

import type { ThemeOverrides } from './theme-storage'

export function applyThemeOverrides(overrides: ThemeOverrides): void {
  const root = document.documentElement
  for (const [cssVar, value] of Object.entries(overrides)) {
    root.style.setProperty(cssVar, value)
  }
}

export function removeThemeOverride(cssVar: string): void {
  document.documentElement.style.removeProperty(cssVar)
}
