import { useId, type CSSProperties } from 'react'
import { Minus, Plus } from 'lucide-react'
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
  const numericValue = toSliderValue?.(value) ?? parseNumericValue(value)
  const displayValue = (nextValue: number) => formatValue?.(nextValue) ?? `${nextValue}${unit}`
  const commitValue = (nextValue: number) => {
    onChange(serializeValue?.(nextValue) ?? `${nextValue}${unit}`)
  }
  const progress = max > min
    ? Math.min(100, Math.max(0, ((numericValue - min) / (max - min)) * 100))
    : 0
  // The filled part of the track is drawn from this value.
  const rangeStyle: RangeProperties = { '--te-range-progress': `${progress}%` }

  return (
    <div className="te-range-row">
      <div className="te-row">
        <label
          htmlFor={sliderId}
          className="te-row-label"
          title={getTokenTitle(token)}
          data-described={token.description ? 'true' : undefined}
        >
          {token.label}
        </label>
        {modified && <ResetButton label={token.label} defaultValue={token.defaultValue} onReset={onReset} />}
        <div className="te-stepper">
          <button
            type="button"
            className="te-icon-button te-icon-button--sm"
            onClick={() => commitValue(Math.max(min, numericValue - step))}
            disabled={numericValue <= min}
            aria-label={`Decrease ${token.label}`}
            title={`Decrease ${token.label.toLowerCase()}`}
          >
            <Minus aria-hidden="true" />
          </button>
          <output htmlFor={sliderId} className="te-stepper-value" data-modified={modified}>
            {displayValue(numericValue)}
          </output>
          <button
            type="button"
            className="te-icon-button te-icon-button--sm"
            onClick={() => commitValue(Math.min(max, numericValue + step))}
            disabled={numericValue >= max}
            aria-label={`Increase ${token.label}`}
            title={`Increase ${token.label.toLowerCase()}`}
          >
            <Plus aria-hidden="true" />
          </button>
        </div>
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
      {token.description && (
        <span id={descriptionId} className="te-sr-only">{token.description}</span>
      )}
    </div>
  )
}
