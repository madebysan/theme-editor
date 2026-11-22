import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  compositeOver,
  contrastRatio,
  formatContrastRatio,
  getContrastLevel,
  hasBalancedParentheses,
  isCssColor,
  isPartialHex,
  normalizeHex,
  serializeColor,
  toHex,
  toRgbString,
} from '../skill/assets/components/theme-editor/color'

const rgb = (red: number, green: number, blue: number, alpha = 1) => ({ red, green, blue, alpha })

test('normalizes complete hex colors and rejects everything else', () => {
  assert.equal(normalizeHex('#1a2b3c'), '#1A2B3C')
  assert.equal(normalizeHex('abc'), '#AABBCC')
  assert.equal(normalizeHex('#abcd'), '#AABBCCDD')
  assert.equal(normalizeHex('#12'), null)
  assert.equal(normalizeHex('#12345'), null)
  assert.equal(normalizeHex('rgb(1, 2, 3)'), null)
})

test('waits for a full hex before applying a typed color', () => {
  assert.equal(isPartialHex('#1'), true)
  assert.equal(isPartialHex('#123'), true)
  assert.equal(isPartialHex('#12345'), true)
  assert.equal(isPartialHex('#123456'), false)
  assert.equal(isPartialHex('#12345678'), false)
  assert.equal(isPartialHex('rgb(1, 2, 3)'), false)
  assert.equal(isPartialHex('red'), false)
})

test('treats an unclosed function as unfinished', () => {
  assert.equal(hasBalancedParentheses('rgba(255, 0, 0'), false)
  assert.equal(hasBalancedParentheses('color-mix(in srgb, var(--primary) 18%, var(--background))'), true)
  assert.equal(hasBalancedParentheses('rgb(1, 2, 3))'), false)
  assert.equal(isCssColor('rgba(255, 0, 0'), false)
  assert.equal(isCssColor(''), false)
})

test('keeps a token opacity when a color is picked', () => {
  assert.equal(serializeColor('#00ff00', 1), '#00FF00')
  assert.equal(serializeColor('#00ff00', 0.5), 'rgba(0, 255, 0, 0.5)')
  assert.equal(serializeColor('#f4f4f5', 0.0601), 'rgba(244, 244, 245, 0.06)')
})

test('serializes resolved colors for the picker and the generator', () => {
  assert.equal(toHex(rgb(99.6, 102, 241)), '#6466F1')
  assert.equal(toHex(rgb(300, -4, 0)), '#FF0000')
  assert.equal(toRgbString(rgb(250.4, 250, 247)), 'rgb(250, 250, 247)')
})

test('measures contrast on flattened colors', () => {
  const page = rgb(10, 10, 11)
  const hover = compositeOver(rgb(244, 244, 245, 0.06), page)
  assert.deepEqual(
    [Math.round(hover.red), Math.round(hover.green), Math.round(hover.blue), hover.alpha],
    [24, 24, 25, 1],
  )
  assert.equal(formatContrastRatio(contrastRatio(rgb(255, 255, 255), rgb(0, 0, 0))), '21.0:1')
})

test('never rounds a failing ratio up to a pass', () => {
  const ratio = contrastRatio(rgb(255, 255, 255), rgb(99, 102, 241))
  assert.ok(ratio > 4.4 && ratio < 4.5)
  assert.equal(formatContrastRatio(ratio), '4.4:1')
  assert.equal(getContrastLevel(ratio), 'large')
  assert.equal(getContrastLevel(4.5), 'pass')
  assert.equal(getContrastLevel(2.99), 'fail')
})
