import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buildTimelineDays,
  calculatePaidPercent,
  computeContractSummaries,
  isValidDate,
  money,
  parseAmountToCents,
  sortBills,
  sortContracts,
  sortEvents,
  validateBillDraft,
  validateContractDraft,
  validateEventDraft,
} from '../src/shared/ledger-model.js'
import { FIELD_LIMITS, MAX_AMOUNT_CENTS } from '../src/shared/limits.js'
import { EN, ZH } from '../src/client/messages.js'

test('dates and amounts reject invalid values without rolling them over', () => {
  assert.equal(isValidDate('2024-02-29'), true)
  assert.equal(isValidDate('2025-02-29'), false)
  assert.equal(isValidDate('2026-13-01'), false)
  assert.equal(isValidDate('2026-1-1'), false)
  assert.equal(parseAmountToCents('1,234.56'), 123456)
  assert.equal(parseAmountToCents('0.01'), 1)
  assert.equal(parseAmountToCents(''), null)
  assert.equal(parseAmountToCents('0'), null)
  assert.equal(parseAmountToCents('12.345'), null)
  assert.equal(parseAmountToCents(String(MAX_AMOUNT_CENTS / 100 + 1)), null)
})

test('bill drafts normalize text and turn a blank contract into null', () => {
  const result = validateBillDraft({
    date: '2026-12-19', project: '  First   payment ', merchant: '  Builder   Co ',
    amount: '1,250.50', contractId: '',
  })
  assert.deepEqual(result.errors, {})
  assert.deepEqual(result.value, {
    date: '2026-12-19', project: 'First payment', merchant: 'Builder Co',
    amountCents: 125050, contractId: null,
  })
  const invalid = validateBillDraft({ date: 'no', project: '', merchant: '', amount: '' })
  assert.equal(invalid.value, null)
  assert.equal(invalid.errors.date, 'form.error.date')
  assert.equal(invalid.errors.project, 'form.error.project')
  assert.equal(invalid.errors.amount, 'form.error.amount')
})

test('draft validators enforce field lengths and optional totals', () => {
  assert.deepEqual(validateContractDraft({ name: ' Main ', total: '' }).value, { name: 'Main', totalCents: null })
  assert.equal(validateContractDraft({ name: 'x'.repeat(FIELD_LIMITS.contractName + 1), total: '' }).errors.name, 'contracts.nameLong')
  assert.equal(validateContractDraft({ name: 'Main', total: 'nope' }).errors.total, 'contracts.totalError')
  assert.deepEqual(validateEventDraft({
    date: '2026-12-20', title: ' Start  work ', note: ' first  step ', contractId: 'contract-1',
  }).value, { date: '2026-12-20', title: 'Start work', note: 'first step', contractId: 'contract-1' })
  assert.equal(validateEventDraft({ date: '2026-12-20', title: ' ', note: '', contractId: '' }).errors.title, 'eventForm.error.name')
})

test('sorting is deterministic and summarising joins payment rows to contracts', () => {
  const bills = [
    { id: 'b1', date: '2026-12-19', createdAt: 1, amountCents: 100, contractId: 'c1' },
    { id: 'b2', date: '2026-12-20', createdAt: 1, amountCents: 200, contractId: 'c1' },
    { id: 'b3', date: '2026-12-19', createdAt: 2, amountCents: 50, contractId: null },
    { id: 'b4', date: '2026-12-19', createdAt: 2, amountCents: 25, contractId: 'missing' },
  ]
  assert.deepEqual(sortBills(bills).map(bill => bill.id), ['b2', 'b3', 'b4', 'b1'])
  const original = JSON.stringify(bills)
  sortBills(bills)
  assert.equal(JSON.stringify(bills), original, 'sorting does not mutate the input array')
  const contracts = [
    { id: 'c2', name: 'Later', totalCents: null, createdAt: 2 },
    { id: 'c1', name: 'First', totalCents: 1000, createdAt: 1 },
  ]
  assert.deepEqual(sortContracts(contracts).map(item => item.id), ['c1', 'c2'])
  const summaries = computeContractSummaries(sortContracts(contracts), bills)
  assert.deepEqual(summaries.map(item => ({ id: item.contract.id, paid: item.paid, count: item.count, remaining: item.remaining })), [
    { id: 'c1', paid: 300, count: 2, remaining: 700 },
    { id: 'c2', paid: 0, count: 0, remaining: null },
  ])
  assert.deepEqual(sortEvents([
    { id: 'e1', date: '2026-12-20', createdAt: 1 },
    { id: 'e2', date: '2026-12-20', createdAt: 2 },
  ]).map(event => event.id), ['e2', 'e1'])
})

test('paid percentage handles partial, overpaid, and unknown totals', () => {
  assert.equal(calculatePaidPercent(25000, 100000), 25)
  assert.equal(calculatePaidPercent(1, 3), 33.3)
  assert.equal(calculatePaidPercent(50000, 40000), 125)
  assert.equal(calculatePaidPercent(25000, 0), 0)
})

test('timeline groups bills and events by date and sorts newest first', () => {
  const bills = [
    { id: 'b1', date: '2026-12-19', createdAt: 1, amountCents: 100 },
    { id: 'b2', date: '2026-12-19', createdAt: 2, amountCents: 200 },
    { id: 'b3', date: '2026-12-21', createdAt: 1, amountCents: 300 },
  ]
  const events = [{ id: 'e1', date: '2026-12-19', createdAt: 3, title: 'Start' }]
  const days = buildTimelineDays(bills, events)
  assert.deepEqual(days.map(day => day.date), ['2026-12-21', '2026-12-19'])
  assert.deepEqual(days[1].items.map(item => `${item.type}:${item.id}`), ['event:e1', 'bill:b2', 'bill:b1'])
  assert.equal(days[0].items[0].bill.amountCents, 300)
})

test('both locales expose exactly the same copy keys', () => {
  assert.deepEqual(Object.keys(ZH).sort(), Object.keys(EN).sort())
  for (const [key, value] of Object.entries(ZH)) {
    assert.ok(typeof value === 'string' && value.length > 0, `${key} must have Chinese copy`)
    assert.ok(typeof EN[key] === 'string' && EN[key].length > 0, `${key} must have English copy`)
  }
  assert.equal(money(123456, 'zh-CN'), '¥1,234.56')
  assert.match(money(123456, 'en-US'), /1,234\.56/)
})
