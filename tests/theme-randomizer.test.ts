import assert from 'node:assert/strict'
import test from 'node:test'
import { THEME_EDITOR_CONFIG } from '../skill/assets/lib/theme-config'
import { createRandomColorVariation } from '../skill/assets/lib/theme-randomizer'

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
