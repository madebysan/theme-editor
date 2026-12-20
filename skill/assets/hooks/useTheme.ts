import { useReducer, useEffect, useRef, useCallback, useState } from 'react'
import { THEME_TOKENS, getTokenDefault } from '../lib/theme-defaults'
import {
  saveThemeOverrides,
  saveThemeSnapshot,
  loadThemeOverrides,
  loadThemeSnapshot,
  parseThemeOverrides,
  type ThemeOverrides,
} from '../lib/theme-storage'
import { applyThemeOverrides, removeThemeOverride } from '../lib/theme-apply'

const MAX_HISTORY = 50
/** Changes to one token that arrive this close together are one drag or one typed value. */
const COALESCE_WINDOW_MS = 800

export type ThemeState = {
  overrides: ThemeOverrides
  past: ThemeOverrides[]
  future: ThemeOverrides[]
  /** The token last edited through a continuous control, and when. */
  lastChange: { cssVar: string; at: number } | null
}

export type ThemeAction =
  | { type: 'SET_TOKEN'; cssVar: string; value: string; at: number }
  | { type: 'RESET_TOKEN'; cssVar: string }
  | { type: 'RESET_ALL' }
  | { type: 'IMPORT'; overrides: ThemeOverrides }
  | { type: 'RESTORE'; overrides: ThemeOverrides }
  | { type: 'BATCH_SET'; tokens: Record<string, string> }
  | { type: 'UNDO' }
  | { type: 'REDO' }

function pushHistory(past: ThemeOverrides[], current: ThemeOverrides): ThemeOverrides[] {
  return [...past.slice(-(MAX_HISTORY - 1)), current]
}

const NON_TEXT_INPUT_TYPES = new Set(['range', 'color', 'checkbox', 'radio', 'button', 'submit', 'reset', 'file'])

/** True where the browser's own text undo should win. Sliders and color pickers do not count. */
function isTextEditingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  if (target.isContentEditable || target instanceof HTMLTextAreaElement) return true
  return target instanceof HTMLInputElement && !NON_TEXT_INPUT_TYPES.has(target.type)
}

export function createThemeState(overrides: ThemeOverrides = {}): ThemeState {
  return { overrides, past: [], future: [], lastChange: null }
}

export function themeReducer(state: ThemeState, action: ThemeAction): ThemeState {
  switch (action.type) {
    case 'SET_TOKEN': {
      const defaultVal = getTokenDefault(action.cssVar)
      const newOverrides = { ...state.overrides }
      if (action.value === defaultVal) {
        delete newOverrides[action.cssVar]
      } else {
        newOverrides[action.cssVar] = action.value
      }
      // A slider drag or a color-picker drag sends many values; keep them as one undo step.
      const continuesLastChange = state.lastChange !== null
        && state.lastChange.cssVar === action.cssVar
        && action.at - state.lastChange.at <= COALESCE_WINDOW_MS
      return {
        overrides: newOverrides,
        past: continuesLastChange ? state.past : pushHistory(state.past, state.overrides),
        future: [],
        lastChange: { cssVar: action.cssVar, at: action.at },
      }
    }

    case 'RESET_TOKEN': {
      const newOverrides = { ...state.overrides }
      delete newOverrides[action.cssVar]
      return {
        overrides: newOverrides,
        past: pushHistory(state.past, state.overrides),
        future: [],
        lastChange: null,
      }
    }

    case 'RESET_ALL':
      return {
        overrides: {},
        past: pushHistory(state.past, state.overrides),
        future: [],
        lastChange: null,
      }

    case 'IMPORT':
      return {
        overrides: action.overrides,
        past: pushHistory(state.past, state.overrides),
        future: [],
        lastChange: null,
      }

    case 'RESTORE':
      return createThemeState(action.overrides)

    case 'BATCH_SET': {
      const newOverrides = { ...state.overrides }
      for (const [cssVar, value] of Object.entries(action.tokens)) {
        const defaultVal = getTokenDefault(cssVar)
        if (value === defaultVal) {
          delete newOverrides[cssVar]
        } else {
          newOverrides[cssVar] = value
        }
      }
      return {
        overrides: newOverrides,
        past: pushHistory(state.past, state.overrides),
        future: [],
        lastChange: null,
      }
    }

    case 'UNDO': {
      if (state.past.length === 0) return state
      const previous = state.past[state.past.length - 1]
      return {
        overrides: previous,
        past: state.past.slice(0, -1),
        future: [state.overrides, ...state.future],
        lastChange: null,
      }
    }

    case 'REDO': {
      if (state.future.length === 0) return state
      const next = state.future[0]
      return {
        overrides: next,
        past: [...state.past, state.overrides],
        future: state.future.slice(1),
        lastChange: null,
      }
    }

    default:
      return state
  }
}

interface UseThemeOptions {
  /** Undo and redo shortcuts apply only while this is true, normally while the editor is open. */
  shortcutsEnabled?: boolean
}

export function useTheme({ shortcutsEnabled = true }: UseThemeOptions = {}) {
  const [state, dispatch] = useReducer(themeReducer, undefined, () => createThemeState())
  const [isPreviewingDefaults, setIsPreviewingDefaults] = useState(false)

  const [saveFailed, setSaveFailed] = useState(false)
  const stored = useRef(state.overrides)
  const previousAppliedOverridesRef = useRef<ThemeOverrides>(state.overrides)

  // Defer localStorage access until after mount so server and first client render match.
  useEffect(() => {
    const storedOverrides = loadThemeOverrides()
    if (Object.keys(storedOverrides).length > 0) {
      stored.current = storedOverrides
      dispatch({ type: 'RESTORE', overrides: storedOverrides })
    }
  }, [])

  // Apply overrides to DOM whenever they change — also remove stale properties
  useEffect(() => {
    const appliedOverrides = isPreviewingDefaults ? {} : state.overrides
    const prevKeys = Object.keys(previousAppliedOverridesRef.current)
    const curKeys = new Set(Object.keys(appliedOverrides))
    for (const key of prevKeys) {
      if (!curKeys.has(key)) {
        removeThemeOverride(key)
      }
    }
    applyThemeOverrides(appliedOverrides)
    previousAppliedOverridesRef.current = appliedOverrides
  }, [isPreviewingDefaults, state.overrides])

  const retrySave = useCallback(() => {
    const saved = saveThemeOverrides(state.overrides)
    if (saved) stored.current = state.overrides
    setSaveFailed(!saved)
  }, [state.overrides])

  useEffect(() => {
    if (stored.current === state.overrides) {
      // Undo can return to the last persisted state after a failed write.
      setSaveFailed(false)
      return
    }
    const timeout = setTimeout(retrySave, 300)
    return () => clearTimeout(timeout)
  }, [state.overrides, retrySave])

  // Keyboard shortcuts: Cmd+Z = undo, Cmd+Shift+Z = redo
  useEffect(() => {
    if (!shortcutsEnabled) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isTextEditingTarget(e.target)) return
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        setIsPreviewingDefaults(false)
        if (e.shiftKey) {
          e.preventDefault()
          dispatch({ type: 'REDO' })
        } else {
          e.preventDefault()
          dispatch({ type: 'UNDO' })
        }
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [shortcutsEnabled])

  const getToken = useCallback((cssVar: string): string => {
    return state.overrides[cssVar] ?? getTokenDefault(cssVar) ?? ''
  }, [state.overrides])

  const setToken = useCallback((cssVar: string, value: string) => {
    setIsPreviewingDefaults(false)
    dispatch({ type: 'SET_TOKEN', cssVar, value, at: Date.now() })
  }, [])

  const resetToken = useCallback((cssVar: string) => {
    setIsPreviewingDefaults(false)
    dispatch({ type: 'RESET_TOKEN', cssVar })
  }, [])

  const resetAll = useCallback(() => {
    setIsPreviewingDefaults(false)
    dispatch({ type: 'RESET_ALL' })
  }, [])

  const isModified = useCallback((cssVar: string): boolean => {
    return cssVar in state.overrides
  }, [state.overrides])

  const hasAnyModification = Object.keys(state.overrides).length > 0

  const batchSetTokens = useCallback((tokens: Record<string, string>) => {
    setIsPreviewingDefaults(false)
    dispatch({ type: 'BATCH_SET', tokens })
  }, [])

  const applyPreset = useCallback((presetOverrides: ThemeOverrides, managedCssVars: string[]) => {
    const nextTokens: ThemeOverrides = {}
    for (const cssVar of managedCssVars) {
      const value = presetOverrides[cssVar] ?? getTokenDefault(cssVar)
      if (value !== undefined) {
        nextTokens[cssVar] = value
      }
    }

    setIsPreviewingDefaults(false)
    dispatch({ type: 'BATCH_SET', tokens: nextTokens })
  }, [])

  const undo = useCallback(() => {
    setIsPreviewingDefaults(false)
    dispatch({ type: 'UNDO' })
  }, [])

  const redo = useCallback(() => {
    setIsPreviewingDefaults(false)
    dispatch({ type: 'REDO' })
  }, [])

  const canUndo = state.past.length > 0
  const canRedo = state.future.length > 0

  const exportAsCSS = useCallback((): string => {
    const lines = [':root {']
    for (const token of THEME_TOKENS) {
      const value = state.overrides[token.cssVar] ?? token.defaultValue
      lines.push(`  ${token.cssVar}: ${value};`)
    }
    lines.push('}')
    return lines.join('\n')
  }, [state.overrides])

  const exportAsJSON = useCallback((): string => {
    const obj: Record<string, string> = {}
    for (const token of THEME_TOKENS) {
      obj[token.cssVar] = state.overrides[token.cssVar] ?? token.defaultValue
    }
    return JSON.stringify(obj, null, 2)
  }, [state.overrides])

  const exportOverridesAsJSON = useCallback((): string => {
    return JSON.stringify(state.overrides, null, 2)
  }, [state.overrides])

  const importFromJSON = useCallback((json: string): boolean => {
    try {
      const parsed = parseThemeOverrides(JSON.parse(json))
      if (!parsed) return false

      const validOverrides: ThemeOverrides = {}
      for (const token of THEME_TOKENS) {
        if (token.cssVar in parsed && parsed[token.cssVar] !== token.defaultValue) {
          validOverrides[token.cssVar] = parsed[token.cssVar]
        }
      }
      setIsPreviewingDefaults(false)
      dispatch({ type: 'IMPORT', overrides: validOverrides })
      return true
    } catch {
      return false
    }
  }, [])

  const togglePreviewDefaults = useCallback(() => {
    setIsPreviewingDefaults((isPreviewing) => !isPreviewing)
  }, [])

  const saveSnapshot = useCallback((): boolean => {
    return saveThemeSnapshot(state.overrides)
  }, [state.overrides])

  const hasSnapshot = useCallback((): boolean => {
    return loadThemeSnapshot() !== null
  }, [])

  const restoreSnapshot = useCallback((): boolean => {
    const snapshot = loadThemeSnapshot()
    if (snapshot === null) return false

    setIsPreviewingDefaults(false)
    dispatch({ type: 'IMPORT', overrides: snapshot })
    return true
  }, [])

  return {
    getToken,
    setToken,
    resetToken,
    resetAll,
    isModified,
    hasAnyModification,
    exportAsCSS,
    exportAsJSON,
    exportOverridesAsJSON,
    importFromJSON,
    undo,
    redo,
    canUndo,
    canRedo,
    batchSetTokens,
    applyPreset,
    isPreviewingDefaults,
    togglePreviewDefaults,
    saveFailed,
    retrySave,
    saveSnapshot,
    restoreSnapshot,
    hasSnapshot,
  }
}
