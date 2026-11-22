import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createThemeState, themeReducer, type ThemeState } from '../skill/assets/hooks/useTheme'

function setToken(state: ThemeState, cssVar: string, value: string, at: number): ThemeState {
  return themeReducer(state, { type: 'SET_TOKEN', cssVar, value, at })
}

test('keeps one slider drag as a single undo step', () => {
  let state = createThemeState()
  for (let step = 0; step < 20; step += 1) {
    state = setToken(state, '--radius', `${9 + step}px`, 1000 + step * 30)
  }

  assert.equal(state.past.length, 1)
  assert.equal(state.overrides['--radius'], '28px')

  const undone = themeReducer(state, { type: 'UNDO' })
  assert.deepEqual(undone.overrides, {})
  assert.equal(themeReducer(undone, { type: 'REDO' }).overrides['--radius'], '28px')
})

test('starts a new undo step after a pause or on another token', () => {
  let state = createThemeState()
  state = setToken(state, '--radius', '10px', 1000)
  state = setToken(state, '--radius', '12px', 1200)
  state = setToken(state, '--radius', '14px', 5000)
  state = setToken(state, '--control-height', '40px', 5100)
  state = setToken(state, '--radius', '16px', 5200)

  assert.equal(state.past.length, 4)
  assert.equal(themeReducer(state, { type: 'UNDO' }).overrides['--radius'], '14px')
})

test('never merges an edit into a shuffle, reset or undo before it', () => {
  let state = createThemeState()
  state = setToken(state, '--radius', '10px', 1000)
  state = themeReducer(state, { type: 'BATCH_SET', tokens: { '--radius': '20px', '--primary': '#FF0000' } })
  state = setToken(state, '--radius', '22px', 1100)
  assert.equal(state.past.length, 3)

  state = themeReducer(state, { type: 'UNDO' })
  state = setToken(state, '--radius', '24px', 1150)
  assert.deepEqual(state.future, [])
  assert.equal(state.past.at(-1)?.['--radius'], '20px')

  state = themeReducer(state, { type: 'RESET_TOKEN', cssVar: '--radius' })
  state = setToken(state, '--radius', '26px', 1200)
  assert.equal(themeReducer(state, { type: 'UNDO' }).overrides['--radius'], undefined)
})

test('drops an override when a token returns to its default', () => {
  let state = createThemeState()
  state = setToken(state, '--radius', '12px', 1000)
  state = setToken(state, '--radius', '8px', 1100)

  assert.deepEqual(state.overrides, {})
  assert.equal(state.past.length, 1)
})

test('restoring stored overrides clears the history', () => {
  let state = setToken(createThemeState(), '--radius', '12px', 1000)
  state = themeReducer(state, { type: 'RESTORE', overrides: { '--primary': '#00FF00' } })

  assert.deepEqual(state.overrides, { '--primary': '#00FF00' })
  assert.deepEqual(state.past, [])
  assert.equal(state.lastChange, null)
})
