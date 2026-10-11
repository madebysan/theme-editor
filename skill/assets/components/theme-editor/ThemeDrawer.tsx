'use client'

import { useState, useEffect, useRef, useCallback, type ReactNode } from 'react'
import {
  X,
  RotateCcw,
  Paintbrush,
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
import { useTheme } from '../../hooks/useTheme'
import { THEME_EDITOR_CONFIG, type ThemeAppearance } from '../../lib/theme-config'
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
  createRandomColorVariation,
  createRandomStateVariation,
  createRandomThemeVariation,
  inferThemeAppearance,
} from '../../lib/theme-randomizer'
import FontControl from './FontControl'
import RangeControl from './RangeControl'
import ThemeExportImport from './ThemeExportImport'
import TokenControlList from './TokenControlList'
import ContrastDiagnostics from './ContrastDiagnostics'
import { MotionPreview, StatePreview } from './ThemePreviews'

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

function getResolvedHostColors(getToken: (cssVar: string) => string): { background: string; text: string } {
  const fallback = {
    background: getToken(THEME_EDITOR_CONFIG.roles.background),
    text: getToken(THEME_EDITOR_CONFIG.roles.text),
  }
  if (typeof document === 'undefined' || !document.body) return fallback

  const probe = document.createElement('span')
  probe.style.position = 'fixed'
  probe.style.visibility = 'hidden'
  probe.style.pointerEvents = 'none'
  probe.style.backgroundColor = `var(${THEME_EDITOR_CONFIG.roles.background})`
  probe.style.color = `var(${THEME_EDITOR_CONFIG.roles.text})`
  document.body.append(probe)
  const resolvedStyles = getComputedStyle(probe)
  const colors = {
    background: resolvedStyles.backgroundColor || fallback.background,
    text: resolvedStyles.color || fallback.text,
  }
  probe.remove()
  return colors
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
    <section className="border-b border-white/10 last:border-b-0">
      <div className="flex h-9 items-center px-3">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          aria-controls={contentId}
          className="flex h-full min-w-0 flex-1 items-center gap-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/30"
        >
          <ChevronDown
            aria-hidden="true"
            className={`h-3.5 w-3.5 flex-none text-white/35 transition-transform duration-150 motion-reduce:transition-none ${
              expanded ? 'rotate-0' : '-rotate-90'
            }`}
          />
          <span className="truncate text-[10px] font-semibold uppercase tracking-[0.08em] text-white/65">
            {title}
          </span>
          {modifiedCount > 0 && (
            <span className="grid h-4 min-w-4 place-items-center rounded bg-white/10 px-1 text-[9px] font-bold tabular-nums text-white/65">
              {modifiedCount}
            </span>
          )}
        </button>
        {modifiedCount > 0 && onReset && (
          <button
            type="button"
            onClick={onReset}
            className="grid h-7 w-7 place-items-center rounded-md text-white/35 transition-colors hover:bg-white/[0.07] hover:text-white"
            title={`Reset ${title.toLowerCase()}`}
            aria-label={`Reset ${title.toLowerCase()}`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      <div
        id={contentId}
        aria-hidden={!expanded}
        inert={!expanded}
        className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none ${
          expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="px-4 pb-5 pt-2">{children}</div>
        </div>
      </div>
    </section>
  )
}

export default function ThemeDrawer() {
  const [open, setOpen] = useState(false)
  const [expandedSections, setExpandedSections] = useState(DEFAULT_EXPANDED_SECTIONS)
  const [fontSetIndex, setFontSetIndex] = useState(0)
  const [generatedDirection, setGeneratedDirection] = useState<string | null>(null)
  const [generatedStateDirection, setGeneratedStateDirection] = useState<string | null>(null)
  const theme = useTheme()
  const popoverRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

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
  const matchingPresetIndex = PRESETS.findIndex((preset) => {
    return PRESET_CSS_VARS.every((cssVar) => {
      const presetValue = preset.overrides[cssVar] ?? getTokenDefault(cssVar) ?? ''
      return themeValuesEqual(theme.getToken(cssVar), presetValue)
    })
  })
  const matchingFontSetIndex = compatibleFontSets.findIndex((fontSet) => {
    const overrides = getFontSetOverrides(fontSet, fontTokens)
    return Object.entries(overrides).every(([cssVar, value]) => (
      themeValuesEqual(theme.getToken(cssVar), value)
    ))
  })
  const resolvedFontSetIndex = matchingFontSetIndex >= 0
    ? matchingFontSetIndex
    : Math.min(fontSetIndex, Math.max(compatibleFontSets.length - 1, 0))

  const modifiedCount = THEME_TOKENS.filter((token) => theme.isModified(token.cssVar)).length
  const sectionModifiedCounts: Record<Exclude<SectionId, 'directions'>, number> = {
    palette: colorTokens.filter((token) => theme.isModified(token.cssVar)).length,
    typography: [...fontTokens, ...fontSizeTokens].filter((token) => theme.isModified(token.cssVar)).length,
    surfaces: surfaceTokens.filter((token) => theme.isModified(token.cssVar)).length,
    shape: [...radiusTokens, ...spacingTokens, ...borderTokens]
      .filter((token) => theme.isModified(token.cssVar)).length,
    states: stateTokens.filter((token) => theme.isModified(token.cssVar)).length,
    elevation: shadowTokens.filter((token) => theme.isModified(token.cssVar)).length,
    motion: motionTokens.filter((token) => theme.isModified(token.cssVar)).length,
    export: modifiedCount,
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

  // Enter the inspector at a predictable control when it opens.
  useEffect(() => {
    if (!open) return
    const frame = requestAnimationFrame(() => closeButtonRef.current?.focus())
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

    setFontSetIndex(index)
    loadFontSet(fontSet)
    theme.batchSetTokens(getFontSetOverrides(fontSet, fontTokens))
  }

  const applyColorPreset = (index: number) => {
    theme.applyPreset(PRESETS[index].overrides, PRESET_CSS_VARS)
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
      currentFontSetIndex: resolvedFontSetIndex,
      appearance: getHostAppearance(theme.getToken),
    })

    if (variation.fontSetIndex !== null) {
      setFontSetIndex(variation.fontSetIndex)
    }
    fontTokens.forEach((token) => {
      const fontFamily = variation.overrides[token.cssVar]
      if (fontFamily) loadFontFamily(fontFamily)
    })

    setGeneratedDirection(variation.label)
    theme.batchSetTokens(variation.overrides)
  }

  return (
    <>
      {/* Keep the host application as the live canvas while the inspector is open. */}
      <button
        type="button"
        ref={triggerRef}
        onClick={() => setOpen((isOpen) => !isOpen)}
        className={`fixed right-4 bottom-4 z-[9998] grid h-10 w-10 place-items-center rounded-lg border border-white/10 bg-[#171717] text-white shadow-2xl transition-[opacity,transform,background-color] duration-200 hover:bg-[#222] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
          open
            ? 'pointer-events-none translate-x-2 opacity-0'
            : 'translate-x-0 opacity-100'
        }`}
        title={open ? 'Close theme editor' : 'Open theme editor'}
        aria-label={open ? 'Close theme editor' : 'Open theme editor'}
        aria-expanded={open}
        aria-controls="theme-editor-panel"
        aria-haspopup="dialog"
      >
        <Paintbrush className="w-5 h-5" />
        {modifiedCount > 0 && !open && (
          <span className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center text-[10px] font-bold bg-primary text-primary-foreground rounded-full">
            {modifiedCount}
          </span>
        )}
      </button>

      {/* Stable docked inspector shell keeps its chrome independent of host tokens. */}
      <div
        id="theme-editor-panel"
        ref={popoverRef}
        role="dialog"
        aria-labelledby="theme-editor-title"
        aria-hidden={!open}
        inert={!open}
        className={`fixed top-4 right-4 bottom-4 z-[9998] flex w-[420px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-lg border border-white/10 bg-[#151515]/95 text-white shadow-[0_24px_80px_rgba(0,0,0,0.55),0_2px_12px_rgba(0,0,0,0.35)] backdrop-blur-2xl transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none ${
          open
            ? 'translate-x-0 opacity-100'
            : 'pointer-events-none translate-x-[calc(100%+2rem)] opacity-0'
        }`}
      >
        {/* Header */}
        <div className="flex h-12 flex-shrink-0 items-center justify-between border-b border-white/10 px-3">
          <div className="flex min-w-0 items-center gap-2">
            <h2 id="theme-editor-title" className="truncate text-[13px] font-semibold tracking-[-0.01em] text-white">Theme Editor</h2>
            {modifiedCount > 0 && (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded bg-white/10 px-1.5 text-[10px] font-bold text-white tabular-nums">
                {modifiedCount}
              </span>
            )}
          </div>
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={theme.undo}
              disabled={!theme.canUndo}
              className="grid h-8 w-8 place-items-center rounded-md text-white/45 transition-colors hover:bg-white/[0.07] hover:text-white disabled:cursor-not-allowed disabled:opacity-25"
              title="Undo (⌘Z)"
              aria-label="Undo theme change"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={theme.redo}
              disabled={!theme.canRedo}
              className="grid h-8 w-8 place-items-center rounded-md text-white/45 transition-colors hover:bg-white/[0.07] hover:text-white disabled:cursor-not-allowed disabled:opacity-25"
              title="Redo (⌘⇧Z)"
              aria-label="Redo theme change"
            >
              <Redo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={shuffleAll}
              className="grid h-8 w-8 place-items-center rounded-md text-white/45 transition-colors hover:bg-white/[0.07] hover:text-white"
              title={generatedDirection
                ? `Generate another theme direction. Last: ${generatedDirection}`
                : 'Generate a complete theme direction'}
              aria-label="Generate a complete theme direction"
            >
              <Dices className="w-4 h-4" />
            </button>
            <span className="sr-only" aria-live="polite">
              {generatedDirection ? `Generated theme direction: ${generatedDirection}` : ''}
            </span>
            <button
              type="button"
              onClick={theme.togglePreviewDefaults}
              disabled={!theme.hasAnyModification}
              aria-pressed={theme.isPreviewingDefaults}
              className="grid h-8 w-8 place-items-center rounded-md text-white/45 transition-colors hover:bg-white/[0.07] hover:text-white disabled:cursor-not-allowed disabled:opacity-25"
              title={theme.isPreviewingDefaults ? 'Show edited theme' : 'Compare with original theme'}
              aria-label={theme.isPreviewingDefaults ? 'Show edited theme' : 'Compare with original theme'}
            >
              {theme.isPreviewingDefaults
                ? <EyeOff className="h-4 w-4" />
                : <Eye className="h-4 w-4" />}
            </button>
            {theme.hasAnyModification && (
              <button
                type="button"
                onClick={theme.resetAll}
                className="grid h-8 w-8 place-items-center rounded-md text-white/45 transition-colors hover:bg-white/[0.07] hover:text-white"
                title="Reset all tokens"
                aria-label="Reset all theme tokens"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              ref={closeButtonRef}
              onClick={() => closeEditor(true)}
              className="grid h-8 w-8 place-items-center rounded-md text-white/45 transition-colors hover:bg-white/[0.07] hover:text-white"
              title="Close"
              aria-label="Close theme editor"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* One continuous inspector replaces mode-switching tabs. */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {(colorTokens.length > 0 || compatibleFontSets.length > 0) && (
            <EditorSection
              id="directions"
              title="Theme directions"
              expanded={expandedSections.directions}
              onToggle={() => toggleSection('directions')}
            >
              {colorTokens.length > 0 && (
                <>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[10px] font-medium uppercase tracking-[0.08em] text-white/40">Color system</span>
                    <span className="text-[9px] text-white/35">
                      {matchingPresetIndex >= 0 ? PRESETS[matchingPresetIndex].name : 'Custom'}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {PRESETS.map((preset, index) => {
                      const isSelected = matchingPresetIndex === index

                      return (
                        <button
                          type="button"
                          key={preset.name}
                          onClick={() => applyColorPreset(index)}
                          aria-label={`Use ${preset.name} color direction`}
                          aria-pressed={isSelected}
                          className={`group min-w-0 rounded-md border p-1 text-left transition-[border-color,background-color,box-shadow] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
                            isSelected
                              ? 'border-white/80 bg-white/[0.08] shadow-[0_0_0_1px_rgba(255,255,255,0.35)]'
                              : 'border-white/10 bg-white/[0.025] hover:border-white/25 hover:bg-white/[0.05]'
                          }`}
                        >
                          <span
                            className="relative block h-12 overflow-hidden rounded-[4px] border border-black/20"
                            style={{ backgroundColor: preset.dot }}
                            aria-hidden="true"
                          >
                            <span className="absolute inset-x-0 bottom-0 h-5 bg-black/70" />
                            <span className="absolute right-2 top-2 h-5 w-5 rounded-full border border-white/25 bg-white/20" />
                            <span className="absolute bottom-2 left-2 h-1 w-8 rounded-full bg-white/85" />
                          </span>
                          <span className="block truncate px-1 pb-0.5 pt-1.5 text-[9px] font-medium text-white/65 group-hover:text-white/90">
                            {preset.name}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </>
              )}
              {compatibleFontSets.length > 0 && (
                <div className={`${colorTokens.length > 0 ? 'mt-4 border-t border-white/10 pt-3' : ''}`}>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[10px] font-medium uppercase tracking-[0.08em] text-white/40">Font set</span>
                    <span className="text-[9px] tabular-nums text-white/35">
                      {resolvedFontSetIndex + 1} / {compatibleFontSets.length}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        const previous = (resolvedFontSetIndex - 1 + compatibleFontSets.length) % compatibleFontSets.length
                        applyFontSet(previous)
                      }}
                      className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-popover hover:text-foreground"
                      title="Previous font set"
                      aria-label="Previous font set"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <div className="relative flex min-w-0 flex-1 items-center rounded-md border border-border bg-popover focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/30">
                      <select
                        aria-label="Font set"
                        value={matchingFontSetIndex >= 0 ? matchingFontSetIndex : ''}
                        onChange={(event) => applyFontSet(Number(event.target.value))}
                        className="h-8 min-w-0 flex-1 appearance-none bg-transparent px-3 pr-8 text-xs font-medium text-secondary-foreground outline-none"
                      >
                        {matchingFontSetIndex < 0 && <option value="" disabled>Custom set</option>}
                        {compatibleFontSets.map((fontSet, index) => (
                          <option key={fontSet.name} value={index}>{fontSet.name}</option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const next = (resolvedFontSetIndex + 1) % compatibleFontSets.length
                        applyFontSet(next)
                      }}
                      className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-popover hover:text-foreground"
                      title="Next font set"
                      aria-label="Next font set"
                    >
                      <ChevronRight className="h-4 w-4" />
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
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">Color tokens</span>
                <button
                  type="button"
                  onClick={shuffleColors}
                  className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-primary"
                  title="Randomize colors"
                >
                  <Shuffle className="h-3.5 w-3.5" />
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
                <>
                  <div className="mb-2 flex min-h-9 items-center justify-between">
                    <div>
                      <div className="text-xs font-medium text-muted-foreground">Font families</div>
                      <div className="text-[10px] text-muted-foreground">
                        Choose from {availableGoogleFontCount} compatible Google fonts or type any name.
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={shuffleType}
                      className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-primary"
                      title="Randomize all font roles"
                    >
                      <Shuffle className="h-3.5 w-3.5" />
                      Shuffle all
                    </button>
                  </div>
                  <div className="space-y-4 pb-4">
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
                </>
              )}
              {fontSizeTokens.length > 0 && (
                <div className={`${fontTokens.length > 0 ? 'border-t border-border/50 pt-2' : ''}`}>
                  <div className="mb-1 text-xs font-medium text-muted-foreground">Font sizes</div>
                  <div className="space-y-1">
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
              <div className="mb-2 text-xs font-medium text-muted-foreground">Semantic surfaces</div>
              <TokenControlList
                tokens={surfaceTokens}
                getValue={theme.getToken}
                isModified={theme.isModified}
                onChange={theme.setToken}
                onReset={theme.resetToken}
              />
              <ContrastDiagnostics
                pairs={[
                  {
                    label: 'Primary on page',
                    foreground: theme.getToken(THEME_EDITOR_CONFIG.roles.text),
                    background: theme.getToken(THEME_EDITOR_CONFIG.roles.background),
                  },
                  {
                    label: 'Primary on panel',
                    foreground: theme.getToken(THEME_EDITOR_CONFIG.roles.text),
                    background: theme.getToken(THEME_EDITOR_CONFIG.roles.panelSurface),
                  },
                  {
                    label: 'Accent text on page',
                    foreground: theme.getToken(THEME_EDITOR_CONFIG.roles.accentText),
                    background: theme.getToken(THEME_EDITOR_CONFIG.roles.background),
                  },
                  {
                    label: 'Foreground on accent',
                    foreground: theme.getToken(THEME_EDITOR_CONFIG.roles.accentInk),
                    background: theme.getToken(THEME_EDITOR_CONFIG.roles.accent),
                  },
                  {
                    label: 'Accent text on container',
                    foreground: theme.getToken(THEME_EDITOR_CONFIG.roles.accentText),
                    background: theme.getToken(THEME_EDITOR_CONFIG.roles.accentContainer),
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
              <div className="space-y-3">
                {radiusTokens.length > 0 && (
                  <section>
                    <div className="mb-1 text-xs font-medium text-muted-foreground">Corner radii</div>
                    <TokenControlList
                      tokens={radiusTokens}
                      getValue={theme.getToken}
                      isModified={theme.isModified}
                      onChange={theme.setToken}
                      onReset={theme.resetToken}
                    />
                  </section>
                )}
                {spacingTokens.length > 0 && (
                  <section className="border-t border-border/50 pt-2">
                    <div className="mb-1 text-xs font-medium text-muted-foreground">Density</div>
                    <TokenControlList
                      tokens={spacingTokens}
                      getValue={theme.getToken}
                      isModified={theme.isModified}
                      onChange={theme.setToken}
                      onReset={theme.resetToken}
                    />
                  </section>
                )}
                {borderTokens.length > 0 && (
                  <section className="border-t border-border/50 pt-2">
                    <div className="mb-1 text-xs font-medium text-muted-foreground">Borders</div>
                    <TokenControlList
                      tokens={borderTokens}
                      getValue={theme.getToken}
                      isModified={theme.isModified}
                      onChange={theme.setToken}
                      onReset={theme.resetToken}
                    />
                  </section>
                )}
              </div>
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
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">Interaction tokens</span>
                <button
                  type="button"
                  onClick={shuffleStates}
                  className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-primary"
                  title={generatedStateDirection
                    ? `Generate another state direction. Last: ${generatedStateDirection}`
                    : 'Generate states from the current theme'}
                >
                  <Shuffle className="h-3.5 w-3.5" />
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
              <StatePreview
                hoverColor={theme.getToken(THEME_EDITOR_CONFIG.roles.hoverSurface)}
                activeColor={theme.getToken(THEME_EDITOR_CONFIG.roles.activeSurface)}
                accentColor={theme.getToken(THEME_EDITOR_CONFIG.roles.accent)}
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
                duration={theme.getToken(THEME_EDITOR_CONFIG.roles.durationUi)}
                distance={theme.getToken(THEME_EDITOR_CONFIG.roles.motionDistance)}
                shadow={theme.getToken(THEME_EDITOR_CONFIG.roles.shadowHeavy)}
              />
            </EditorSection>
          )}

          <EditorSection
            id="export"
            title="Export"
            expanded={expandedSections.export}
            modifiedCount={sectionModifiedCounts.export}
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
            />
          </EditorSection>
        </div>
      </div>
    </>
  )
}
