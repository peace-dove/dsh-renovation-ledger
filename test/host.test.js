import assert from 'node:assert/strict'
import test from 'node:test'
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { apply } from '../index.js'

const OWNER_ID = 'view-b3d4d88c-b9b0-47f2-b84b-912b2d96bcef'
const ROUTE = `/dsh-local/${OWNER_ID}/ledger`

function makeContext() {
  let route
  const effectCalls = []
  const ctx = {
    effect(fn, label) {
      effectCalls.push(label)
      const dispose = fn()
      return typeof dispose === 'function' ? dispose : () => {}
    },
    webServer: {
      register(definition) {
        route = definition
        return () => {}
      },
    },
  }
  return { ctx, getRoute: () => route, effectCalls }
}

function makeResponse() {
  return {
    statusCode: 0,
    headers: {},
    headersSent: false,
    chunks: [],
    setHeader(name, value) { this.headers[name] = value },
    end(chunk) {
      if (chunk !== undefined) this.chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)))
      this.headersSent = true
    },
    json() { return JSON.parse(Buffer.concat(this.chunks).toString('utf8')) },
  }
}

function makeRequest(method, body, contentType = 'application/json') {
  return {
    method,
    headers: { 'content-type': contentType },
    async *[Symbol.asyncIterator]() {
      if (body !== undefined) yield Buffer.from(typeof body === 'string' ? body : JSON.stringify(body))
    },
  }
}

async function withLedger(initial, run) {
  const previous = process.env.DSH_HOME
  const home = await mkdtemp(join(tmpdir(), 'renovation-ledger-test-'))
  const file = join(home, 'data', OWNER_ID, 'ledger.json')
  await mkdir(join(home, 'data', OWNER_ID), { recursive: true })
  await writeFile(file, JSON.stringify(initial))
  process.env.DSH_HOME = home
  try {
    const { ctx, getRoute, effectCalls } = makeContext()
    apply(ctx)
    const route = getRoute()
    assert.ok(route, 'apply should register a web route')
    await run({ route, file, effectCalls })
  } finally {
    if (previous === undefined) delete process.env.DSH_HOME
    else process.env.DSH_HOME = previous
    await rm(home, { recursive: true, force: true })
  }
}

const legacyLedger = {
  version: 2,
  bills: [{
    id: 'bill-1', date: '2026-12-19', project: 'First payment', merchant: 'Builder',
    amountCents: 125000, contractId: 'contract-1', createdAt: 10, status: 'paid',
  }],
  contracts: [{ id: 'contract-1', name: 'Main contract', totalCents: 500000, createdAt: 1 }],
}

test('apply registers the exact owner-authenticated ledger route', async () => {
  await withLedger(legacyLedger, async ({ route, effectCalls }) => {
    assert.equal(route.kind, 'exact')
    assert.equal(route.auth, 'required')
    assert.equal(route.path, ROUTE)
    assert.equal(typeof route.handler, 'function')
    assert.ok(effectCalls.some(label => String(label).includes('local storage route')))
  })
})

test('owner GET upgrades a v2 ledger to v3 and strips legacy fields in memory', async () => {
  await withLedger(legacyLedger, async ({ route }) => {
    const response = makeResponse()
    await route.handler(makeRequest('GET'), response, { principal: { kind: 'owner' } })
    assert.equal(response.statusCode, 200)
    const ledger = response.json()
    assert.equal(ledger.version, 3)
    assert.deepEqual(ledger.events, [])
    assert.equal(ledger.bills.length, 1)
    assert.equal(ledger.bills[0].status, undefined)
    assert.equal(ledger.bills[0].amountCents, 125000)
    assert.deepEqual(ledger.contracts, legacyLedger.contracts)
    assert.equal(response.headers['cache-control'], 'no-store')
  })
})

test('non-owner callers are forbidden from reading the ledger', async () => {
  await withLedger(legacyLedger, async ({ route }) => {
    const response = makeResponse()
    await route.handler(makeRequest('GET'), response, { principal: { kind: 'guest' } })
    assert.equal(response.statusCode, 403)
    assert.equal(response.json().code, 'forbidden')
  })
})

test('owner POST validates, persists normalized v3 data, and a new GET reads it back', async () => {
  await withLedger(legacyLedger, async ({ route, file }) => {
    const first = makeResponse()
    await route.handler(makeRequest('GET'), first, { principal: { kind: 'owner' } })
    const ledger = first.json()
    ledger.bills.push({
      id: 'bill-2', date: '2026-12-20', project: '  Second   payment  ', merchant: '',
      amountCents: 25000, contractId: 'contract-1', createdAt: 11,
    })
    ledger.events.push({
      id: 'event-1', date: '2026-12-20', title: '  Start  work ', note: '', contractId: 'contract-1', createdAt: 12,
    })
    const saved = makeResponse()
    await route.handler(makeRequest('POST', ledger), saved, { principal: { kind: 'owner' } })
    assert.equal(saved.statusCode, 200)
    assert.deepEqual(saved.json().bills.map(bill => bill.id), ['bill-1', 'bill-2'])
    assert.equal(saved.json().bills[1].project, 'Second payment')
    assert.equal(saved.json().events[0].title, 'Start work')

    const reloaded = makeResponse()
    await route.handler(makeRequest('GET'), reloaded, { principal: { kind: 'owner' } })
    assert.equal(reloaded.statusCode, 200)
    assert.equal(reloaded.json().bills.length, 2)
    const onDisk = JSON.parse(await readFile(file, 'utf8'))
    assert.equal(onDisk.version, 3)
    assert.equal(onDisk.bills.length, 2)
    assert.equal(onDisk.events.length, 1)
  })
})

test('invalid payloads and unsupported media are rejected without writing the file', async () => {
  await withLedger(legacyLedger, async ({ route, file }) => {
    const before = await readFile(file, 'utf8')
    let response = makeResponse()
    await route.handler(makeRequest('POST', '{not json'), response, { principal: { kind: 'owner' } })
    assert.equal(response.statusCode, 400)

    response = makeResponse()
    await route.handler(makeRequest('POST', '{}', 'text/plain'), response, { principal: { kind: 'owner' } })
    assert.equal(response.statusCode, 415)

    response = makeResponse()
    await route.handler(makeRequest('POST', { version: 3, bills: [{ id: 'bad' }], contracts: [], events: [] }), response, { principal: { kind: 'owner' } })
    assert.equal(response.statusCode, 400)
    assert.equal(response.json().code, 'invalid-ledger')

    response = makeResponse()
    await route.handler(makeRequest('DELETE'), response, { principal: { kind: 'owner' } })
    assert.equal(response.statusCode, 405)
    assert.equal(await readFile(file, 'utf8'), before)
  })
})
