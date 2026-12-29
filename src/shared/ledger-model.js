import { FIELD_LIMITS, MAX_AMOUNT_CENTS } from './limits.js'

const MONEY_FORMATS = new Map()

export function money(cents, locale) {
  const key = typeof locale === 'string' && locale.toLowerCase().startsWith('zh') ? 'zh-CN' : 'en-US'
  let formatter = MONEY_FORMATS.get(key)
  if (formatter === undefined) {
    formatter = new Intl.NumberFormat(key, {
      style: 'currency', currency: 'CNY', currencyDisplay: 'narrowSymbol',
      minimumFractionDigits: 2, maximumFractionDigits: 2,
    })
    MONEY_FORMATS.set(key, formatter)
  }
  return formatter.format(cents / 100)
}

export function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  if (year < 1000) return false
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

export function todayIso() {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function parseAmountToCents(raw) {
  const text = String(raw ?? '').trim().replace(/,/g, '')
  if (!/^\d+(?:\.\d{1,2})?$/.test(text)) return null
  const [whole, fraction = ''] = text.split('.')
  const wholeValue = Number(whole)
  if (!Number.isSafeInteger(wholeValue)) return null
  const cents = wholeValue * 100 + Number((fraction + '00').slice(0, 2))
  if (!Number.isSafeInteger(cents) || cents <= 0 || cents > MAX_AMOUNT_CENTS) return null
  return cents
}

export function validateBillDraft(draft) {
  const errors = {}
  const date = typeof draft.date === 'string' ? draft.date.trim() : ''
  if (!isValidDate(date)) errors.date = 'form.error.date'

  const fields = ['project', 'merchant']
  const clean = {}
  for (const field of fields) {
    const raw = typeof draft[field] === 'string' ? draft[field] : ''
    const normalized = raw.trim().replace(/\s+/g, ' ')
    if (normalized.length > FIELD_LIMITS[field]) errors[field] = `form.error.${field}Long`
    else clean[field] = normalized
  }
  if (clean.project === '') errors.project = 'form.error.project'

  const amountCents = parseAmountToCents(draft.amount)
  if (amountCents === null) errors.amount = 'form.error.amount'
  const contractId = typeof draft.contractId === 'string' && draft.contractId !== '' ? draft.contractId : null

  if (Object.keys(errors).length > 0) return { errors, value: null }
  return {
    errors: {},
    value: {
      date,
      project: clean.project,
      merchant: clean.merchant,
      amountCents,
      contractId,
    },
  }
}

export function validateContractDraft(draft) {
  const errors = {}
  const name = typeof draft.name === 'string' ? draft.name.trim().replace(/\s+/g, ' ') : ''
  if (name === '') errors.name = 'contracts.nameError'
  else if (name.length > FIELD_LIMITS.contractName) errors.name = 'contracts.nameLong'

  const rawTotal = typeof draft.total === 'string' ? draft.total.trim() : ''
  let totalCents = null
  if (rawTotal !== '') {
    totalCents = parseAmountToCents(rawTotal)
    if (totalCents === null) errors.total = 'contracts.totalError'
  }

  if (Object.keys(errors).length > 0) return { errors, value: null }
  return { errors: {}, value: { name, totalCents } }
}

export function validateEventDraft(draft) {
  const errors = {}
  const date = typeof draft.date === 'string' ? draft.date.trim() : ''
  if (!isValidDate(date)) errors.date = 'eventForm.error.date'
  const title = typeof draft.title === 'string' ? draft.title.trim().replace(/\s+/g, ' ') : ''
  if (title === '') errors.title = 'eventForm.error.name'
  else if (title.length > FIELD_LIMITS.eventTitle) errors.title = 'eventForm.error.nameLong'
  const note = typeof draft.note === 'string' ? draft.note.trim().replace(/\s+/g, ' ') : ''
  if (note.length > FIELD_LIMITS.eventNote) errors.note = 'eventForm.error.noteLong'
  const contractId = typeof draft.contractId === 'string' && draft.contractId !== '' ? draft.contractId : null
  if (Object.keys(errors).length > 0) return { errors, value: null }
  return { errors: {}, value: { date, title, note, contractId } }
}

export function sortBills(bills) {
  return [...bills].sort((a, b) =>
    b.date.localeCompare(a.date)
    || b.createdAt - a.createdAt
    || String(a.id).localeCompare(String(b.id)))
}

export function sortContracts(contracts) {
  return [...contracts].sort((a, b) =>
    a.createdAt - b.createdAt || String(a.id).localeCompare(String(b.id)))
}

/**
 * Join every recorded payment back to its contract. Every recorded bill is
 * money already paid; remaining is contract total minus paid.
 */
export function computeContractSummaries(contracts, bills) {
  const buckets = new Map(contracts.map(contract => [contract.id, {
    contract, paid: 0, count: 0,
  }]))
  for (const bill of bills) {
    if (bill.contractId === null || bill.contractId === undefined) continue
    const bucket = buckets.get(bill.contractId)
    if (bucket === undefined) continue
    bucket.count += 1
    bucket.paid += bill.amountCents
  }
  return [...buckets.values()].map(({ contract, paid, count }) => ({
    contract,
    paid,
    count,
    remaining: contract.totalCents === null ? null : contract.totalCents - paid,
  }))
}

/** Paid share as a percentage rounded to one decimal; may exceed 100 when overpaid. */
export function calculatePaidPercent(paid, total) {
  if (typeof total !== 'number' || total <= 0) return 0
  return Math.round(paid / total * 1000) / 10
}

export function sortEvents(events) {
  return [...events].sort((a, b) =>
    b.date.localeCompare(a.date)
    || b.createdAt - a.createdAt
    || String(a.id).localeCompare(String(b.id)))
}

export function formatTimelineDate(dateText, locale) {
  const date = new Date(`${dateText}T12:00:00`)
  if (Number.isNaN(date.getTime())) return dateText
  const tag = typeof locale === 'string' && locale.toLowerCase().startsWith('zh') ? 'zh-CN' : 'en-US'
  try {
    const day = new Intl.DateTimeFormat(tag, { year: 'numeric', month: 'long', day: 'numeric' }).format(date)
    const weekday = new Intl.DateTimeFormat(tag, { weekday: 'short' }).format(date)
    return `${day} · ${weekday}`
  } catch (_error) {
    return dateText
  }
}

export function timelineDateParts(dateText, locale) {
  const date = new Date(`${dateText}T12:00:00`)
  if (Number.isNaN(date.getTime())) return { day: dateText, month: '', weekday: '' }
  const tag = typeof locale === 'string' && locale.toLowerCase().startsWith('zh') ? 'zh-CN' : 'en-US'
  try {
    return {
      day: String(date.getDate()),
      month: new Intl.DateTimeFormat(tag, { year: 'numeric', month: 'short' }).format(date),
      weekday: new Intl.DateTimeFormat(tag, { weekday: 'short' }).format(date),
    }
  } catch (_error) {
    return { day: dateText, month: '', weekday: '' }
  }
}

/** Bills + manual events, grouped by day. Bills are read from the ledger, never duplicated. */
export function buildTimelineDays(bills, events) {
  const days = new Map()
  const add = (date, item) => {
    let bucket = days.get(date)
    if (bucket === undefined) {
      bucket = { date, items: [] }
      days.set(date, bucket)
    }
    bucket.items.push(item)
  }
  for (const bill of bills) add(bill.date, { type: 'bill', id: bill.id, createdAt: bill.createdAt, bill })
  for (const event of events) add(event.date, { type: 'event', id: event.id, createdAt: event.createdAt, event })
  for (const bucket of days.values()) {
    bucket.items.sort((a, b) => b.createdAt - a.createdAt || a.id.localeCompare(b.id))
  }
  return [...days.values()].sort((a, b) => b.date.localeCompare(a.date))
}
