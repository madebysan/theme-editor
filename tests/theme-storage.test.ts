import test from 'node:test'
import assert from 'node:assert/strict'
import { saveThemeOverrides, loadThemeOverrides } from '../skill/assets/lib/theme-storage'

test('reports blocked saves and resets, then recovers on retry', (t) => {
  let full = true
  let value: string | null = null
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: () => value,
    setItem(_key: string, data: string) { if (full) throw Error('full'); value = data },
    removeItem() { if (full) throw Error('full'); value = null },
  } })
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else Reflect.deleteProperty(globalThis, 'localStorage')
  })
  const edits = { '--background': '#123456' }
  assert.equal(saveThemeOverrides(edits), false)
  full = false
  assert.equal(saveThemeOverrides(edits), true)
  assert.deepEqual(loadThemeOverrides(), edits)
  full = true
  assert.equal(saveThemeOverrides({}), false)
  full = false
  assert.equal(saveThemeOverrides({}), true)
  assert.deepEqual(loadThemeOverrides(), {})
})
