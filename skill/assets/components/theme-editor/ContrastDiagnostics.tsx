interface ContrastPair {
  label: string
  foreground: string
  background: string
}

interface ContrastDiagnosticsProps {
  pairs: ContrastPair[]
}

interface RgbColor {
  red: number
  green: number
  blue: number
}

function parseHexColor(value: string): RgbColor | null {
  const normalized = value.trim().replace(/^#/, '')
  const expanded = normalized.length === 3
    ? normalized.split('').map((channel) => channel.repeat(2)).join('')
    : normalized

  if (!/^[0-9a-f]{6}$/i.test(expanded)) return null

  return {
    red: Number.parseInt(expanded.slice(0, 2), 16),
    green: Number.parseInt(expanded.slice(2, 4), 16),
    blue: Number.parseInt(expanded.slice(4, 6), 16),
  }
}

function relativeLuminance(color: RgbColor): number {
  const channels = [color.red, color.green, color.blue].map((channel) => {
    const value = channel / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })

  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
}

function getContrastRatio(foreground: string, background: string): number | null {
  const foregroundColor = parseHexColor(foreground)
  const backgroundColor = parseHexColor(background)
  if (!foregroundColor || !backgroundColor) return null

  const first = relativeLuminance(foregroundColor)
  const second = relativeLuminance(backgroundColor)
  const lighter = Math.max(first, second)
  const darker = Math.min(first, second)
  return (lighter + 0.05) / (darker + 0.05)
}

export default function ContrastDiagnostics({ pairs }: ContrastDiagnosticsProps) {
  return (
    <div className="mt-3 border-t border-border/50 pt-2">
      <div className="mb-1.5 text-xs font-medium text-muted-foreground">Contrast checks</div>
      <div className="grid grid-cols-2 gap-1.5">
        {pairs.map((pair) => {
          const ratio = getContrastRatio(pair.foreground, pair.background)
          const passes = ratio !== null && ratio >= 4.5

          return (
            <div key={pair.label} className="flex min-w-0 items-center gap-1.5 rounded-md bg-secondary/50 px-2 py-1.5">
              <span
                className="h-5 w-7 flex-shrink-0 rounded border border-border"
                style={{ background: pair.background, color: pair.foreground }}
                aria-hidden="true"
              >
                <span className="grid h-full place-items-center text-[10px] font-bold">Aa</span>
              </span>
              <span className="min-w-0 flex-1 truncate text-[10px] text-secondary-foreground">{pair.label}</span>
              <span className={`text-[10px] font-bold tabular-nums ${passes ? 'text-primary' : 'text-destructive'}`}>
                {ratio === null ? 'N/A' : `${ratio.toFixed(1)}:1`}
              </span>
            </div>
          )
        })}
      </div>
      <p className="mt-1.5 text-[10px] leading-relaxed text-muted-foreground">
        AA body text target: 4.5:1. Recheck translucent colors in context.
      </p>
    </div>
  )
}
