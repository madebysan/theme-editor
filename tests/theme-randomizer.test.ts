import assert from 'node:assert/strict'
import test from 'node:test'
import { THEME_EDITOR_CONFIG } from '../skill/assets/lib/theme-config'
import { getTokensByCategory } from '../skill/assets/lib/theme-defaults'
import {
  createFontSets,
  getCompatibleFontSets,
  getFontFamilyOptions,
  getFontSetOverrides,
} from '../skill/assets/lib/theme-presets'
import {
  createRandomColorVariation,
  createRandomThemeVariation,
  inferThemeAppearance,
} from '../skill/assets/lib/theme-randomizer'

const { roles } = THEME_EDITOR_CONFIG

function sequenceRandom(values: number[]): () => number {
  let index = 0
  return () => values[index++] ?? 0
}

test('generates a coherent color family outside the curated presets', () => {
  const variation = createRandomColorVariation({
    background: '#101216',
    random: sequenceRandom([0, 0.42, 0.5, 0.5]),
  })

  assert.match(variation.label, /^Vivid #[0-9A-F]{6}$/)
  assert.match(variation.overrides[roles.accent], /^#[0-9A-F]{6}$/)
  assert.match(variation.overrides[roles.accentText], /^#[0-9A-F]{6}$/)
  assert.ok(['#0A0A0B', '#FFFFFF'].includes(variation.overrides[roles.accentInk]))
  assert.match(variation.overrides[roles.accentContainer], /^#[0-9A-F]{6}$/)
  assert.match(variation.overrides[roles.accentHover], /^#[0-9A-F]{6}$/)
  assert.notEqual(variation.overrides[roles.accentContainer], '#101216')
  assert.notEqual(variation.overrides[roles.accentContainer], variation.overrides[roles.accent])
})

test('changes the full accent family when the base accent changes', () => {
  const first = createRandomColorVariation({
    background: '#FFFDF8',
    random: sequenceRandom([0, 0.1, 0.5, 0.5]),
  })
  const second = createRandomColorVariation({
    background: '#FFFDF8',
    random: sequenceRandom([0, 0.6, 0.5, 0.5]),
  })

  for (const role of ['accent', 'accentText', 'accentContainer', 'accentHover'] as const) {
    assert.notEqual(first.overrides[roles[role]], second.overrides[roles[role]])
  }
})

test('chooses readable ink for light and dark generated accents', () => {
  const lightVariation = createRandomColorVariation({ random: sequenceRandom([0.65, 1 / 6, 0.99, 0.99]) })
  const darkVariation = createRandomColorVariation({ random: sequenceRandom([0.45, 2 / 3, 0.99, 0]) })

  assert.equal(lightVariation.overrides[roles.accentInk], '#0A0A0B')
  assert.equal(darkVariation.overrides[roles.accentInk], '#FFFFFF')
})

test('adapts accent text to dark and light theme backgrounds', () => {
  const darkTheme = createRandomColorVariation({
    background: '#101216',
    random: sequenceRandom([0, 0.5, 0.5, 0.5]),
  })
  const lightTheme = createRandomColorVariation({
    background: '#F7F7F4',
    random: sequenceRandom([0, 0.5, 0.5, 0.5]),
  })

  assert.notEqual(darkTheme.overrides[roles.accentText], lightTheme.overrides[roles.accentText])
})

test('infers host appearance from resolved background and text colors', () => {
  assert.equal(inferThemeAppearance('rgb(255, 253, 248)', 'rgb(33, 31, 27)'), 'light')
  assert.equal(inferThemeAppearance('rgb(16, 18, 22)', 'rgb(240, 242, 247)'), 'dark')
})

test('keeps full-theme generation in the host appearance', () => {
  const createGetToken = (background: string, text: string) => (cssVar: string): string => {
    if (cssVar === roles.background) return background
    if (cssVar === roles.text) return text
    return ''
  }
  const lightVariation = createRandomThemeVariation({
    getToken: createGetToken('#FFFDF8', '#211F1B'),
    currentFontSetIndex: 0,
  })
  const darkVariation = createRandomThemeVariation({
    getToken: createGetToken('#101216', '#F0F2F7'),
    currentFontSetIndex: 0,
  })

  assert.equal(inferThemeAppearance(
    lightVariation.overrides[roles.background],
    lightVariation.overrides[roles.text],
  ), 'light')
  assert.equal(inferThemeAppearance(
    darkVariation.overrides[roles.background],
    darkVariation.overrides[roles.text],
  ), 'dark')
})

test('varies saturation and lightness through distinct color characters', () => {
  const vivid = createRandomColorVariation({ random: sequenceRandom([0, 0.25, 0.5, 0.5]) })
  const muted = createRandomColorVariation({ random: sequenceRandom([0.25, 0.25, 0.5, 0.5]) })
  const deep = createRandomColorVariation({ random: sequenceRandom([0.45, 0.25, 0.5, 0.5]) })
  const soft = createRandomColorVariation({ random: sequenceRandom([0.65, 0.25, 0.5, 0.5]) })
  const earthy = createRandomColorVariation({ random: sequenceRandom([0.85, 0.25, 0.5, 0.5]) })

  assert.match(vivid.label, /^Vivid /)
  assert.match(muted.label, /^Muted /)
  assert.match(deep.label, /^Deep /)
  assert.match(soft.label, /^Soft /)
  assert.match(earthy.label, /^Earthy /)
  assert.equal(new Set([vivid, muted, deep, soft, earthy].map((variation) => variation.overrides[roles.accent])).size, 5)
})

test('maps reusable font directions onto arbitrary host role IDs', () => {
  const [fontSet] = createFontSets('primary', 'metadata')

  assert.equal(fontSet.values.primary, "'Space Grotesk', sans-serif")
  assert.equal(fontSet.values.metadata, "'Space Mono', monospace")
  assert.equal(fontSet.values.body, undefined)
  assert.equal(fontSet.values.display, undefined)
})

test('exposes font sets only when every registered host role is covered', () => {
  const defaultFontTokens = getTokensByCategory('font')
  const incompatibleTokens = defaultFontTokens.map((token, index) => ({
    ...token,
    fontRole: index === 0 ? 'primary' : 'metadata',
  }))

  assert.equal(getCompatibleFontSets(defaultFontTokens).length, 30)
  assert.equal(getCompatibleFontSets(incompatibleTokens).length, 0)
})

test('applies custom font sets across three or more host roles', () => {
  const [templateToken] = getTokensByCategory('font')
  const tokens = [
    { ...templateToken, cssVar: '--font-headline', fontRole: 'headline' },
    { ...templateToken, cssVar: '--font-body', fontRole: 'body' },
    { ...templateToken, cssVar: '--font-code', fontRole: 'code' },
  ]
  const overrides = getFontSetOverrides({
    name: 'Three-role system',
    values: {
      headline: "'Fraunces', serif",
      body: "'Inter', sans-serif",
      code: "'IBM Plex Mono', monospace",
    },
  }, tokens)

  assert.deepEqual(overrides, {
    '--font-headline': "'Fraunces', serif",
    '--font-body': "'Inter', sans-serif",
    '--font-code': "'IBM Plex Mono', monospace",
  })
})

test('filters dropdown catalogs by each host font role', () => {
  const [interfaceToken, displayToken] = getTokensByCategory('font')
  const interfaceOptions = getFontFamilyOptions(interfaceToken)
  const displayOptions = getFontFamilyOptions(displayToken)

  assert.ok(interfaceOptions.includes("'IBM Plex Mono', monospace"))
  assert.ok(!interfaceOptions.includes("'Lora', serif"))
  assert.ok(displayOptions.includes("'Lora', serif"))
})
