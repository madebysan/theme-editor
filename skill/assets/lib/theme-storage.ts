/** localStorage CRUD for active theme overrides and one comparison checkpoint. */

import { THEME_EDITOR_CONFIG } from './theme-config'

export type ThemeOverrides = Record<string, string>

export function parseThemeOverrides(value: unknown): ThemeOverrides | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return null
  }

  const entries = Object.entries(value)
  const hasOnlyThemeTokens = entries.every(
    ([cssVar, tokenValue]) => cssVar.startsWith('--') && typeof tokenValue === 'string',
  )

  return hasOnlyThemeTokens ? Object.fromEntries(entries) : null
}

export function saveThemeOverrides(overrides: ThemeOverrides): void {
  try {
    if (Object.keys(overrides).length === 0) {
      localStorage.removeItem(THEME_EDITOR_CONFIG.storageKey)
    } else {
      localStorage.setItem(THEME_EDITOR_CONFIG.storageKey, JSON.stringify(overrides))
    }
  } catch {
    // localStorage might be full or disabled — silently fail
  }
}

export function loadThemeOverrides(): ThemeOverrides {
  try {
    const data = localStorage.getItem(THEME_EDITOR_CONFIG.storageKey)
    if (data) {
      return parseThemeOverrides(JSON.parse(data)) ?? {}
    }
  } catch {
    // Corrupted data — silently fail
  }
  return {}
}

export function saveThemeSnapshot(overrides: ThemeOverrides): boolean {
  try {
    localStorage.setItem(THEME_EDITOR_CONFIG.snapshotKey, JSON.stringify(overrides))
    return true
  } catch {
    return false
  }
}

export function loadThemeSnapshot(): ThemeOverrides | null {
  try {
    const data = localStorage.getItem(THEME_EDITOR_CONFIG.snapshotKey)
    if (data !== null) {
      return parseThemeOverrides(JSON.parse(data))
    }
  } catch {
    // A corrupted snapshot is treated as unavailable.
  }
  return null
}
