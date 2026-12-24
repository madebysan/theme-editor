/** Checks and quotes a typed font family, so only a complete value reaches the page or an export. */

import { hasBalancedParentheses } from './color'

const STRING_OR_ESCAPE = /\\.|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g
const STRING_OR_BARE_NAME = /"[^"]*"|'[^']*'|[^\s,"'()][^,"'()]*/g

/** Rejects anything that would swallow, or end, the declaration it is written into on export. */
function isSelfContained(value: string): boolean {
  const rest = value.replace(STRING_OR_ESCAPE, '')
  return !/["'\\;{}![\]]|\/\*|,\s*$/.test(rest) && hasBalancedParentheses(rest)
}

/** CSS rejects a bare name with a word that starts with a digit, such as Source Sans 3. */
function quoteBareName(part: string): string {
  const name = part.trim().replace(/\s+/g, ' ')
  const needsQuotes = /(^| )\d/.test(name) && /^[\p{L}\p{M}\p{N} _-]+$/u.test(name)
  return needsQuotes ? `'${name}'` : part
}

/** The font-family value to apply for typed text, or null while the text is not a valid one. */
export function parseTypedFontFamily(text: string): string | null {
  const trimmed = text.trim()
  if (!trimmed || !isSelfContained(trimmed)) return null

  const value = trimmed.replace(STRING_OR_BARE_NAME, quoteBareName)
  if (typeof CSS === 'undefined' || typeof CSS.supports !== 'function') return value
  return CSS.supports('font-family', value) ? value : null
}
