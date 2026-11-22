import { useId, useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import type { ThemeToken } from '../../lib/theme-defaults'
import {
  hasBalancedParentheses,
  isCssColor,
  isPartialHex,
  normalizeHex,
  resolveCssColor,
  serializeColor,
  toHex,
} from './color'

/** Full label, plus the token's description when it has one, for truncated rows. */
export function getTokenTitle(token: ThemeToken): string {
  return token.description ? `${token.label}: ${token.description}` : token.label
}

interface ResetButtonProps {
  label: string
  defaultValue: string
  onReset: () => void
}

/** Always sits right after the label, so the value column never moves when a token changes. */
export function ResetButton({ label, defaultValue, onReset }: ResetButtonProps) {
  return (
    <button
      type="button"
      className="te-icon-button te-icon-button--sm"
      onClick={onReset}
      title={`Reset to ${defaultValue}`}
      aria-label={`Reset ${label}`}
    >
      <RotateCcw aria-hidden="true" />
    </button>
  )
}

interface ColorSwatchProps {
  value: string
  label: string
  onPick: (hex: string, alpha: number) => void
}

/**
 * Paints the token's real CSS value, so translucent and derived colors show as they
 * are, and opens the native picker on click.
 */
export function ColorSwatch({ value, label, onPick }: ColorSwatchProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const alphaRef = useRef(1)

  // The native picker only takes an opaque hex. Resolve it just before it can open.
  const syncPicker = () => {
    const resolved = resolveCssColor(value)
    if (!resolved || !inputRef.current) return
    alphaRef.current = resolved.alpha
    inputRef.current.value = toHex(resolved).toLowerCase()
  }

  return (
    <span className="te-swatch">
      <span className="te-swatch-color" style={{ background: value }} aria-hidden="true" />
      <input
        ref={inputRef}
        type="color"
        defaultValue="#000000"
        aria-label={`Pick ${label}`}
        title={`Pick ${label.toLowerCase()}`}
        onPointerDown={syncPicker}
        onFocus={syncPicker}
        onChange={(event) => onPick(event.target.value, alphaRef.current)}
      />
    </span>
  )
}

interface ColorTokenRowProps {
  token: ThemeToken
  value: string
  modified: boolean
  /** hex: a compact field for plain colors. css: a wider field for any CSS color. */
  variant: 'hex' | 'css'
  onChange: (value: string) => void
  onReset: () => void
}

export function ColorTokenRow({ token, value, modified, variant, onChange, onReset }: ColorTokenRowProps) {
  const fieldId = useId()
  const descriptionId = useId()
  // Text being typed. Only valid colors reach the theme, so the page never flashes a half-typed value.
  const [draft, setDraft] = useState<string | null>(null)
  // Free-form tokens that are not colors (a shadow or an easing) get a plain field.
  const isColorToken = variant === 'hex' || isCssColor(token.defaultValue)
  const draftIsInvalid = draft !== null && (isColorToken ? !isCssColor(draft) : !hasBalancedParentheses(draft))

  const commit = (nextValue: string) => {
    const trimmed = nextValue.trim()
    onChange(normalizeHex(trimmed) ?? trimmed)
  }

  const handleTextChange = (nextValue: string) => {
    setDraft(nextValue)
    if (!isColorToken) {
      // Free-form values cannot be validated, but an open parenthesis would break an export.
      if (hasBalancedParentheses(nextValue)) onChange(nextValue)
      return
    }
    if (isCssColor(nextValue) && !isPartialHex(nextValue)) commit(nextValue)
  }

  const handleBlur = () => {
    // Short hex such as #abc is complete once the field is left.
    if (draft !== null && isColorToken && isCssColor(draft) && isPartialHex(draft)) commit(draft)
    setDraft(null)
  }

  return (
    <div className="te-row">
      {isColorToken && (
        <ColorSwatch
          value={value}
          label={token.label}
          onPick={(hex, alpha) => {
            setDraft(null)
            onChange(variant === 'hex' ? serializeColor(hex, 1) : serializeColor(hex, alpha))
          }}
        />
      )}
      <label
        htmlFor={fieldId}
        className="te-row-label"
        title={getTokenTitle(token)}
        data-described={token.description ? 'true' : undefined}
      >
        {token.label}
      </label>
      {modified && <ResetButton label={token.label} defaultValue={token.defaultValue} onReset={onReset} />}
      <input
        id={fieldId}
        type="text"
        className={`te-field te-field--${variant}`}
        value={draft ?? value}
        title={draft ?? value}
        onChange={(event) => handleTextChange(event.target.value)}
        onBlur={handleBlur}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.currentTarget.blur()
          // Escape first drops an unfinished edit; with nothing pending it closes the editor.
          if (event.key === 'Escape' && draft !== null && (draftIsInvalid || (isColorToken && isPartialHex(draft)))) {
            event.stopPropagation()
            setDraft(null)
          }
        }}
        aria-invalid={draftIsInvalid || undefined}
        aria-describedby={token.description ? descriptionId : undefined}
        data-modified={modified}
        spellCheck={false}
        autoComplete="off"
        autoCapitalize="off"
      />
      {token.description && (
        <span id={descriptionId} className="te-sr-only">{token.description}</span>
      )}
    </div>
  )
}
