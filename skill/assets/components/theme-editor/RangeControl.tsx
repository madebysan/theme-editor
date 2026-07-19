import { Minus, Plus, RotateCcw } from 'lucide-react'
import type { ThemeToken } from '../../lib/theme-defaults'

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
  const numericValue = toSliderValue?.(value) ?? parseNumericValue(value)
  const displayValue = (nextValue: number) => formatValue?.(nextValue) ?? `${nextValue}${unit}`
  const commitValue = (nextValue: number) => {
    onChange(serializeValue?.(nextValue) ?? `${nextValue}${unit}`)
  }

  return (
    <div className="py-1.5" title={token.description}>
      <div className="mb-0.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-foreground">{token.label}</span>
          {modified && (
            <button
              type="button"
              onClick={onReset}
              className="grid h-6 w-6 place-items-center text-muted-foreground transition-colors hover:text-foreground"
              title={`Reset to ${token.defaultValue}`}
              aria-label={`Reset ${token.label}`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => commitValue(Math.max(min, numericValue - step))}
            disabled={numericValue <= min}
            className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30"
            aria-label={`Decrease ${token.label}`}
            title={`Decrease ${token.label.toLowerCase()}`}
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="w-11 text-center font-mono text-[10px] tabular-nums text-muted-foreground">
            {displayValue(numericValue)}
          </span>
          <button
            type="button"
            onClick={() => commitValue(Math.min(max, numericValue + step))}
            disabled={numericValue >= max}
            className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30"
            aria-label={`Increase ${token.label}`}
            title={`Increase ${token.label.toLowerCase()}`}
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      <input
        type="range"
        aria-label={token.label}
        min={min}
        max={max}
        step={step}
        value={numericValue}
        aria-describedby={token.description ? `theme-range-${token.cssVar}-description` : undefined}
        onInput={(event) => {
          const nextValue = Number(event.currentTarget.value)
          commitValue(nextValue)
        }}
        className="block h-4 w-full cursor-pointer accent-primary"
      />
      {token.description && (
        <span id={`theme-range-${token.cssVar}-description`} className="sr-only">{token.description}</span>
      )}
    </div>
  )
}
