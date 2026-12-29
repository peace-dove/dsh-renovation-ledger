import assert from 'node:assert/strict'
import test from 'node:test'
import { execFileSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

test('client.js is generated from the current src/client modules and bundles cleanly', () => {
  const output = execFileSync(process.execPath, [join(root, 'scripts/build-client.mjs'), '--check'], {
    cwd: root,
    encoding: 'utf8',
  })
  assert.match(output, /client\.js is up to date/)
  execFileSync(process.execPath, ['--check', join(root, 'client.js')], { cwd: root })
})
