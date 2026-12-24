import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseTypedFontFamily } from '../skill/assets/components/theme-editor/font'

test('quotes a typed font name when a word starts with a digit', () => {
  assert.equal(parseTypedFontFamily('Source Sans 3'), "'Source Sans 3'")
  assert.equal(parseTypedFontFamily(' Press  Start 2P '), "'Press Start 2P'")
  assert.equal(parseTypedFontFamily('Exo 2, serif'), "'Exo 2', serif")
  assert.equal(parseTypedFontFamily('Lora, Exo 2, sans-serif'), "Lora, 'Exo 2', sans-serif")
})

test('leaves complete font values as they were typed', () => {
  for (const value of [
    'Lora',
    "'Source Sans 3', sans-serif",
    "\"Exo 2\", 'Lora', serif",
    "'One, 2 Three', serif",
    'system-ui',
    '-apple-system, ui-sans-serif, sans-serif',
    'var(--font-brand), sans-serif',
    'var(--font-2x, Lora)',
  ]) {
    assert.equal(parseTypedFontFamily(value), value)
  }
})

test('holds back font text that is empty or would break an export', () => {
  for (const text of [
    '',
    '  ',
    "'Lora",
    '"Exo 2',
    "Lora'",
    'var(--font',
    'Lora)',
    'Lora /*',
    'Lora\\',
    'Lora; }',
    'Lora,',
    'var(--font-brand), ',
    'var(--font-brand), [',
    'Lora } body { color: red',
    'var(--font-brand) !important',
  ]) {
    assert.equal(parseTypedFontFamily(text), null, JSON.stringify(text))
  }
})
