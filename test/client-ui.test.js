import assert from 'node:assert/strict'
import test from 'node:test'
import React from 'react'
import TestRenderer from 'react-test-renderer'
import { LedgerPage } from '../src/client/components/ledger-page.js'
import { ZH } from '../src/client/messages.js'
import { calculatePaidPercent } from '../src/shared/ledger-model.js'

const { act } = TestRenderer
globalThis.IS_REACT_ACT_ENVIRONMENT = true
globalThis.document = { activeElement: null, addEventListener() {}, removeEventListener() {} }

function t(key, params) {
  let text = ZH[key] ?? key
  if (params) text = text.replace(/\{(\w+)\}/g, (_, name) => String(params[name] ?? ''))
  return text
}
function textOf(node) {
  if (node == null || node === false) return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(textOf).join('')
  if (node.children) return node.children.map(textOf).join('')
  return ''
}
function byClass(root, name) {
  return root.findAll(node => typeof node.props.className === 'string'
    && node.props.className.split(/\s+/).includes(name))
}
const ledgerCtx = {
  theme: { getTheme: () => ({ active: { colorScheme: 'light' } }), on: () => () => {} },
  locale: { getLocale: () => ({ active: 'zh-CN' }), subscribe: () => () => {} },
  layout: { selectPanel: () => {} },
  on: () => () => {},
}
const emptyLedger = { version: 3, bills: [], contracts: [], events: [] }

async function renderLedger(ledger) {
  let store = JSON.parse(JSON.stringify(ledger))
  globalThis.fetch = async (_url, init = {}) => {
    const next = (init.method || 'GET').toUpperCase() === 'GET'
      ? store : (store = JSON.parse(init.body))
    return { ok: true, status: 200, async json() { return JSON.parse(JSON.stringify(next)) } }
  }
  let renderer
  await act(async () => {
    renderer = TestRenderer.create(React.createElement(LedgerPage, { ledgerCtx, ledgerT: t }))
    await new Promise(resolve => setTimeout(resolve, 0))
  })
  return renderer
}

test('an empty ledger asks for a contract before offering Add bill, and both actions live at the top right', async () => {
  const renderer = await renderLedger(emptyLedger)
  try {
    const actions = byClass(renderer.root, 'dsh-ledger-headActions')[0]
    const labels = actions.findAllByType('button').map(button => textOf(button).trim())
    assert.ok(labels.includes(ZH['contracts.add']))
    assert.ok(!labels.includes(ZH['page.add']), 'Add bill is hidden until a contract exists')
    const newContract = actions.findAllByType('button').find(button => textOf(button).trim() === ZH['contracts.add'])
    assert.match(newContract.props.className, /dsh-ledger-btn--primary/)
    assert.ok(textOf(renderer.root).includes(ZH['contracts.empty']))
    assert.ok(!textOf(renderer.root).includes(ZH['empty.title']), 'no bill empty state before the contract step')
    assert.equal(renderer.root.findAllByType('button').filter(button => textOf(button).trim() === ZH['contracts.add']).length, 1)
  } finally {
    await act(async () => { renderer.unmount() })
  }
})

test('after the first contract, Add bill becomes the primary top-right action without duplicating the empty-state action', async () => {
  const contract = { id: 'c1', name: 'Main contract', totalCents: 100000, createdAt: 1 }
  const renderer = await renderLedger({ ...emptyLedger, contracts: [contract] })
  try {
    const actions = byClass(renderer.root, 'dsh-ledger-headActions')[0]
    const addBill = actions.findAllByType('button').find(button => textOf(button).trim() === ZH['page.add'])
    assert.ok(addBill)
    assert.match(addBill.props.className, /dsh-ledger-btn--primary/)
    assert.ok(textOf(renderer.root).includes(ZH['empty.title']))
    assert.ok(textOf(renderer.root).includes(ZH['empty.description']))
    assert.equal(renderer.root.findAllByType('button').filter(button => textOf(button).trim() === ZH['page.add']).length, 1)
  } finally {
    await act(async () => { renderer.unmount() })
  }
})

test('contract cards show one visible paid percentage per known total', async () => {
  const contracts = [
    { id: 'c1', name: 'Contract A', totalCents: 100000, createdAt: 1 },
    { id: 'c2', name: 'Contract B', totalCents: 100000, createdAt: 2 },
    { id: 'c3', name: 'Contract C', totalCents: null, createdAt: 3 },
  ]
  const bills = [
    { id: 'b1', date: '2026-12-01', project: 'Payment A', merchant: '', amountCents: 25000, contractId: 'c1', createdAt: 1 },
    { id: 'b2', date: '2026-12-02', project: 'Payment B', merchant: '', amountCents: 50000, contractId: 'c2', createdAt: 2 },
  ]
  const renderer = await renderLedger({ ...emptyLedger, contracts, bills })
  try {
    assert.equal(byClass(renderer.root, 'dsh-ledger-contract').length, 3)
    assert.equal(byClass(renderer.root, 'dsh-ledger-contractPercent').length, 2)
    const percentTexts = byClass(renderer.root, 'dsh-ledger-contractPercent').map(textOf)
    assert.ok(percentTexts.includes('已付 25%'))
    assert.ok(percentTexts.includes('已付 50%'))
    assert.equal(renderer.root.findAllByType('button').filter(button => textOf(button).trim() === ZH['contracts.add']).length, 1)
    assert.equal(calculatePaidPercent(25000, 100000), 25)
    assert.equal(calculatePaidPercent(50000, 40000), 125)
  } finally {
    await act(async () => { renderer.unmount() })
  }
})

test('the timeline tab still renders after clicking and keeps its add-event action in the top-right header', async () => {
  const contract = { id: 'c1', name: 'Main contract', totalCents: 100000, createdAt: 1 }
  const bill = { id: 'b1', date: '2026-12-01', project: 'Payment', merchant: '', amountCents: 25000, contractId: 'c1', createdAt: 1 }
  const renderer = await renderLedger({ ...emptyLedger, contracts: [contract], bills: [bill] })
  try {
    const tab = byClass(renderer.root, 'dsh-ledger-viewTab').find(button => textOf(button).trim() === ZH['view.timeline'])
    assert.ok(tab)
    await act(async () => { tab.props.onClick() })
    assert.ok(renderer.root.findAll(node => node.props.dateTime === '2026-12-01').length > 0)
    assert.ok(byClass(renderer.root, 'dsh-ledger-timelinePoint').length > 0)
    const header = byClass(renderer.root, 'dsh-ledger-headActions')[0]
    assert.ok(header.findAllByType('button').some(button => textOf(button).trim() === ZH['timeline.addEvent']))
    assert.ok(textOf(renderer.root).includes(ZH['timeline.title']))
  } finally {
    await act(async () => { renderer.unmount() })
  }
})

test('the top-right actions open the contract, bill, and event forms after the module split', async () => {
  let renderer = await renderLedger(emptyLedger)
  try {
    const newContract = byClass(renderer.root, 'dsh-ledger-headActions')[0]
      .findAllByType('button').find(button => textOf(button).trim() === ZH['contracts.add'])
    await act(async () => { newContract.props.onClick() })
    assert.equal(renderer.root.findAll(node => node.props.role === 'dialog').length, 1)
    assert.ok(textOf(renderer.root).includes(ZH['contracts.createTitle']))
  } finally {
    await act(async () => { renderer.unmount() })
  }

  const contract = { id: 'c1', name: 'Main contract', totalCents: 100000, createdAt: 1 }
  renderer = await renderLedger({ ...emptyLedger, contracts: [contract] })
  try {
    const addBill = byClass(renderer.root, 'dsh-ledger-headActions')[0]
      .findAllByType('button').find(button => textOf(button).trim() === ZH['page.add'])
    await act(async () => { addBill.props.onClick() })
    assert.equal(renderer.root.findAll(node => node.props.role === 'dialog').length, 1)
    assert.ok(textOf(renderer.root).includes(ZH['form.title']))
  } finally {
    await act(async () => { renderer.unmount() })
  }

  renderer = await renderLedger({ ...emptyLedger, contracts: [contract] })
  try {
    const timelineTab = byClass(renderer.root, 'dsh-ledger-viewTab').find(button => textOf(button).trim() === ZH['view.timeline'])
    await act(async () => { timelineTab.props.onClick() })
    const addEvent = byClass(renderer.root, 'dsh-ledger-headActions')[0]
      .findAllByType('button').find(button => textOf(button).trim() === ZH['timeline.addEvent'])
    await act(async () => { addEvent.props.onClick() })
    assert.equal(renderer.root.findAll(node => node.props.role === 'dialog').length, 1)
    assert.ok(textOf(renderer.root).includes(ZH['eventForm.title']))
  } finally {
    await act(async () => { renderer.unmount() })
  }
})
