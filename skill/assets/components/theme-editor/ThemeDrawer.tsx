'use client'

import {
  useState,
  useEffect,
  useRef,
  useCallback,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react'
import {
  X,
  RotateCcw,
  SlidersVertical,
  Undo2,
  Redo2,
  Shuffle,
  Dices,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
} from 'lucide-react'
import './theme-editor-chrome.css'
import { useTheme } from '../../hooks/useTheme'
import {
  THEME_EDITOR_CONFIG,
  type ThemeAppearance,
  type ThemeTokenRole,
} from '../../lib/theme-config'
import {
  THEME_TOKENS,
  getTokenDefault,
  getTokensByCategory,
} from '../../lib/theme-defaults'
import {
  PRESETS,
  GOOGLE_FONT_FAMILY_OPTIONS,
  getCompatibleFontSets,
  getFontFamilyOptions,
  getFontSetOverrides,
  loadGoogleFont,
  type FontSet,
} from '../../lib/theme-presets'
import {
  adaptPresetToPage,
  createRandomColorVariation,
  createRandomStateVariation,
  createRandomThemeVariation,
  inferThemeAppearance,
  type PresetPage,
} from '../../lib/theme-randomizer'
import { resolveCssColor, toRgbString } from './color'
import FontControl from './FontControl'
import RangeControl from './RangeControl'
import ThemeExportImport from './ThemeExportImport'
import TokenControlList from './TokenControlList'
import ContrastDiagnostics from './ContrastDiagnostics'
import { ElevationPreview, MotionPreview, StatePreview } from './ThemePreviews'

type SectionId =
  | 'directions'
  | 'palette'
  | 'typography'
  | 'surfaces'
  | 'shape'
  | 'states'
  | 'elevation'
  | 'motion'
  | 'export'

const DEFAULT_EXPANDED_SECTIONS: Record<SectionId, boolean> = {
  directions: true,
  palette: true,
  typography: false,
  surfaces: false,
  shape: false,
  states: false,
  elevation: false,
  motion: false,
  export: false,
}

const PRESET_CSS_VARS = [...new Set(PRESETS.flatMap((preset) => Object.keys(preset.overrides)))]
const PRESET_COLUMNS = 7

function loadFontFamily(fontFamily: string): void {
  const fontName = fontFamily.match(/^['"]?([^'",]+)['"]?/)?.[1]?.trim()
  if (fontName) loadGoogleFont(fontName)
}

function loadFontSet(fontSet: FontSet): void {
  Object.values(fontSet.values).forEach(loadFontFamily)
}

function getRandomAlternative(options: string[], currentValue: string): string {
  const alternatives = options.filter((option) => option !== currentValue)
  return alternatives[Math.floor(Math.random() * alternatives.length)] ?? currentValue
}

function formatFontScale(value: number): string {
  return `${Math.round(value)}%`
}

function fontSizeAdjustToPercent(value: string, referenceValue: string): number {
  return Math.round((Number(value) / Number(referenceValue)) * 100)
}

function percentToFontSizeAdjust(value: number, referenceValue: string): string {
  return ((value / 100) * Number(referenceValue)).toFixed(3)
}

function themeValuesEqual(first: string, second: string): boolean {
  return first.trim().toLowerCase() === second.trim().toLowerCase()
}

/** A live reference to the host token behind a semantic role. */
function roleColor(role: ThemeTokenRole): string {
  return `var(${THEME_EDITOR_CONFIG.roles[role]})`
}

/**
 * Reads the page and text colors as the browser renders them. The result is always
 * rgb(), so hosts that declare their tokens in oklch() or color-mix() are read correctly.
 */
function getResolvedHostColors(getToken: (cssVar: string) => string): { background: string; text: string } {
  const resolveRole = (role: ThemeTokenRole) => {
    const resolved = resolveCssColor(roleColor(role))
    return resolved ? toRgbString(resolved) : getToken(THEME_EDITOR_CONFIG.roles[role])
  }

  return {
    background: resolveRole('background'),
    text: resolveRole('text'),
  }
}

function getHostAppearance(getToken: (cssVar: string) => string): ThemeAppearance {
  if (THEME_EDITOR_CONFIG.appearance !== 'auto') return THEME_EDITOR_CONFIG.appearance
  const colors = getResolvedHostColors(getToken)
  return inferThemeAppearance(colors.background, colors.text)
}

interface EditorSectionProps {
  id: SectionId
  title: string
  expanded: boolean
  modifiedCount?: number
  onToggle: () => void
  onReset?: () => void
  children: ReactNode
}

function EditorSection({
  id,
  title,
  expanded,
  modifiedCount = 0,
  onToggle,
  onReset,
  children,
}: EditorSectionProps) {
  const contentId = `theme-editor-${id}-section`

  return (
    <section className="te-section" data-expanded={expanded}>
      <div className="te-section-header">
        <button
          type="button"
          className="te-section-toggle"
          onClick={onToggle}
          aria-expanded={expanded}
          aria-controls={contentId}
        >
          <ChevronRight className="te-chevron" aria-hidden="true" />
          <span className="te-section-title">{title}</span>
          {modifiedCount > 0 && (
            <span className="te-count">
              {modifiedCount}
              <span className="te-sr-only"> changed</span>
            </span>
          )}
        </button>
        {modifiedCount > 0 && onReset && (
          <button
            type="button"
            className="te-icon-button te-icon-button--sm"
            onClick={onReset}
            title={`Reset ${title.toLowerCase()}`}
            aria-label={`Reset ${title.toLowerCase()}`}
          >
            <RotateCcw aria-hidden="true" />
          </button>
        )}
      </div>
      <div
        id={contentId}
        className="te-section-body"
        aria-hidden={!expanded}
        inert={!expanded}
      >
        <div className="te-section-clip">
          <div className="te-section-content">{children}</div>
        </div>
      </div>
    </section>
  )
}

export default function ThemeDrawer() {
  const [open, setOpen] = useState(false)
  const [expandedSections, setExpandedSections] = useState(DEFAULT_EXPANDED_SECTIONS)
  const [generatedDirection, setGeneratedDirection] = useState<string | null>(null)
  const [generatedStateDirection, setGeneratedStateDirection] = useState<string | null>(null)
  const [usesCommandKey, setUsesCommandKey] = useState(false)
  // The direction under the pointer or keyboard focus, named beside the group label.
  const [previewedPresetIndex, setPreviewedPresetIndex] = useState<number | null>(null)
  // The page the host renders, read from the browser after each change.
  const [hostPage, setHostPage] = useState<PresetPage | null>(null)
  // Counts the times the host may have switched mode, which changes the page without an edit.
  const [hostModeRevision, setHostModeRevision] = useState(0)
  // Undo shortcuts belong to the editor only while it is open.
  const theme = useTheme({ shortcutsEnabled: open })
  const panelRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const presetRefs = useRef<(HTMLButtonElement | null)[]>([])

  const colorTokens = getTokensByCategory('color')
  const surfaceTokens = getTokensByCategory('surface')
  const stateTokens = getTokensByCategory('state')
  const fontTokens = getTokensByCategory('font')
  const fontSizeTokens = getTokensByCategory('font-size')
  const radiusTokens = getTokensByCategory('radius')
  const spacingTokens = getTokensByCategory('spacing')
  const borderTokens = getTokensByCategory('border')
  const shadowTokens = getTokensByCategory('shadow')
  const motionTokens = getTokensByCategory('motion')
  const compatibleFontSets = getCompatibleFontSets(fontTokens)
  const fontOptionsByCssVar = new Map(
    fontTokens.map((token) => [token.cssVar, getFontFamilyOptions(token)]),
  )
  const availableGoogleFontCount = new Set(
    [...fontOptionsByCssVar.values()].flat().filter((fontFamily) => (
      GOOGLE_FONT_FAMILY_OPTIONS.includes(fontFamily)
    )),
  ).size
  // Curated directions are adapted to the page they land on, so they stay readable on light hosts.
  const presetPage: PresetPage = hostPage ?? {
    appearance: THEME_EDITOR_CONFIG.appearance === 'auto' ? 'dark' : THEME_EDITOR_CONFIG.appearance,
    background: theme.getToken(THEME_EDITOR_CONFIG.roles.background),
  }
  const presetOverrides = PRESETS.map((preset) => adaptPresetToPage(preset.overrides, presetPage))
  const matchingPresetIndex = presetOverrides.findIndex((overrides) => {
    return PRESET_CSS_VARS.every((cssVar) => {
      const presetValue = overrides[cssVar] ?? getTokenDefault(cssVar) ?? ''
      return themeValuesEqual(theme.getToken(cssVar), presetValue)
    })
  })
  const matchingFontSetIndex = compatibleFontSets.findIndex((fontSet) => {
    const overrides = getFontSetOverrides(fontSet, fontTokens)
    return Object.entries(overrides).every(([cssVar, value]) => (
      themeValuesEqual(theme.getToken(cssVar), value)
    ))
  })

  const modifiedCount = THEME_TOKENS.filter((token) => theme.isModified(token.cssVar)).length
  const sectionModifiedCounts: Record<Exclude<SectionId, 'directions' | 'export'>, number> = {
    palette: colorTokens.filter((token) => theme.isModified(token.cssVar)).length,
    typography: [...fontTokens, ...fontSizeTokens].filter((token) => theme.isModified(token.cssVar)).length,
    surfaces: surfaceTokens.filter((token) => theme.isModified(token.cssVar)).length,
    shape: [...radiusTokens, ...spacingTokens, ...borderTokens]
      .filter((token) => theme.isModified(token.cssVar)).length,
    states: stateTokens.filter((token) => theme.isModified(token.cssVar)).length,
    elevation: shadowTokens.filter((token) => theme.isModified(token.cssVar)).length,
    motion: motionTokens.filter((token) => theme.isModified(token.cssVar)).length,
  }
  // The contrast check measures the page again whenever this changes.
  const appliedRevision = `${hostModeRevision}:${theme.isPreviewingDefaults ? 'original' : theme.exportOverridesAsJSON()}`
  const hostSurface = {
    surfaceColor: roleColor('background'),
    panelColor: roleColor('panelSurface'),
    textColor: roleColor('text'),
    borderColor: roleColor('borderMedium'),
  }

  const toggleSection = (section: SectionId) => {
    setExpandedSections((current) => ({ ...current, [section]: !current[section] }))
  }

  const resetTokenGroup = (tokens: (typeof THEME_TOKENS)[number][]) => {
    theme.batchSetTokens(Object.fromEntries(tokens.map((token) => [token.cssVar, token.defaultValue])))
  }

  const closeEditor = useCallback((returnFocus: boolean) => {
    setOpen(false)
    if (returnFocus) {
      requestAnimationFrame(() => triggerRef.current?.focus())
    }
  }, [])

  // Focus the panel itself on open, so the first Tab lands on its first control.
  useEffect(() => {
    if (!open) return
    const frame = requestAnimationFrame(() => panelRef.current?.focus({ preventScroll: true }))
    return () => cancelAnimationFrame(frame)
  }, [open])

  // Close on Escape
  useEffect(() => {
    if (!open) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        closeEditor(true)
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [closeEditor, open])

  // Hosts switch between light and dark with a class or data attribute, or follow the system.
  useEffect(() => {
    if (!open) return
    const measureAgain = () => setHostModeRevision((revision) => revision + 1)
    // Style changes are skipped: the editor writes every edit to the style of <html>.
    const observer = new MutationObserver((records) => {
      if (records.some(({ attributeName }) => attributeName === 'class' || attributeName?.startsWith('data-'))) {
        measureAgain()
      }
    })
    observer.observe(document.documentElement, { attributes: true })
    observer.observe(document.body, { attributes: true })
    const systemMode = window.matchMedia('(prefers-color-scheme: dark)')
    systemMode.addEventListener('change', measureAgain)
    // The host may have switched while the editor was closed.
    measureAgain()
    return () => {
      observer.disconnect()
      systemMode.removeEventListener('change', measureAgain)
    }
  }, [open])

  // The theme hook writes tokens to the page in its own effect, after this one; a microtask
  // reads the page once that has happened.
  const { getToken } = theme
  useEffect(() => {
    let cancelled = false
    queueMicrotask(() => {
      if (cancelled) return
      const nextPage: PresetPage = {
        appearance: getHostAppearance(getToken),
        background: getResolvedHostColors(getToken).background,
      }
      setHostPage((current) => (
        current && current.appearance === nextPage.appearance && current.background === nextPage.background
          ? current
          : nextPage
      ))
    })
    return () => {
      cancelled = true
    }
  }, [appliedRevision, getToken])

  // Shortcut hints name the right modifier key; read after mount to keep server markup stable.
  useEffect(() => {
    setUsesCommandKey(/Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent))
  }, [])

  // Shuffle handlers
  const shuffleColors = () => {
    const colors = getResolvedHostColors(theme.getToken)
    const variation = createRandomColorVariation({
      background: colors.background,
    })
    theme.batchSetTokens(variation.overrides)
  }

  const applyFontSet = (index: number) => {
    const fontSet = compatibleFontSets[index]
    if (!fontSet) return

    loadFontSet(fontSet)
    theme.batchSetTokens(getFontSetOverrides(fontSet, fontTokens))
  }

  // From a custom mix, the arrows start at the ends of the list instead of skipping a set.
  const stepFontSet = (direction: 1 | -1) => {
    const count = compatibleFontSets.length
    if (matchingFontSetIndex < 0) {
      applyFontSet(direction === 1 ? 0 : count - 1)
      return
    }
    applyFontSet((matchingFontSetIndex + direction + count) % count)
  }

  const applyColorPreset = (index: number) => {
    theme.applyPreset(presetOverrides[index], PRESET_CSS_VARS)
  }

  // Arrow keys browse the directions, as in any radio group.
  const handlePresetKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const currentIndex = presetRefs.current.findIndex((element) => element === event.target)
    if (currentIndex < 0) return

    const lastIndex = PRESETS.length - 1
    let nextIndex: number | null = null
    if (event.key === 'ArrowRight') nextIndex = currentIndex === lastIndex ? 0 : currentIndex + 1
    if (event.key === 'ArrowLeft') nextIndex = currentIndex === 0 ? lastIndex : currentIndex - 1
    if (event.key === 'ArrowDown') nextIndex = Math.min(lastIndex, currentIndex + PRESET_COLUMNS)
    if (event.key === 'ArrowUp') nextIndex = Math.max(0, currentIndex - PRESET_COLUMNS)
    if (event.key === 'Home') nextIndex = 0
    if (event.key === 'End') nextIndex = lastIndex
    if (nextIndex === null || nextIndex === currentIndex) return

    event.preventDefault()
    applyColorPreset(nextIndex)
    presetRefs.current[nextIndex]?.focus()
  }

  const shuffleType = () => {
    if (compatibleFontSets.length > 0) {
      applyFontSet(Math.floor(Math.random() * compatibleFontSets.length))
      return
    }

    const overrides = Object.fromEntries(fontTokens.map((token) => {
      const options = fontOptionsByCssVar.get(token.cssVar) ?? []
      const nextFont = getRandomAlternative(options, theme.getToken(token.cssVar))
      loadFontFamily(nextFont)
      return [token.cssVar, nextFont]
    }))
    theme.batchSetTokens(overrides)
  }

  const shuffleFont = (cssVar: string, options: string[]) => {
    const nextFontFamily = getRandomAlternative(options, theme.getToken(cssVar))
    loadFontFamily(nextFontFamily)
    theme.setToken(cssVar, nextFontFamily)
  }

  const shuffleStates = () => {
    const variation = createRandomStateVariation(theme.getToken)
    setGeneratedStateDirection(variation.label)
    theme.batchSetTokens(variation.overrides)
  }

  const shuffleAll = () => {
    const variation = createRandomThemeVariation({
      getToken: theme.getToken,
      currentFontSetIndex: matchingFontSetIndex,
      appearance: getHostAppearance(theme.getToken),
    })

    fontTokens.forEach((token) => {
      const fontFamily = variation.overrides[token.cssVar]
      if (fontFamily) loadFontFamily(fontFamily)
    })

    setGeneratedDirection(variation.label)
    theme.batchSetTokens(variation.overrides)
  }

  const undoHint = usesCommandKey ? '⌘Z' : 'Ctrl+Z'
  const redoHint = usesCommandKey ? '⇧⌘Z' : 'Ctrl+Shift+Z'
  const compareLabel = theme.isPreviewingDefaults ? 'Show edited theme' : 'Compare with original theme'
  // One tab stop for the whole group: the selected direction, or the first one.
  const tabbablePresetIndex = matchingPresetIndex >= 0 ? matchingPresetIndex : 0

  return (
    <>
      {/* Keep the host application as the live canvas while the inspector is open. */}
      <button
        type="button"
        ref={triggerRef}
        className="te-root te-trigger"
        data-open={open}
        onClick={() => setOpen(true)}
        title="Open theme editor"
        aria-label={modifiedCount > 0
          ? `Open theme editor, ${modifiedCount} ${modifiedCount === 1 ? 'token' : 'tokens'} changed`
          : 'Open theme editor'}
        aria-expanded={open}
        aria-controls="theme-editor-panel"
        aria-haspopup="dialog"
      >
        <SlidersVertical aria-hidden="true" />
        {modifiedCount > 0 && (
          <span className="te-trigger-badge" aria-hidden="true">{modifiedCount}</span>
        )}
      </button>

      {/* The docked inspector styles itself from theme-editor-chrome.css, never from host tokens. */}
      <div
        id="theme-editor-panel"
        ref={panelRef}
        className="te-root te-panel"
        data-open={open}
        role="dialog"
        aria-labelledby="theme-editor-title"
        aria-hidden={!open}
        inert={!open}
        tabIndex={-1}
      >
        <div className="te-header">
          <h2 id="theme-editor-title" className="te-title">Theme Editor</h2>
          {modifiedCount > 0 && (
            <span className="te-count" title={`${modifiedCount} ${modifiedCount === 1 ? 'token' : 'tokens'} changed`}>
              {modifiedCount}
              <span className="te-sr-only"> changed</span>
            </span>
          )}
          <div className="te-toolbar">
            <button
              type="button"
              className="te-icon-button"
              onClick={theme.undo}
              disabled={!theme.canUndo}
              title={`Undo (${undoHint})`}
              aria-label="Undo theme change"
            >
              <Undo2 aria-hidden="true" />
            </button>
            <button
              type="button"
              className="te-icon-button"
              onClick={theme.redo}
              disabled={!theme.canRedo}
              title={`Redo (${redoHint})`}
              aria-label="Redo theme change"
            >
              <Redo2 aria-hidden="true" />
            </button>
            <span className="te-toolbar-divider" aria-hidden="true" />
            <button
              type="button"
              className="te-icon-button"
              onClick={shuffleAll}
              title={generatedDirection
                ? `Generate another theme direction. Last: ${generatedDirection}`
                : 'Generate a complete theme direction'}
              aria-label="Generate a complete theme direction"
            >
              <Dices aria-hidden="true" />
            </button>
            <span className="te-sr-only" aria-live="polite">
              {generatedDirection ? `Generated theme direction: ${generatedDirection}` : ''}
            </span>
            <button
              type="button"
              className="te-icon-button"
              onClick={theme.togglePreviewDefaults}
              disabled={!theme.hasAnyModification}
              aria-pressed={theme.isPreviewingDefaults}
              title={compareLabel}
              aria-label="Compare with original theme"
            >
              {theme.isPreviewingDefaults
                ? <EyeOff aria-hidden="true" />
                : <Eye aria-hidden="true" />}
            </button>
            <button
              type="button"
              className="te-icon-button"
              onClick={theme.resetAll}
              disabled={!theme.hasAnyModification}
              title="Reset all tokens"
              aria-label="Reset all theme tokens"
            >
              <RotateCcw aria-hidden="true" />
            </button>
            <span className="te-toolbar-divider" aria-hidden="true" />
            <button
              type="button"
              className="te-icon-button"
              onClick={() => closeEditor(true)}
              title="Close (Esc)"
              aria-label="Close theme editor"
            >
              <X aria-hidden="true" />
            </button>
          </div>
        </div>

        {theme.saveFailed && (
          <div className="te-notice" role="alert">
            <span>Edits not saved. Export before reloading.</span>
            <button type="button" className="te-text-button" onClick={theme.retrySave}>Retry</button>
            <button type="button" className="te-text-button" onClick={() => {
              setExpandedSections(current => ({ ...current, export: true }))
              panelRef.current?.querySelector<HTMLButtonElement>('[aria-controls="theme-editor-export-section"]')?.focus()
            }}>Export</button>
          </div>
        )}

        {theme.isPreviewingDefaults && (
          <div className="te-notice" role="status">
            Showing the original theme
            <button type="button" className="te-text-button" onClick={theme.togglePreviewDefaults}>
              Show edits
            </button>
          </div>
        )}

        {/* One continuous inspector replaces mode-switching tabs. */}
        <div className="te-scroll">
          {(colorTokens.length > 0 || compatibleFontSets.length > 0) && (
            <EditorSection
              id="directions"
              title="Theme directions"
              expanded={expandedSections.directions}
              onToggle={() => toggleSection('directions')}
            >
              <div className="te-group">
                <button
                  type="button"
                  className="te-button te-button--primary"
                  onClick={shuffleAll}
                  title="Generate a complete theme direction"
                >
                  <Dices aria-hidden="true" />
                  <span>Generate a theme</span>
                </button>
                {generatedDirection && (
                  <p className="te-hint te-hint--after" title={generatedDirection}>
                    Last generated: {generatedDirection}
                  </p>
                )}
              </div>
              {colorTokens.length > 0 && (
                <div className="te-group">
                  <div className="te-group-header">
                    <span className="te-group-label" id="theme-editor-color-direction">Color direction</span>
                    <span className="te-group-meta">
                      {previewedPresetIndex !== null
                        ? PRESETS[previewedPresetIndex].name
                        : matchingPresetIndex >= 0 ? PRESETS[matchingPresetIndex].name : 'Custom'}
                    </span>
                  </div>
                  <div
                    className="te-presets"
                    role="radiogroup"
                    aria-labelledby="theme-editor-color-direction"
                    onKeyDown={handlePresetKeyDown}
                    onMouseLeave={() => setPreviewedPresetIndex(null)}
                    onBlur={() => setPreviewedPresetIndex(null)}
                  >
                    {PRESETS.map((preset, index) => (
                      <button
                        type="button"
                        key={preset.name}
                        ref={(element) => {
                          presetRefs.current[index] = element
                        }}
                        className="te-preset"
                        role="radio"
                        aria-checked={matchingPresetIndex === index}
                        aria-label={preset.name}
                        title={preset.name}
                        tabIndex={index === tabbablePresetIndex ? 0 : -1}
                        onClick={() => applyColorPreset(index)}
                        onMouseEnter={() => setPreviewedPresetIndex(index)}
                        onFocus={() => setPreviewedPresetIndex(index)}
                      >
                        <span className="te-preset-swatch" style={{ backgroundColor: preset.dot }} aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {compatibleFontSets.length > 0 && (
                <div className="te-group">
                  <div className="te-group-header">
                    <span className="te-group-label">Font set</span>
                    <span className="te-group-meta">
                      {matchingFontSetIndex >= 0
                        ? `${matchingFontSetIndex + 1} of ${compatibleFontSets.length}`
                        : `Custom, ${compatibleFontSets.length} sets available`}
                    </span>
                  </div>
                  <div className="te-stepper-field">
                    <button
                      type="button"
                      className="te-icon-button"
                      onClick={() => stepFontSet(-1)}
                      title="Previous font set"
                      aria-label="Previous font set"
                    >
                      <ChevronLeft aria-hidden="true" />
                    </button>
                    <div className="te-select">
                      <select
                        aria-label="Font set"
                        value={matchingFontSetIndex >= 0 ? matchingFontSetIndex : ''}
                        onChange={(event) => applyFontSet(Number(event.target.value))}
                      >
                        {matchingFontSetIndex < 0 && <option value="" disabled>Custom set</option>}
                        {compatibleFontSets.map((fontSet, index) => (
                          <option key={fontSet.name} value={index}>{fontSet.name}</option>
                        ))}
                      </select>
                      <ChevronDown aria-hidden="true" />
                    </div>
                    <button
                      type="button"
                      className="te-icon-button"
                      onClick={() => stepFontSet(1)}
                      title="Next font set"
                      aria-label="Next font set"
                    >
                      <ChevronRight aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </EditorSection>
          )}

          {colorTokens.length > 0 && (
            <EditorSection
              id="palette"
              title="Palette & accent"
              expanded={expandedSections.palette}
              modifiedCount={sectionModifiedCounts.palette}
              onToggle={() => toggleSection('palette')}
              onReset={() => resetTokenGroup(colorTokens)}
            >
              <div className="te-group">
                <div className="te-group-header">
                  <span className="te-group-label">Accent family</span>
                  <button
                    type="button"
                    className="te-text-button"
                    onClick={shuffleColors}
                    title="Generate a new accent family"
                  >
                    <Shuffle aria-hidden="true" />
                    Shuffle
                  </button>
                </div>
                <TokenControlList
                  tokens={colorTokens}
                  getValue={theme.getToken}
                  isModified={theme.isModified}
                  onChange={theme.setToken}
                  onReset={theme.resetToken}
                />
              </div>
            </EditorSection>
          )}

          {(fontTokens.length > 0 || fontSizeTokens.length > 0) && (
            <EditorSection
              id="typography"
              title="Typography"
              expanded={expandedSections.typography}
              modifiedCount={sectionModifiedCounts.typography}
              onToggle={() => toggleSection('typography')}
              onReset={() => resetTokenGroup([...fontTokens, ...fontSizeTokens])}
            >
              {fontTokens.length > 0 && (
                <div className="te-group">
                  <div className="te-group-header">
                    <span className="te-group-label">Font families</span>
                    <button
                      type="button"
                      className="te-text-button"
                      onClick={shuffleType}
                      title="Shuffle every font role"
                    >
                      <Shuffle aria-hidden="true" />
                      Shuffle all
                    </button>
                  </div>
                  <p className="te-hint te-hint--before">
                    {availableGoogleFontCount} Google fonts in the menus. Type any other Google Font name to load it.
                  </p>
                  {fontTokens.map((token) => {
                    const options = fontOptionsByCssVar.get(token.cssVar) ?? []
                    return (
                      <FontControl
                        key={token.cssVar}
                        token={token}
                        value={theme.getToken(token.cssVar)}
                        options={options}
                        modified={theme.isModified(token.cssVar)}
                        onChange={(value) => theme.setToken(token.cssVar, value)}
                        onReset={() => theme.resetToken(token.cssVar)}
                        onShuffle={() => shuffleFont(token.cssVar, options)}
                      />
                    )
                  })}
                </div>
              )}
              {fontSizeTokens.length > 0 && (
                <div className="te-group">
                  <div className="te-group-header">
                    <span className="te-group-label">Font sizes</span>
                  </div>
                  <div className="te-rows">
                    {fontSizeTokens.map((token) => (
                      <RangeControl
                        key={token.cssVar}
                        token={token}
                        value={theme.getToken(token.cssVar)}
                        modified={theme.isModified(token.cssVar)}
                        onChange={(value) => theme.setToken(token.cssVar, value)}
                        onReset={() => theme.resetToken(token.cssVar)}
                        min={80}
                        max={125}
                        step={5}
                        unit=""
                        formatValue={formatFontScale}
                        toSliderValue={(value) => fontSizeAdjustToPercent(value, token.defaultValue)}
                        serializeValue={(value) => percentToFontSizeAdjust(value, token.defaultValue)}
                      />
                    ))}
                  </div>
                </div>
              )}
            </EditorSection>
          )}

          {surfaceTokens.length > 0 && (
            <EditorSection
              id="surfaces"
              title="Surfaces"
              expanded={expandedSections.surfaces}
              modifiedCount={sectionModifiedCounts.surfaces}
              onToggle={() => toggleSection('surfaces')}
              onReset={() => resetTokenGroup(surfaceTokens)}
            >
              <TokenControlList
                tokens={surfaceTokens}
                getValue={theme.getToken}
                isModified={theme.isModified}
                onChange={theme.setToken}
                onReset={theme.resetToken}
              />
              <ContrastDiagnostics
                surface={roleColor('background')}
                revision={appliedRevision}
                pairs={[
                  {
                    label: 'Primary on page',
                    foreground: roleColor('text'),
                    background: roleColor('background'),
                  },
                  {
                    label: 'Primary on panel',
                    foreground: roleColor('text'),
                    background: roleColor('panelSurface'),
                  },
                  {
                    label: 'Accent text on page',
                    foreground: roleColor('accentText'),
                    background: roleColor('background'),
                  },
                  {
                    label: 'Foreground on accent',
                    foreground: roleColor('accentInk'),
                    background: roleColor('accent'),
                  },
                  {
                    label: 'Accent text on container',
                    foreground: roleColor('accentText'),
                    background: roleColor('accentContainer'),
                  },
                ]}
              />
            </EditorSection>
          )}

          {(radiusTokens.length > 0 || spacingTokens.length > 0 || borderTokens.length > 0) && (
            <EditorSection
              id="shape"
              title="Shape & density"
              expanded={expandedSections.shape}
              modifiedCount={sectionModifiedCounts.shape}
              onToggle={() => toggleSection('shape')}
              onReset={() => resetTokenGroup([...radiusTokens, ...spacingTokens, ...borderTokens])}
            >
              {radiusTokens.length > 0 && (
                <div className="te-group">
                  <div className="te-group-header">
                    <span className="te-group-label">Corner radii</span>
                  </div>
                  <TokenControlList
                    tokens={radiusTokens}
                    getValue={theme.getToken}
                    isModified={theme.isModified}
                    onChange={theme.setToken}
                    onReset={theme.resetToken}
                  />
                </div>
              )}
              {spacingTokens.length > 0 && (
                <div className="te-group">
                  <div className="te-group-header">
                    <span className="te-group-label">Density</span>
                  </div>
                  <TokenControlList
                    tokens={spacingTokens}
                    getValue={theme.getToken}
                    isModified={theme.isModified}
                    onChange={theme.setToken}
                    onReset={theme.resetToken}
                  />
                </div>
              )}
              {borderTokens.length > 0 && (
                <div className="te-group">
                  <div className="te-group-header">
                    <span className="te-group-label">Borders</span>
                  </div>
                  <TokenControlList
                    tokens={borderTokens}
                    getValue={theme.getToken}
                    isModified={theme.isModified}
                    onChange={theme.setToken}
                    onReset={theme.resetToken}
                  />
                </div>
              )}
            </EditorSection>
          )}

          {stateTokens.length > 0 && (
            <EditorSection
              id="states"
              title="Interaction states"
              expanded={expandedSections.states}
              modifiedCount={sectionModifiedCounts.states}
              onToggle={() => toggleSection('states')}
              onReset={() => resetTokenGroup(stateTokens)}
            >
              <div className="te-group">
                <div className="te-group-header">
                  <span className="te-group-label">State surfaces</span>
                  <button
                    type="button"
                    className="te-text-button"
                    onClick={shuffleStates}
                    title={generatedStateDirection
                      ? `Generate another state direction. Last: ${generatedStateDirection}`
                      : 'Generate states from the current theme'}
                  >
                    <Shuffle aria-hidden="true" />
                    Shuffle
                  </button>
                </div>
                <TokenControlList
                  tokens={stateTokens}
                  getValue={theme.getToken}
                  isModified={theme.isModified}
                  onChange={theme.setToken}
                  onReset={theme.resetToken}
                />
              </div>
              <StatePreview
                {...hostSurface}
                hoverColor={roleColor('hoverSurface')}
                activeColor={roleColor('activeSurface')}
                accentColor={roleColor('accent')}
              />
            </EditorSection>
          )}

          {shadowTokens.length > 0 && (
            <EditorSection
              id="elevation"
              title="Elevation"
              expanded={expandedSections.elevation}
              modifiedCount={sectionModifiedCounts.elevation}
              onToggle={() => toggleSection('elevation')}
              onReset={() => resetTokenGroup(shadowTokens)}
            >
              <TokenControlList
                tokens={shadowTokens}
                getValue={theme.getToken}
                isModified={theme.isModified}
                onChange={theme.setToken}
                onReset={theme.resetToken}
              />
              <ElevationPreview
                {...hostSurface}
                shadow={roleColor('shadow')}
                shadowHeavy={roleColor('shadowHeavy')}
              />
            </EditorSection>
          )}

          {motionTokens.length > 0 && (
            <EditorSection
              id="motion"
              title="Motion"
              expanded={expandedSections.motion}
              modifiedCount={sectionModifiedCounts.motion}
              onToggle={() => toggleSection('motion')}
              onReset={() => resetTokenGroup(motionTokens)}
            >
              <TokenControlList
                tokens={motionTokens}
                getValue={theme.getToken}
                isModified={theme.isModified}
                onChange={theme.setToken}
                onReset={theme.resetToken}
              />
              <MotionPreview
                {...hostSurface}
                duration={theme.getToken(THEME_EDITOR_CONFIG.roles.durationUi)}
                distance={theme.getToken(THEME_EDITOR_CONFIG.roles.motionDistance)}
                shadow={roleColor('shadowHeavy')}
              />
            </EditorSection>
          )}

          <EditorSection
            id="export"
            title="Export"
            expanded={expandedSections.export}
            onToggle={() => toggleSection('export')}
          >
            <ThemeExportImport
              creditsUrl={THEME_EDITOR_CONFIG.creditsUrl}
              modifiedCount={modifiedCount}
              exportAsCSS={theme.exportAsCSS}
              exportAsJSON={theme.exportAsJSON}
              exportOverridesAsJSON={theme.exportOverridesAsJSON}
              importFromJSON={theme.importFromJSON}
              saveSnapshot={theme.saveSnapshot}
              restoreSnapshot={theme.restoreSnapshot}
              hasSnapshot={theme.hasSnapshot}
            />
          </EditorSection>
        </div>
      </div>
    </>
  )
}
