import type { ThemeToken } from '../../lib/theme-defaults'
import { ColorTokenRow } from './controls'

interface ColorControlProps {
  token: ThemeToken
  value: string
  modified: boolean
  onChange: (value: string) => void
  onReset: () => void
}

/** A plain color token: swatch, label and a compact hex field. */
export default function ColorControl(props: ColorControlProps) {
  return <ColorTokenRow {...props} variant="hex" />
}
