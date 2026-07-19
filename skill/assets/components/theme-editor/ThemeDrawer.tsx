'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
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
import { THEME_EDITOR_CONFIG } from '../../lib/theme-config'
import { THEME_TOKENS, getTokenDefault, getTokensByCategory } from '../../lib/theme-defaults'
import {
  PRESETS,
  FONT_PAIRINGS,
  FONT_FAMILY_OPTIONS,
  GOOGLE_FONT_FAMILY_OPTIONS,
  loadGoogleFont,
  type FontPairing,
} from '../../lib/theme-presets'
import {
  createRandomColorVariation,
  createRandomStateVariation,
  createRandomThemeVariation,
} from '../../lib/theme-randomizer'
import FontControl from './FontControl'
import RangeControl from './RangeControl'
import ThemeExportImport from './ThemeExportImport'
import TokenControlList from './TokenControlList'
import ContrastDiagnostics from './ContrastDiagnostics'
import { MotionPreview, StatePreview } from './ThemePreviews'

type Tab = 'colors' | 'type' | 'surfaces' | 'shape' | 'states' | 'elevation' | 'motion' | 'export'

const TABS: { id: Tab; label: string }[] = [
  { id: 'colors', label: 'Color' },
  { id: 'type', label: 'Type' },
  { id: 'surfaces', label: 'Surface' },
  { id: 'shape', label: 'Shape' },
  { id: 'states', label: 'States' },
  { id: 'elevation', label: 'Elevation' },
  { id: 'motion', label: 'Motion' },
  { id: 'export', label: 'Export' },
]

const PRESET_CSS_VARS = [...new Set(PRESETS.flatMap((preset) => Object.keys(preset.overrides)))]

function loadFontFamily(fontFamily: string): void {
  const fontName = fontFamily.match(/^['"]?([^'",]+)['"]?/)?.[1]?.trim()
  if (fontName) loadGoogleFont(fontName)
}

function loadPairFonts(pair: FontPairing): void {
  loadFontFamily(pair.body)
  loadFontFamily(pair.display)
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

export default function ThemeDrawer() {
  const [open, setOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<Tab>('colors')
  const [presetIndex, setPresetIndex] = useState(0)
  const [fontPairingIndex, setFontPairingIndex] = useState(0)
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
  const bodyFontToken = fontTokens.find((token) => token.role === 'body')
  const displayFontToken = fontTokens.find((token) => token.role === 'display')
  const tabCapabilities: Record<Tab, boolean> = {
    colors: colorTokens.length > 0,
    type: fontTokens.length > 0 || fontSizeTokens.length > 0,
    surfaces: surfaceTokens.length > 0,
    shape: radiusTokens.length > 0 || spacingTokens.length > 0 || borderTokens.length > 0,
    states: stateTokens.length > 0,
    elevation: shadowTokens.length > 0,
    motion: motionTokens.length > 0,
    export: true,
  }
  const availableTabs = TABS.filter((tab) => tabCapabilities[tab.id])
  const resolvedActiveTab = availableTabs.some((tab) => tab.id === activeTab)
    ? activeTab
    : availableTabs[0]?.id ?? 'colors'
  const matchingPresetIndex = PRESETS.findIndex((preset) => {
    return PRESET_CSS_VARS.every((cssVar) => {
      const presetValue = preset.overrides[cssVar] ?? getTokenDefault(cssVar) ?? ''
      return themeValuesEqual(theme.getToken(cssVar), presetValue)
    })
  })
  const resolvedPresetIndex = matchingPresetIndex >= 0 ? matchingPresetIndex : presetIndex
  const presetPreviewCssVar = PRESET_CSS_VARS[0]
  const customPresetDot = presetPreviewCssVar ? theme.getToken(presetPreviewCssVar) : 'transparent'
  const activeBodyFont = bodyFontToken ? theme.getToken(bodyFontToken.cssVar) : ''
  const activeDisplayFont = displayFontToken ? theme.getToken(displayFontToken.cssVar) : ''
  const matchingFontPairingIndex = bodyFontToken && displayFontToken
    ? FONT_PAIRINGS.findIndex((pairing) => (
        pairing.body === activeBodyFont && pairing.display === activeDisplayFont
      ))
    : -1
  const resolvedFontPairingIndex = matchingFontPairingIndex >= 0
    ? matchingFontPairingIndex
    : fontPairingIndex

  const modifiedCount = THEME_TOKENS.filter((token) => theme.isModified(token.cssVar)).length
  const tabModifiedCounts: Record<Tab, number> = {
    colors: colorTokens.filter((token) => theme.isModified(token.cssVar)).length,
    type: [...fontTokens, ...fontSizeTokens].filter((token) => theme.isModified(token.cssVar)).length,
    surfaces: surfaceTokens.filter((token) => theme.isModified(token.cssVar)).length,
    shape: [...radiusTokens, ...spacingTokens, ...borderTokens]
      .filter((token) => theme.isModified(token.cssVar)).length,
    states: stateTokens.filter((token) => theme.isModified(token.cssVar)).length,
    elevation: shadowTokens.filter((token) => theme.isModified(token.cssVar)).length,
    motion: motionTokens.filter((token) => theme.isModified(token.cssVar)).length,
    export: modifiedCount,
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

  // Close on click outside
  useEffect(() => {
    if (!open) return
    const handleMouseDown = (e: MouseEvent) => {
      if (
        popoverRef.current && !popoverRef.current.contains(e.target as Node) &&
        triggerRef.current && !triggerRef.current.contains(e.target as Node)
      ) {
        closeEditor(false)
      }
    }
    document.addEventListener('mousedown', handleMouseDown)
    return () => document.removeEventListener('mousedown', handleMouseDown)
  }, [closeEditor, open])

  // Shuffle handlers
  const shuffleColors = () => {
    const variation = createRandomColorVariation({
      background: theme.getToken(THEME_EDITOR_CONFIG.roles.background),
    })
    theme.batchSetTokens(variation.overrides)
  }

  const applyFontPairing = (index: number) => {
    if (!bodyFontToken || !displayFontToken) return
    const pair = FONT_PAIRINGS[index]
    setFontPairingIndex(index)
    loadPairFonts(pair)
    theme.batchSetTokens({
      [bodyFontToken.cssVar]: pair.body,
      [displayFontToken.cssVar]: pair.display,
    })
  }

  const applyColorPreset = (index: number) => {
    setPresetIndex(index)
    theme.applyPreset(PRESETS[index].overrides, PRESET_CSS_VARS)
  }

  const shuffleType = () => {
    applyFontPairing(Math.floor(Math.random() * FONT_PAIRINGS.length))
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
      bodyFontCssVar: bodyFontToken?.cssVar,
      displayFontCssVar: displayFontToken?.cssVar,
      currentFontPairingIndex: resolvedFontPairingIndex,
    })

    if (variation.fontPairingIndex !== null) {
      setFontPairingIndex(variation.fontPairingIndex)
      loadPairFonts(FONT_PAIRINGS[variation.fontPairingIndex])
    }

    setGeneratedDirection(variation.label)
    theme.batchSetTokens(variation.overrides)
  }

  return (
    <>
      {/* Trigger button — always visible */}
      <button
        type="button"
        ref={triggerRef}
        onClick={() => setOpen((isOpen) => !isOpen)}
        className={`fixed right-4 bottom-4 z-[9998] w-11 h-11 flex items-center justify-center rounded-full shadow-lg transition-colors ${
          open
            ? 'bg-primary text-primary-foreground'
            : 'bg-foreground text-background hover:bg-foreground/80'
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

      {/* Popover panel */}
      <div
        id="theme-editor-panel"
        ref={popoverRef}
        role="dialog"
        aria-labelledby="theme-editor-title"
        aria-hidden={!open}
        inert={!open}
        className={`fixed right-4 bottom-16 z-[9998] h-[min(720px,calc(100vh-5rem))] w-[400px] max-w-[calc(100vw-2rem)] bg-popover rounded-xl shadow-2xl border border-border flex flex-col transition-all duration-200 ease-out ${
          open
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-2 pointer-events-none'
        }`}
      >
        {/* Arrow pointing down to trigger */}
        <div className="absolute right-3.5 -bottom-2 w-4 h-4 rotate-45 border-r border-b border-border bg-popover" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-3 py-2.5 flex-shrink-0">
          <div className="flex items-center gap-2">
            <h2 id="theme-editor-title" className="text-sm font-bold text-foreground">Theme</h2>
            {modifiedCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-[10px] font-bold bg-primary/15 text-primary rounded-full">
                {modifiedCount}
              </span>
            )}
          </div>
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={theme.undo}
              disabled={!theme.canUndo}
              className="p-1.5 text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              title="Undo (⌘Z)"
              aria-label="Undo theme change"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={theme.redo}
              disabled={!theme.canRedo}
              className="p-1.5 text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              title="Redo (⌘⇧Z)"
              aria-label="Redo theme change"
            >
              <Redo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={shuffleAll}
              className="p-1.5 text-muted-foreground hover:text-primary transition-colors"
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
              className="p-1.5 text-muted-foreground transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30"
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
                className="p-1.5 text-muted-foreground hover:text-foreground transition-colors"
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
              className="p-1.5 text-muted-foreground hover:text-foreground transition-colors"
              title="Close"
              aria-label="Close theme editor"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Two compact rows keep every capability and its change count visible. */}
        <div className="grid flex-shrink-0 grid-cols-4 gap-1 px-3 py-2" role="tablist" aria-label="Theme token groups">
          {availableTabs.map((tab) => {
            const isSelected = resolvedActiveTab === tab.id
            const activeCount = tabModifiedCounts[tab.id]

            return (
              <button
                type="button"
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                role="tab"
                aria-label={`${tab.label}${activeCount > 0 ? `, ${activeCount} active changes` : ''}`}
                aria-selected={isSelected}
                aria-controls={`theme-editor-${tab.id}-panel`}
                className={`flex min-h-8 min-w-0 items-center justify-center gap-1 rounded-md border px-1.5 text-[10px] font-semibold transition-colors ${
                  isSelected
                    ? 'border-foreground bg-foreground text-background shadow-sm'
                    : 'border-border/60 bg-secondary/35 text-muted-foreground hover:border-border hover:bg-secondary hover:text-foreground'
                }`}
              >
                <span className="truncate">{tab.label}</span>
                {activeCount > 0 && (
                  <span
                    aria-hidden="true"
                    className={`grid h-4 min-w-4 place-items-center rounded px-1 text-[9px] font-bold tabular-nums ${
                      isSelected
                        ? 'bg-background/20 text-background'
                        : 'bg-primary/15 text-primary'
                    }`}
                  >
                    {activeCount}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* Scrollable controls */}
        <div
          id={`theme-editor-${resolvedActiveTab}-panel`}
          role="tabpanel"
          className="flex-1 overflow-y-auto px-3 py-2 min-h-0"
        >
          {resolvedActiveTab === 'colors' && (
            <div>
              <div className="mb-3 rounded-lg bg-secondary/60 p-1">
                <div className="mb-1 px-2 pt-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                  Color preset
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      const previous = (resolvedPresetIndex - 1 + PRESETS.length) % PRESETS.length
                      applyColorPreset(previous)
                    }}
                    className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-popover hover:text-foreground"
                    title="Previous preset"
                    aria-label="Previous color preset"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <div className="relative flex min-w-0 flex-1 items-center rounded-md border border-border bg-popover focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/30">
                    <span
                      className="pointer-events-none absolute left-3 h-3 w-3 rounded-full border border-black/10"
                      style={{
                        backgroundColor: matchingPresetIndex >= 0
                          ? PRESETS[matchingPresetIndex].dot
                          : customPresetDot,
                      }}
                    />
                    <select
                      aria-label="Color preset"
                      value={matchingPresetIndex >= 0 ? matchingPresetIndex : ''}
                      onChange={(event) => applyColorPreset(Number(event.target.value))}
                      className="h-8 min-w-0 flex-1 appearance-none bg-transparent pl-8 pr-8 text-xs font-medium text-secondary-foreground outline-none"
                    >
                      {matchingPresetIndex < 0 && <option value="" disabled>Custom colors</option>}
                      {PRESETS.map((preset, index) => (
                        <option key={preset.name} value={index}>{preset.name}</option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = (resolvedPresetIndex + 1) % PRESETS.length
                      applyColorPreset(next)
                    }}
                    className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-popover hover:text-foreground"
                    title="Next preset"
                    aria-label="Next color preset"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-muted-foreground">Color tokens</span>
                <button
                  type="button"
                  onClick={shuffleColors}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
                  title="Randomize colors"
                >
                  <Shuffle className="w-3.5 h-3.5" />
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
          )}

          {resolvedActiveTab === 'type' && (
            <div>
              {bodyFontToken && displayFontToken && (
                <div className="mb-4 rounded-lg bg-secondary/60 p-1">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="px-2 pt-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Font pairing</span>
                    <span className="px-2 pt-1 text-[10px] tabular-nums text-muted-foreground">
                      {resolvedFontPairingIndex + 1} / {FONT_PAIRINGS.length}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        const previous = (resolvedFontPairingIndex - 1 + FONT_PAIRINGS.length) % FONT_PAIRINGS.length
                        applyFontPairing(previous)
                      }}
                      className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-popover hover:text-foreground"
                      title="Previous font pairing"
                      aria-label="Previous font pairing"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <div className="relative flex min-w-0 flex-1 items-center rounded-md border border-border bg-popover focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/30">
                      <select
                        aria-label="Font pairing"
                        value={matchingFontPairingIndex >= 0 ? matchingFontPairingIndex : ''}
                        onChange={(event) => applyFontPairing(Number(event.target.value))}
                        className="h-8 min-w-0 flex-1 appearance-none bg-transparent px-3 pr-8 text-xs font-medium text-secondary-foreground outline-none"
                      >
                        {matchingFontPairingIndex < 0 && <option value="" disabled>Custom pairing</option>}
                        {FONT_PAIRINGS.map((pairing, index) => (
                          <option key={pairing.name} value={index}>{pairing.name}</option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const next = (resolvedFontPairingIndex + 1) % FONT_PAIRINGS.length
                        applyFontPairing(next)
                      }}
                      className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-popover hover:text-foreground"
                      title="Next font pairing"
                      aria-label="Next font pairing"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
              <div className="flex items-center justify-between mb-2">
                <div>
                  <div className="text-xs font-medium text-muted-foreground">Font families</div>
                  <div className="text-[10px] text-muted-foreground">
                    Choose from {GOOGLE_FONT_FAMILY_OPTIONS.length} Google fonts or type any name.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={shuffleType}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
                  title="Randomize both fonts"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  Shuffle both
                </button>
              </div>
              <div className="space-y-4">
                {fontTokens.map((token) => (
                  <FontControl
                    key={token.cssVar}
                    token={token}
                    value={theme.getToken(token.cssVar)}
                    options={FONT_FAMILY_OPTIONS}
                    modified={theme.isModified(token.cssVar)}
                    onChange={(v) => theme.setToken(token.cssVar, v)}
                    onReset={() => theme.resetToken(token.cssVar)}
                    onShuffle={() => shuffleFont(token.cssVar, FONT_FAMILY_OPTIONS)}
                  />
                ))}
              </div>
              <div className="mt-3 border-t border-border/50 pt-2">
                <div className="mb-1 text-xs font-medium text-muted-foreground">
                  Font sizes
                </div>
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
            </div>
          )}

          {resolvedActiveTab === 'surfaces' && (
            <div>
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
                ]}
              />
            </div>
          )}

          {resolvedActiveTab === 'shape' && (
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
          )}

          {resolvedActiveTab === 'states' && (
            <div>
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
            </div>
          )}

          {resolvedActiveTab === 'elevation' && (
            <div>
              <div className="mb-1 text-xs font-medium text-muted-foreground">Elevation</div>
              <TokenControlList
                tokens={shadowTokens}
                getValue={theme.getToken}
                isModified={theme.isModified}
                onChange={theme.setToken}
                onReset={theme.resetToken}
              />
            </div>
          )}

          {resolvedActiveTab === 'motion' && (
            <div>
              <div className="mb-1 text-xs font-medium text-muted-foreground">Motion</div>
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
            </div>
          )}

          {resolvedActiveTab === 'export' && (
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
          )}
        </div>
      </div>
    </>
  )
}
