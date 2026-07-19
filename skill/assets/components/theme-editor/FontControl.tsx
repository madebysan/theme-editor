import { useEffect } from 'react'
import { ChevronDown, RotateCcw, Shuffle } from 'lucide-react'
import type { ThemeToken } from '../../lib/theme-defaults'
import { THEME_EDITOR_CONFIG } from '../../lib/theme-config'
import { loadGoogleFont } from '../../lib/theme-presets'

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
  const selectedOption = options.includes(value) ? value : ''

  // Debouncing avoids requesting a partial font name on every keystroke.
  useEffect(() => {
    const fontName = extractPrimaryFont(value)
    if (!fontName) return

    const timeout = window.setTimeout(() => loadGoogleFont(fontName), 350)
    return () => window.clearTimeout(timeout)
  }, [value])

  return (
    <div className="py-1.5">
      <div className="mb-1 flex items-center gap-2">
        <div className="text-xs font-medium text-foreground">{token.label}</div>
        {modified && (
          <button
            type="button"
            onClick={onReset}
            className="grid h-6 w-6 place-items-center text-muted-foreground transition-colors hover:text-foreground"
            title="Reset to default"
            aria-label={`Reset ${token.label}`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        )}
        <button
          type="button"
          onClick={onShuffle}
          className="ml-auto flex min-h-7 items-center gap-1 px-1.5 text-[10px] text-muted-foreground transition-colors hover:text-primary"
          title={`Randomize ${token.label.toLowerCase()}`}
          aria-label={`Shuffle ${token.label}`}
        >
          <Shuffle className="h-3.5 w-3.5" />
          Shuffle
        </button>
      </div>
      <div className="flex">
        <input
          type="text"
          aria-label={token.label}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-8 min-w-0 flex-1 rounded-l-md border border-border bg-popover px-2 font-mono text-xs text-foreground transition-colors focus:z-10 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
          spellCheck={false}
          placeholder="Type any Google Font"
        />
        <div
          className="relative grid h-8 w-9 flex-shrink-0 place-items-center rounded-r-md border border-l-0 border-border bg-secondary/40 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-within:z-10 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/30"
          title={`Choose from ${options.length} font stacks`}
        >
          <select
            aria-label={`Choose ${token.label}`}
            value={selectedOption}
            onChange={(event) => onChange(event.target.value)}
            className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
          >
            {!selectedOption && <option value="" disabled>Custom font</option>}
            {options.map((option) => (
              <option key={option} value={option}>{getFontOptionLabel(option)}</option>
            ))}
          </select>
          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
        </div>
      </div>
    </div>
  )
}
