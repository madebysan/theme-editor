import assert from 'node:assert/strict'
import { test } from 'node:test'
import { contrastRatio, normalizeHex, type RgbaColor } from '../skill/assets/components/theme-editor/color'
import { THEME_EDITOR_CONFIG } from '../skill/assets/lib/theme-config'
import { PRESETS } from '../skill/assets/lib/theme-presets'
import { adaptPresetToPage, createReadableAccentText } from '../skill/assets/lib/theme-randomizer'

const { roles } = THEME_EDITOR_CONFIG
const LIGHT_PAGES = ['#FFFFFF', '#FAFAF7', '#F4EFE6', 'rgb(248, 250, 253)']
const DARK_PAGE = { appearance: 'dark' as const, background: '#0A0A0B' }

function toRgba(color: string): RgbaColor {
  const rgbMatch = color.match(/^rgb\((\d+), (\d+), (\d+)\)$/)
  if (rgbMatch) {
    return { red: Number(rgbMatch[1]), green: Number(rgbMatch[2]), blue: Number(rgbMatch[3]), alpha: 1 }
  }
  const hex = normalizeHex(color)
  assert.ok(hex, `expected a hex or rgb() color, got ${color}`)
  return {
    red: Number.parseInt(hex.slice(1, 3), 16),
    green: Number.parseInt(hex.slice(3, 5), 16),
    blue: Number.parseInt(hex.slice(5, 7), 16),
    alpha: 1,
  }
}

test('keeps curated directions unchanged on a dark page', () => {
  for (const preset of PRESETS) {
    assert.deepEqual(adaptPresetToPage(preset.overrides, DARK_PAGE), preset.overrides)
  }
})

test('gives every curated direction readable accent text on light pages', () => {
  for (const background of LIGHT_PAGES) {
    for (const preset of PRESETS.filter((candidate) => candidate.overrides[roles.accent])) {
      const adapted = adaptPresetToPage(preset.overrides, { appearance: 'light', background })
      const ratio = contrastRatio(toRgba(adapted[roles.accentText]), toRgba(background))

      assert.ok(ratio >= 4.5, `${preset.name} on ${background}: ${ratio.toFixed(2)}:1`)
      assert.equal(adapted[roles.accent], preset.overrides[roles.accent])
      assert.equal(adapted[roles.accentInk], preset.overrides[roles.accentInk])
      assert.match(adapted[roles.accentContainer], /14%/)
    }
  }
})

test('leaves the host accent direction and unreadable input alone', () => {
  const current = PRESETS[0]
  assert.deepEqual(adaptPresetToPage(current.overrides, { appearance: 'light', background: '#FFFFFF' }), current.overrides)
  assert.equal(createReadableAccentText('not-a-color', { appearance: 'light', background: '#FFFFFF' }), null)
})

test('keeps the accent hue when it darkens the text', () => {
  const text = createReadableAccentText('#C7FF38', { appearance: 'light', background: '#FAFAF7' })
  assert.ok(text)
  const { red, green, blue } = toRgba(text)
  // Acid is a yellow-green: green stays the strongest channel and blue the weakest.
  assert.ok(green > red && red > blue, text)
})
