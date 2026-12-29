import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile, stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const readJson = async name => JSON.parse(await readFile(join(root, name), 'utf8'))

test('market index points at the current package and its git version is complete', async () => {
  const [index, pkg, zh, en] = await Promise.all([
    readJson('market/index.json'), readJson('package.json'), readJson('locale/zh.json'), readJson('locale/en.json'),
  ])
  assert.equal(index.format, 1)
  assert.ok(index.title.en)
  const plugin = index.plugins.find(item => item.name === pkg.name)
  assert.ok(plugin, 'the index lists this package')
  assert.equal(plugin.title.zh, zh.meta.title)
  assert.equal(plugin.title.en, en.meta.title)
  assert.equal(plugin.description.zh, zh.meta.description)
  assert.equal(plugin.description.en, en.meta.description)
  assert.equal(plugin.author, pkg.author)
  assert.equal(plugin.homepage, pkg.homepage)
  assert.equal(plugin.repository.url, 'https://github.com/peace-dove/dsh-renovation-ledger')
  assert.equal(plugin.icon, 'icon.svg')
  assert.ok((await stat(join(root, 'market', plugin.icon))).size > 0)
  assert.equal(await readFile(join(root, 'icon.svg'), 'utf8'), await readFile(join(root, 'market', 'icon.svg'), 'utf8'))

  const version = plugin.versions.find(item => item.version === pkg.version)
  assert.ok(version, 'the index lists the package version')
  assert.equal(version.engines.dsh, pkg.engines.dsh)
  assert.ok(Number.isInteger(version.publishTimestamp) && version.publishTimestamp > 0)
  assert.equal(version.source.type, 'git')
  assert.equal(version.source.url, 'https://github.com/peace-dove/dsh-renovation-ledger')
  assert.match(version.source.commit, /^[a-f0-9]{40}$/)
  assert.equal(version.source.path, undefined)
})
