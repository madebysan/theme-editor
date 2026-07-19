import { useEffect, useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import type { ThemeToken } from '../../lib/theme-defaults'

interface CssValueControlProps {
  token: ThemeToken
  value: string
  modified: boolean
  onChange: (value: string) => void
  onReset: () => void
}

interface ResolvedColor {
  hex: string
  alpha: number
}

function rgbToHex(red: number, green: number, blue: number): string {
  return `#${[red, green, blue]
    .map((channel) => Math.round(channel).toString(16).padStart(2, '0'))
    .join('')}`
}

function parseResolvedColor(value: string): ResolvedColor | null {
  const match = value.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)$/i)
  if (match) {
    return {
      hex: rgbToHex(Number(match[1]), Number(match[2]), Number(match[3])),
      alpha: match[4] === undefined ? 1 : Number(match[4]),
    }
  }

  const srgbMatch = value.match(/^color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\)$/i)
  if (!srgbMatch) return null

  return {
    hex: rgbToHex(
      Number(srgbMatch[1]) * 255,
      Number(srgbMatch[2]) * 255,
      Number(srgbMatch[3]) * 255,
    ),
    alpha: srgbMatch[4] === undefined ? 1 : Number(srgbMatch[4]),
  }
}

function serializePickerColor(hex: string, alpha: number): string {
  if (alpha >= 1) return hex.toUpperCase()

  const red = Number.parseInt(hex.slice(1, 3), 16)
  const green = Number.parseInt(hex.slice(3, 5), 16)
  const blue = Number.parseInt(hex.slice(5, 7), 16)
  return `rgba(${red}, ${green}, ${blue}, ${Number(alpha.toFixed(3))})`
}

export default function CssValueControl({
  token,
  value,
  modified,
  onChange,
  onReset,
}: CssValueControlProps) {
  const previewRef = useRef<HTMLSpanElement>(null)
  const [resolvedColor, setResolvedColor] = useState<ResolvedColor>({ hex: '#000000', alpha: 1 })

  useEffect(() => {
    const resolveColor = () => {
      if (!previewRef.current) return
      const nextColor = parseResolvedColor(getComputedStyle(previewRef.current).backgroundColor)
      if (nextColor) setResolvedColor(nextColor)
    }

    resolveColor()
    const rootStyleObserver = new MutationObserver(resolveColor)
    rootStyleObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['style'],
    })

    return () => rootStyleObserver.disconnect()
  }, [value])

  return (
    <div className="flex min-h-11 items-center gap-2 py-1" title={token.description}>
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <span ref={previewRef} className="sr-only" style={{ backgroundColor: value }} aria-hidden="true" />
        <input
          type="color"
          value={resolvedColor.hex}
          onChange={(event) => onChange(serializePickerColor(event.target.value, resolvedColor.alpha))}
          className="h-8 w-8 flex-shrink-0 cursor-pointer rounded-md border border-border p-0.5"
          aria-label={`Pick ${token.label}`}
          title={`Pick ${token.label.toLowerCase()}`}
        />
        <label htmlFor={`theme-token-${token.cssVar}`} className="min-w-0 flex-1 truncate text-xs font-medium text-foreground">
          {token.label}
        </label>
      </div>
      <input
        id={`theme-token-${token.cssVar}`}
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-describedby={token.description ? `theme-token-${token.cssVar}-description` : undefined}
        className="h-8 w-40 rounded-md border border-border bg-popover px-2 text-[10px] text-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
        spellCheck={false}
      />
      {token.description && (
        <span id={`theme-token-${token.cssVar}-description`} className="sr-only">{token.description}</span>
      )}
      {modified && (
        <button
          type="button"
          onClick={onReset}
          className="grid h-7 w-7 flex-shrink-0 place-items-center text-muted-foreground transition-colors hover:text-foreground"
          title={`Reset to ${token.defaultValue}`}
          aria-label={`Reset ${token.label}`}
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  )
}
