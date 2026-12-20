import assert from 'node:assert/strict'
import { test } from 'node:test'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

test('an interrupted upgrade leaves the original skill in place', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'theme test-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const target = join(root, 'theme-editor')
  mkdirSync(target)
  writeFileSync(join(target, 'SKILL.md'), 'original')
  const script = readFileSync('install.sh', 'utf8')
  const run = (fail: string) => spawnSync('/bin/bash', ['-s'], {
    encoding: 'utf8',
    env: { PATH: '/usr/bin:/bin', HOME: root, THEME_EDITOR_SKILLS_DIR: root, TMPDIR: root, FAIL: fail },
    input: `
      git() {
        local repo="\${!#}"
        mkdir -p "$repo"
        command cp -R skill "$repo/skill"
      }
      cp() { if [ "$FAIL" = copy ]; then return 41; fi; command cp "$@"; }
      mv() {
        if [ "$FAIL" = switch ] && [ "$2" = "$TARGET" ] && [[ "$1" != *backups* ]]; then return 42; fi
        command mv "$@"
      }
      trash() { :; }
    ` + script,
  })
  for (const failure of ['copy', 'switch']) {
    const result = run(failure)
    assert.notEqual(result.status, 0)
    assert.equal(readFileSync(join(target, 'SKILL.md'), 'utf8'), 'original')
  }
  const result = run('none')
  assert.equal(result.status, 0, result.stderr)
  assert.equal(readFileSync(join(target, 'SKILL.md'), 'utf8'), readFileSync('skill/SKILL.md', 'utf8'))
})
