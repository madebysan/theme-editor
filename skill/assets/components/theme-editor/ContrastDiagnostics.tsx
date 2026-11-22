import { useEffect, useState } from 'react'
import { Check, Minus, TriangleAlert, X } from 'lucide-react'
import {
  compositeOver,
  contrastRatio,
  formatContrastRatio,
  getContrastLevel,
  resolveCssColor,
  type ContrastLevel,
  type RgbaColor,
} from './color'

interface ContrastPair {
  label: string
  /** Any CSS color, usually a var() reference to a host token. */
  foreground: string
  background: string
}

interface ContrastDiagnosticsProps {
  pairs: ContrastPair[]
  /** The page surface translucent colors sit on. */
  surface: string
  /** Changes whenever the applied theme changes, so the pairs are measured again. */
  revision: string
}

const WHITE: RgbaColor = { red: 255, green: 255, blue: 255, alpha: 1 }

const VERDICTS: Record<ContrastLevel, { label: string; spoken: string; icon: typeof Check }> = {
  pass: { label: 'Passes AA', spoken: 'passes AA for body text', icon: Check },
  large: { label: 'Large text', spoken: 'passes AA for large text only', icon: TriangleAlert },
  fail: { label: 'Fails AA', spoken: 'fails AA', icon: X },
}

/** Measures the pair as it renders: translucent colors are flattened onto what is behind them. */
function measureContrast(foregroundValue: string, backgroundValue: string, surface: string): number | null {
  const background = resolveCssColor(backgroundValue)
  const foreground = resolveCssColor(foregroundValue)
  if (!background || !foreground) return null

  const page = resolveCssColor(surface) ?? WHITE
  const opaqueBackground = background.alpha < 1
    ? compositeOver(background, { ...page, alpha: 1 })
    : background
  const opaqueForeground = foreground.alpha < 1
    ? compositeOver(foreground, opaqueBackground)
    : foreground
  return contrastRatio(opaqueForeground, opaqueBackground)
}

export default function ContrastDiagnostics({ pairs, surface, revision }: ContrastDiagnosticsProps) {
  const [ratios, setRatios] = useState<(number | null)[]>([])
  // One string holds everything a measurement depends on, so the effect has a single dependency.
  const measureKey = JSON.stringify({
    surface,
    revision,
    colors: pairs.map((pair) => [pair.foreground, pair.background]),
  })

  // The theme hook writes edited tokens to the page in its own effect, which runs after
  // this one. A microtask waits for that without depending on timers or animation frames.
  useEffect(() => {
    const request = JSON.parse(measureKey) as { surface: string; colors: [string, string][] }
    let cancelled = false
    queueMicrotask(() => {
      if (cancelled) return
      setRatios(request.colors.map(([foreground, background]) => (
        measureContrast(foreground, background, request.surface)
      )))
    })
    return () => {
      cancelled = true
    }
  }, [measureKey])

  return (
    <div className="te-group">
      <div className="te-group-header">
        <span className="te-group-label">Contrast</span>
        <span className="te-group-meta">AA body text needs 4.5:1</span>
      </div>
      <ul className="te-contrast" role="list">
        {pairs.map((pair, index) => {
          const ratio = ratios[index] ?? null
          const level = ratio === null ? null : getContrastLevel(ratio)
          const verdict = level ? VERDICTS[level] : null
          const VerdictIcon = verdict?.icon ?? Minus

          return (
            <li key={pair.label} className="te-contrast-row">
              <span
                className="te-contrast-sample"
                style={{ background: pair.background, color: pair.foreground }}
                aria-hidden="true"
              >
                Aa
              </span>
              <span className="te-contrast-label" title={pair.label}>{pair.label}</span>
              <span className="te-contrast-ratio" aria-hidden="true">
                {ratio === null ? '–' : formatContrastRatio(ratio)}
              </span>
              <span className="te-verdict" data-level={level ?? undefined} aria-hidden="true">
                <VerdictIcon />
                {verdict?.label ?? 'Not a color'}
              </span>
              <span className="te-sr-only">
                {ratio === null || !verdict
                  ? 'could not be measured'
                  : `${formatContrastRatio(ratio).replace(':', ' to ')}, ${verdict.spoken}`}
              </span>
            </li>
          )
        })}
      </ul>
      <p className="te-hint te-hint--after">
        Measured as rendered. Translucent colors are flattened onto the page surface.
      </p>
    </div>
  )
}
