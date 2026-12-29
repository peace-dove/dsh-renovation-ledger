/**
 * Validate and persist the ledger file. This module owns the file format and
 * the atomic write path; it does not know about HTTP.
 */
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { FIELD_LIMITS, MAX_AMOUNT_CENTS, MAX_BILLS, MAX_CONTRACTS, MAX_EVENTS } from '../shared/limits.js'
import { isValidDate } from '../shared/ledger-model.js'

// Stable identifiers retained from the first local install.
// DATA_OWNER is the on-disk ledger directory: change it only with a data migration.
const DATA_OWNER = 'view-b3d4d88c-b9b0-47f2-b84b-912b2d96bcef'

/** Resolve the same DSH home the other packages use, without depending on an extra package. */
export function ledgerFile() {
  const configured = typeof process.env.DSH_HOME === 'string' ? process.env.DSH_HOME.trim() : ''
  let home
  if (configured === '') home = join(homedir(), '.dsh')
  else if (configured === '~') home = homedir()
  else if (configured.startsWith('~/') || configured.startsWith('~\\')) home = join(homedir(), configured.slice(2))
  else home = resolve(configured)
  return join(home, 'data', DATA_OWNER, 'ledger.json')
}

/** Collapse surrounding/repeated whitespace while rejecting absent or overlong text. */
function normalizeText(value, maxLength) {
  if (typeof value !== 'string') return null
  const text = value.trim().replace(/\s+/g, ' ')
  if (text === '' || text.length > maxLength) return null
  return text
}

/** Optional text may be absent or blank; overlong values are still rejected. */
function normalizeOptionalText(value, maxLength) {
  if (value === undefined || value === null) return ''
  if (typeof value !== 'string') return null
  const text = value.trim().replace(/\s+/g, ' ')
  if (text.length > maxLength) return null
  return text
}

function isValidId(value) {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{1,100}$/.test(value)
}


/** Return a clean record with only the fields this ledger owns, or null. */
function normalizeBill(raw) {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return null
  const { id, date, amountCents, createdAt } = raw
  if (!isValidId(id)) return null
  if (!isValidDate(date)) return null
  const project = normalizeText(raw.project, FIELD_LIMITS.project)
  if (project === null) return null
  const merchant = normalizeOptionalText(raw.merchant, FIELD_LIMITS.merchant)
  if (merchant === null) return null
  if (!Number.isSafeInteger(amountCents) || amountCents <= 0 || amountCents > MAX_AMOUNT_CENTS) return null
  if (!Number.isSafeInteger(createdAt) || createdAt < 0) return null
  let contractId = null
  if (raw.contractId !== undefined && raw.contractId !== null && raw.contractId !== '') {
    if (!isValidId(raw.contractId)) return null
    contractId = raw.contractId
  }
  return { id, date, project, merchant, amountCents, contractId, createdAt }
}

/** One contract (or project) groups several payment rows and may hold the agreed total. */
function normalizeContract(raw) {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return null
  const { id, name, totalCents, createdAt } = raw
  if (!isValidId(id)) return null
  const cleanName = normalizeText(name, FIELD_LIMITS.contractName)
  if (cleanName === null) return null
  if (totalCents !== null && totalCents !== undefined
    && (!Number.isSafeInteger(totalCents) || totalCents <= 0 || totalCents > MAX_AMOUNT_CENTS)) return null
  if (!Number.isSafeInteger(createdAt) || createdAt < 0) return null
  return { id, name: cleanName, totalCents: totalCents === undefined ? null : totalCents, createdAt }
}

/** A manual timeline marker, such as a ground-breaking or an inspection. */
function normalizeEvent(raw) {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return null
  const { id, date, createdAt } = raw
  if (!isValidId(id)) return null
  if (!isValidDate(date)) return null
  const title = normalizeText(raw.title, FIELD_LIMITS.eventTitle)
  if (title === null) return null
  const note = normalizeOptionalText(raw.note, FIELD_LIMITS.eventNote)
  if (note === null) return null
  if (!Number.isSafeInteger(createdAt) || createdAt < 0) return null
  let contractId = null
  if (raw.contractId !== undefined && raw.contractId !== null && raw.contractId !== '') {
    if (!isValidId(raw.contractId)) return null
    contractId = raw.contractId
  }
  return { id, date, title, note, contractId, createdAt }
}

/** Validate one complete ledger payload; missing/extra fields never reach disk. */
export function validateLedger(payload) {
  if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) {
    return { ok: false, code: 'invalid-ledger' }
  }
  if ((payload.version !== 1 && payload.version !== 2 && payload.version !== 3) || !Array.isArray(payload.bills)) {
    return { ok: false, code: 'invalid-ledger' }
  }
  if (payload.version >= 2 && !Array.isArray(payload.contracts)) return { ok: false, code: 'invalid-ledger' }
  if (payload.version === 3 && !Array.isArray(payload.events)) return { ok: false, code: 'invalid-ledger' }
  if (payload.bills.length > MAX_BILLS) return { ok: false, code: 'too-many-bills' }
  const rawContracts = payload.version >= 2 ? payload.contracts : []
  if (rawContracts.length > MAX_CONTRACTS) return { ok: false, code: 'too-many-contracts' }
  const rawEvents = payload.version === 3 ? payload.events : []
  if (rawEvents.length > MAX_EVENTS) return { ok: false, code: 'too-many-events' }
  const bills = []
  const ids = new Set()
  for (const raw of payload.bills) {
    const bill = normalizeBill(raw)
    if (bill === null || ids.has(bill.id)) return { ok: false, code: 'invalid-ledger' }
    ids.add(bill.id)
    bills.push(bill)
  }
  const contracts = []
  const contractIds = new Set()
  for (const raw of rawContracts) {
    const contract = normalizeContract(raw)
    if (contract === null || contractIds.has(contract.id)) return { ok: false, code: 'invalid-ledger' }
    contractIds.add(contract.id)
    contracts.push(contract)
  }
  const events = []
  const eventIds = new Set()
  for (const raw of rawEvents) {
    const event = normalizeEvent(raw)
    if (event === null || eventIds.has(event.id)) return { ok: false, code: 'invalid-ledger' }
    eventIds.add(event.id)
    events.push(event)
  }
  for (const bill of bills) {
    if (bill.contractId !== null && !contractIds.has(bill.contractId)) return { ok: false, code: 'invalid-ledger' }
  }
  for (const event of events) {
    if (event.contractId !== null && !contractIds.has(event.contractId)) return { ok: false, code: 'invalid-ledger' }
  }
  return { ok: true, bills, contracts, events }
}

function storageError(code, message) {
  const error = new Error(message)
  error.code = code
  return error
}

/** Load the whole ledger; a missing file is a legitimately empty ledger. */
export async function readLedger(file) {
  let text
  try {
    text = await readFile(file, 'utf8')
  } catch (error) {
    if (error !== null && typeof error === 'object' && error.code === 'ENOENT') {
      return { version: 3, bills: [], contracts: [], events: [] }
    }
    throw error
  }
  let parsed
  try {
    parsed = JSON.parse(text)
  } catch (_error) {
    throw storageError('ledger-unreadable', 'The ledger file is not valid JSON')
  }
  const validated = validateLedger(parsed)
  if (!validated.ok) throw storageError('ledger-unreadable', 'The ledger file is invalid')
  return { version: 3, bills: validated.bills, contracts: validated.contracts, events: validated.events }
}

/** Replace the ledger through a sibling temp file, so a partial write never becomes the ledger. */
export async function writeLedger(file, ledger) {
  const directory = dirname(file)
  await mkdir(directory, { recursive: true, mode: 0o700 })
  const temporary = join(directory, `.ledger-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}.tmp`)
  try {
    await writeFile(temporary, JSON.stringify({
      version: 3,
      bills: ledger.bills,
      contracts: ledger.contracts,
      events: ledger.events,
    }), { encoding: 'utf8', mode: 0o600 })
    await rename(temporary, file)
  } catch (error) {
    try {
      await unlink(temporary)
    } catch (_cleanupError) {
      // The temporary path may not have been created, or a failed rename may have removed it.
    }
    throw error
  }
}
