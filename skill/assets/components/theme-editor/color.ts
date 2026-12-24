/** Color helpers for the inspector: browser-backed resolution, hex handling and contrast. */

export interface RgbaColor {
  red: number
  green: number
  blue: number
  alpha: number
}

export type ContrastLevel = 'pass' | 'large' | 'fail'

const HEX_PATTERN = /^#?([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i
// A color no real token should compute to. An unresolved var() inherits it, which tells
// "not a color" apart from a real result.
const UNRESOLVED_SENTINEL = 'rgba(1, 2, 3, 0.004)'

let probe: HTMLSpanElement | null = null
let unresolvedComputed = UNRESOLVED_SENTINEL
let canvasContext: CanvasRenderingContext2D | null = null

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value))
}

function parseAlpha(token: string | undefined): number {
  if (token === undefined) return 1
  const value = Number.parseFloat(token)
  if (!Number.isFinite(value)) return 1
  return clamp(token.trim().endsWith('%') ? value / 100 : value, 0, 1)
}

function getProbe(): HTMLSpanElement | null {
  if (typeof document === 'undefined' || !document.body) return null
  if (probe?.isConnected) return probe

  const wrapper = document.createElement('span')
  wrapper.setAttribute('aria-hidden', 'true')
  wrapper.style.cssText = `position:fixed;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none;color:${UNRESOLVED_SENTINEL}`
  probe = document.createElement('span')
  // A host that animates every color would otherwise be measured mid-transition.
  for (const element of [wrapper, probe]) {
    element.style.setProperty('transition', 'none', 'important')
    element.style.setProperty('animation', 'none', 'important')
  }
  wrapper.append(probe)
  document.body.append(wrapper)
  // Browsers may reformat the sentinel, so compare against what it computes to.
  unresolvedComputed = getComputedStyle(wrapper).color
  return probe
}

/** Reads the sRGB forms a browser serialises directly: rgb(), rgba() and color(srgb …). */
function parseSrgbForm(computed: string): RgbaColor | null {
  const legacy = computed.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i)
  if (legacy) {
    return {
      red: Number(legacy[1]),
      green: Number(legacy[2]),
      blue: Number(legacy[3]),
      alpha: parseAlpha(legacy[4]),
    }
  }

  const srgb = computed.match(/^color\(srgb\s+([\d.e+-]+)\s+([\d.e+-]+)\s+([\d.e+-]+)(?:\s*\/\s*([\d.]+%?))?\s*\)$/i)
  if (!srgb) return null

  return {
    red: clamp(Number(srgb[1]), 0, 1) * 255,
    green: clamp(Number(srgb[2]), 0, 1) * 255,
    blue: clamp(Number(srgb[3]), 0, 1) * 255,
    alpha: parseAlpha(srgb[4]),
  }
}

/**
 * oklch(), oklab(), lab() and wide-gamut colors keep their own notation when computed.
 * A canvas converts them to sRGB; alpha is split off first because canvas pixels are
 * premultiplied and lose precision at low opacity.
 */
function convertThroughCanvas(computed: string): RgbaColor | null {
  const alphaMatch = computed.match(/\/\s*([\d.]+%?)\s*\)$/)
  const opaque = alphaMatch ? computed.replace(/\s*\/\s*[\d.]+%?\s*\)$/, ')') : computed

  if (!canvasContext) {
    const canvas = document.createElement('canvas')
    canvas.width = 1
    canvas.height = 1
    canvasContext = canvas.getContext('2d', { willReadFrequently: true })
  }
  if (!canvasContext) return null

  canvasContext.fillStyle = '#000'
  canvasContext.fillStyle = opaque
  canvasContext.fillRect(0, 0, 1, 1)
  const [red, green, blue] = canvasContext.getImageData(0, 0, 1, 1).data
  return { red, green, blue, alpha: parseAlpha(alphaMatch?.[1]) }
}

/**
 * Resolves any CSS color the browser understands, including var() references to
 * host tokens, color-mix() and oklch(). Returns null when the value is not a color.
 */
export function resolveCssColor(value: string): RgbaColor | null {
  const element = getProbe()
  if (!element || !value.trim()) return null

  element.style.color = ''
  element.style.color = value
  if (!element.style.color) return null

  const computed = getComputedStyle(element).color
  if (computed === unresolvedComputed) return null
  return parseSrgbForm(computed) ?? convertThroughCanvas(computed)
}

/** True when the browser accepts the value as a color. A var() reference always passes. */
export function isCssColor(value: string): boolean {
  const trimmed = value.trim()
  if (!trimmed || !hasBalancedParentheses(trimmed)) return false
  if (typeof CSS === 'undefined' || typeof CSS.supports !== 'function') return true
  return CSS.supports('color', trimmed)
}

/**
 * CSS closes an open parenthesis at the end of a value, so "rgba(255, 0, 0" parses.
 * Stored that way it would swallow whatever follows it in an exported stylesheet.
 */
export function hasBalancedParentheses(value: string): boolean {
  let depth = 0
  for (const character of value) {
    if (character === '(') depth += 1
    if (character === ')') depth -= 1
    if (depth < 0) return false
  }
  return depth === 0
}

/** Expands and upper-cases a hex color; returns null for anything else. */
export function normalizeHex(value: string): string | null {
  const match = value.trim().match(HEX_PATTERN)
  if (!match) return null

  const digits = match[1].length <= 4
    ? match[1].split('').map((digit) => digit.repeat(2)).join('')
    : match[1]
  return `#${digits.toUpperCase()}`
}

/** A hex color still being typed should wait for its sixth or eighth digit. */
export function isPartialHex(value: string): boolean {
  const trimmed = value.trim()
  if (!/^#?[\da-f]*$/i.test(trimmed)) return false
  const digits = trimmed.replace(/^#/, '').length
  return digits !== 6 && digits !== 8
}

function toChannel(value: number): string {
  return clamp(Math.round(value), 0, 255).toString(16).padStart(2, '0')
}

export function toHex(color: RgbaColor): string {
  return `#${toChannel(color.red)}${toChannel(color.green)}${toChannel(color.blue)}`.toUpperCase()
}

export function toRgbString(color: RgbaColor): string {
  return `rgb(${Math.round(color.red)}, ${Math.round(color.green)}, ${Math.round(color.blue)})`
}

/** Writes a picked color back, keeping the opacity the token already had. */
export function serializeColor(hex: string, alpha: number): string {
  const normalized = normalizeHex(hex) ?? hex.toUpperCase()
  if (alpha >= 1) return normalized

  const red = Number.parseInt(normalized.slice(1, 3), 16)
  const green = Number.parseInt(normalized.slice(3, 5), 16)
  const blue = Number.parseInt(normalized.slice(5, 7), 16)
  return `rgba(${red}, ${green}, ${blue}, ${Number(alpha.toFixed(3))})`
}

export function compositeOver(foreground: RgbaColor, background: RgbaColor): RgbaColor {
  const mix = (top: number, bottom: number) => top * foreground.alpha + bottom * (1 - foreground.alpha)
  return {
    red: mix(foreground.red, background.red),
    green: mix(foreground.green, background.green),
    blue: mix(foreground.blue, background.blue),
    alpha: 1,
  }
}

export function relativeLuminance(color: RgbaColor): number {
  const [red, green, blue] = [color.red, color.green, color.blue].map((channel) => {
    const value = channel / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

export function contrastRatio(first: RgbaColor, second: RgbaColor): number {
  const lighter = Math.max(relativeLuminance(first), relativeLuminance(second))
  const darker = Math.min(relativeLuminance(first), relativeLuminance(second))
  return (lighter + 0.05) / (darker + 0.05)
}

/** Truncates instead of rounding, so 4.47 never reads as a passing 4.5. */
export function formatContrastRatio(ratio: number): string {
  return `${(Math.floor(ratio * 10) / 10).toFixed(1)}:1`
}

/** WCAG AA: 4.5:1 for body text, 3:1 for large text and interface parts. */
export function getContrastLevel(ratio: number): ContrastLevel {
  if (ratio >= 4.5) return 'pass'
  if (ratio >= 3) return 'large'
  return 'fail'
}
