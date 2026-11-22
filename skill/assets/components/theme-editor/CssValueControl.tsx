import type { ThemeToken } from '../../lib/theme-defaults'
import { ColorTokenRow } from './controls'

interface CssValueControlProps {
  token: ThemeToken
  value: string
  modified: boolean
  onChange: (value: string) => void
  onReset: () => void
}

/** A free-form CSS value such as rgba(), color-mix() or oklch(), with a swatch when it is a color. */
export default function CssValueControl(props: CssValueControlProps) {
  return <ColorTokenRow {...props} variant="css" />
}
