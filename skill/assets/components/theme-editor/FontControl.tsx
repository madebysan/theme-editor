import { useEffect, useId, useState } from 'react'
import { ChevronDown, Shuffle } from 'lucide-react'
import type { ThemeToken } from '../../lib/theme-defaults'
import { THEME_EDITOR_CONFIG } from '../../lib/theme-config'
import { loadGoogleFont } from '../../lib/theme-presets'
import { ResetButton, getTokenTitle } from './controls'
import { parseTypedFontFamily } from './font'

interface FontControlProps {
  token: ThemeToken
  value: string
  options: string[]
  modified: boolean
  onChange: (value: string) => void
  onReset: () => void
  onShuffle: () => void
}

/** Extract the primary font name from a font-family string like "'Inter', system-ui, sans-serif" */
function extractPrimaryFont(fontFamily: string): string | null {
  if (fontFamily.trim().startsWith('var(')) return null
  const match = fontFamily.match(/^['"]?([^'",]+)['"]?/)
  return match ? match[1].trim() : null
}

function getFontOptionLabel(fontFamily: string): string {
  const primaryFont = extractPrimaryFont(fontFamily)
  if (primaryFont) return primaryFont

  const variableName = fontFamily.match(/var\(--font-([^)]+)\)/)?.[1]
  if (!variableName) return fontFamily
  if (THEME_EDITOR_CONFIG.fontFamilyLabels[fontFamily]) {
    return THEME_EDITOR_CONFIG.fontFamilyLabels[fontFamily]
  }
  return variableName
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

export default function FontControl({
  token,
  value,
  options,
  modified,
  onChange,
  onReset,
  onShuffle,
}: FontControlProps) {
  const inputId = useId()
  // Text being typed. Only a valid font family reaches the theme; an empty field means the original.
  const [draft, setDraft] = useState<string | null>(null)
  const draftIsInvalid = Boolean(draft?.trim()) && parseTypedFontFamily(draft ?? '') === null
  const selectedOption = options.includes(value) ? value : ''

  // Debouncing avoids requesting a partial font name on every keystroke.
  useEffect(() => {
    const fontName = extractPrimaryFont(value)
    if (!fontName) return

    const timeout = window.setTimeout(() => loadGoogleFont(fontName), 350)
    return () => window.clearTimeout(timeout)
  }, [value])

  const handleTextChange = (nextText: string) => {
    setDraft(nextText)
    const nextValue = nextText.trim() ? parseTypedFontFamily(nextText) : token.defaultValue
    if (nextValue !== null && nextValue !== value) onChange(nextValue)
  }

  return (
    <div className="te-font">
      <div className="te-row">
        <label htmlFor={inputId} className="te-row-label" title={getTokenTitle(token)}>
          {token.label}
        </label>
        {modified && <ResetButton label={token.label} defaultValue={token.defaultValue} onReset={onReset} />}
        <button
          type="button"
          className="te-icon-button te-icon-button--sm"
          onClick={onShuffle}
          title={`Shuffle ${token.label.toLowerCase()}`}
          aria-label={`Shuffle ${token.label}`}
        >
          <Shuffle aria-hidden="true" />
        </button>
      </div>
      <div className="te-combo">
        <input
          id={inputId}
          type="text"
          className="te-combo-input"
          value={draft ?? value}
          title={draft ?? value}
          onChange={(event) => handleTextChange(event.target.value)}
          onBlur={() => setDraft(null)}
          aria-invalid={draftIsInvalid || undefined}
          spellCheck={false}
          autoComplete="off"
          autoCapitalize="off"
          placeholder="Type any Google Font"
        />
        <span className="te-combo-menu" title={`Choose from ${options.length} font stacks`}>
          <select
            aria-label={`Choose ${token.label}`}
            value={selectedOption}
            onChange={(event) => {
              setDraft(null)
              onChange(event.target.value)
            }}
          >
            {!selectedOption && <option value="" disabled>Custom font</option>}
            {options.map((option) => (
              <option key={option} value={option}>{getFontOptionLabel(option)}</option>
            ))}
          </select>
          <ChevronDown aria-hidden="true" />
        </span>
      </div>
    </div>
  )
}
