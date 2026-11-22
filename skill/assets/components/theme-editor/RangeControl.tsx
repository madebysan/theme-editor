import { useId, useState, type CSSProperties } from 'react'
import type { ThemeToken } from '../../lib/theme-defaults'
import { ResetButton, getTokenTitle } from './controls'

interface RangeControlProps {
  token: ThemeToken
  value: string
  modified: boolean
  onChange: (value: string) => void
  onReset: () => void
  min: number
  max: number
  step: number
  unit: string
  formatValue?: (value: number) => string
  toSliderValue?: (value: string) => number
  serializeValue?: (value: number) => string
}

type RangeProperties = CSSProperties & Record<'--te-range-progress', string>

function parseNumericValue(value: string): number {
  return parseFloat(value) || 0
}

/** Reads a typed number, with or without its unit, and accepts a decimal comma. */
function parseTypedNumber(text: string): number | null {
  const parsed = Number.parseFloat(text.trim().replace(',', '.'))
  return Number.isFinite(parsed) ? parsed : null
}

export default function RangeControl({
  token,
  value,
  modified,
  onChange,
  onReset,
  min,
  max,
  step,
  unit,
  formatValue,
  toSliderValue,
  serializeValue,
}: RangeControlProps) {
  const sliderId = useId()
  const descriptionId = useId()
  // Text being typed into the value field; it reaches the theme on Enter or blur.
  const [draft, setDraft] = useState<string | null>(null)
  const numericValue = toSliderValue?.(value) ?? parseNumericValue(value)
  const displayValue = (nextValue: number) => formatValue?.(nextValue) ?? `${nextValue}${unit}`
  const commitValue = (nextValue: number) => {
    // Typed values may sit between slider steps; keep them inside the token's range.
    const bounded = Math.min(max, Math.max(min, Math.round(nextValue * 1000) / 1000))
    onChange(serializeValue?.(bounded) ?? `${bounded}${unit}`)
  }
  const commitDraft = () => {
    if (draft === null) return
    const typed = parseTypedNumber(draft)
    if (typed !== null) commitValue(typed)
    setDraft(null)
  }
  const draftIsInvalid = draft !== null && parseTypedNumber(draft) === null
  const progress = max > min
    ? Math.min(100, Math.max(0, ((numericValue - min) / (max - min)) * 100))
    : 0
  // The filled part of the track is drawn from this value.
  const rangeStyle: RangeProperties = { '--te-range-progress': `${progress}%` }

  return (
    <div className="te-range-row">
      <div className="te-range-label">
        <label
          htmlFor={sliderId}
          className="te-row-label"
          title={getTokenTitle(token)}
          data-described={token.description ? 'true' : undefined}
        >
          {token.label}
        </label>
        {modified && <ResetButton label={token.label} defaultValue={token.defaultValue} onReset={onReset} />}
      </div>
      <input
        id={sliderId}
        type="range"
        className="te-range"
        style={rangeStyle}
        min={min}
        max={max}
        step={step}
        value={numericValue}
        aria-valuetext={displayValue(numericValue)}
        aria-describedby={token.description ? descriptionId : undefined}
        onChange={(event) => commitValue(Number(event.currentTarget.value))}
      />
      <input
        type="text"
        inputMode="decimal"
        className="te-field te-field--number"
        value={draft ?? displayValue(numericValue)}
        aria-label={`${token.label} value`}
        title={`Type a value from ${displayValue(min)} to ${displayValue(max)}`}
        aria-invalid={draftIsInvalid || undefined}
        data-modified={modified}
        spellCheck={false}
        autoComplete="off"
        onFocus={(event) => event.currentTarget.select()}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commitDraft}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.currentTarget.blur()
          if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
            event.preventDefault()
            setDraft(null)
            commitValue(numericValue + (event.key === 'ArrowUp' ? step : -step))
          }
          // Escape first drops an unfinished edit; with nothing pending it closes the editor.
          if (event.key === 'Escape' && draft !== null) {
            event.stopPropagation()
            setDraft(null)
          }
        }}
      />
      {token.description && (
        <span id={descriptionId} className="te-sr-only">{token.description}</span>
      )}
    </div>
  )
}
