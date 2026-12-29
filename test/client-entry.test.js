import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const React = require('react')

async function loadBundle() {
  let registration
  const window = { __ModuleLoader__: { load(value) { registration = value } } }
  new Function('window', await readFile(new URL('../client.js', import.meta.url), 'utf8'))(window)
  assert.ok(registration, 'the bundle registers a module-loader factory')
  return registration
}

test('client.js registers one factory whose id matches the package name', async () => {
  const registration = await loadBundle()
  const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
  assert.equal(registration.id, pkg.name)
  assert.equal(typeof registration.factory, 'function')
  const plugin = registration.factory(name => name === 'react' ? React : null)
  assert.deepEqual([...plugin.inject], ['slots', 'locale', 'layout', 'theme'])
  assert.equal(typeof plugin.apply, 'function')
})

test('client apply registers the locale and both slots through ctx.effect', async () => {
  const registration = await loadBundle()
  const plugin = registration.factory(name => name === 'react' ? React : null)
  const localeCalls = []
  const slots = []
  const effects = []
  const ctx = {
    locale: {
      register(namespace, messages) { localeCalls.push({ namespace, messages }); return () => {} },
      bind() { return key => key },
    },
    slots: {
      inject(owner, callback) { return callback() },
      register(descriptor, component) { slots.push({ descriptor, component }); return () => {} },
    },
    effect(fn, label) { effects.push(label); fn() },
    get() { return undefined },
  }
  plugin.apply(ctx)
  assert.equal(localeCalls.length, 1)
  assert.equal(localeCalls[0].namespace, 'renovation-ledger.b3d4d88c')
  assert.ok(localeCalls[0].messages.zh && localeCalls[0].messages.en)
  assert.equal(slots.length, 2)
  assert.equal(slots[0].descriptor.name, 'sidebar.panellist')
  assert.equal(slots[1].descriptor.name, 'main')
  assert.equal(slots[1].descriptor.key, slots[0].descriptor.id)
  assert.ok(effects.length >= 2)
})
