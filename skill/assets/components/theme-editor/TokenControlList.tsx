import type { ThemeToken } from '../../lib/theme-defaults'
import ColorControl from './ColorControl'
import CssValueControl from './CssValueControl'
import RangeControl from './RangeControl'

interface TokenControlListProps {
  tokens: ThemeToken[]
  getValue: (cssVar: string) => string
  isModified: (cssVar: string) => boolean
  onChange: (cssVar: string, value: string) => void
  onReset: (cssVar: string) => void
}

export default function TokenControlList({
  tokens,
  getValue,
  isModified,
  onChange,
  onReset,
}: TokenControlListProps) {
  return (
    <div className="space-y-1 divide-y divide-border/50">
      {tokens.map((token) => {
        const sharedProps = {
          token,
          value: getValue(token.cssVar),
          modified: isModified(token.cssVar),
          onChange: (value: string) => onChange(token.cssVar, value),
          onReset: () => onReset(token.cssVar),
        }

        if (token.control === 'color') {
          return <ColorControl key={token.cssVar} {...sharedProps} />
        }

        if (token.control === 'css') {
          return <CssValueControl key={token.cssVar} {...sharedProps} />
        }

        if (token.control === 'range' && token.range) {
          return (
            <RangeControl
              key={token.cssVar}
              {...sharedProps}
              min={token.range.min}
              max={token.range.max}
              step={token.range.step}
              unit={token.range.unit}
            />
          )
        }

        return null
      })}
    </div>
  )
}
