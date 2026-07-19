import { RotateCcw } from 'lucide-react'
import type { ThemeToken } from '../../lib/theme-defaults'

interface ColorControlProps {
  token: ThemeToken
  value: string
  modified: boolean
  onChange: (value: string) => void
  onReset: () => void
}

export default function ColorControl({ token, value, modified, onChange, onReset }: ColorControlProps) {
  return (
    <div className="flex min-h-11 items-center gap-2 py-1">
      <input
        type="color"
        aria-label={token.label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-8 w-8 flex-shrink-0 cursor-pointer rounded-md border border-border p-0.5"
        title={token.label}
      />
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <div className="min-w-0 flex-1 truncate text-xs font-medium text-foreground">{token.label}</div>
        <input
          type="text"
          aria-label={`${token.label} hex`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-20 border-b border-transparent bg-transparent py-1 text-right font-mono text-[10px] uppercase text-muted-foreground hover:border-border focus:border-primary focus:outline-none"
          spellCheck={false}
        />
      </div>
      {modified && (
        <button
          type="button"
          onClick={onReset}
          className="grid h-7 w-7 flex-shrink-0 place-items-center text-muted-foreground transition-colors hover:text-foreground"
          title={`Reset to ${token.defaultValue}`}
          aria-label={`Reset ${token.label}`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  )
}
