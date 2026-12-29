import { LEDGER_ROUTE } from './config.js'

export function newBillId() {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  } catch (_error) {
    // The fallback remains local and collision-resistant enough for one ledger.
  }
  return `bill-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

export function newContractId() {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return `contract-${crypto.randomUUID()}`
  } catch (_error) {
    // The fallback remains local and collision-resistant enough for one ledger.
  }
  return `contract-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

export function newEventId() {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return `event-${crypto.randomUUID()}`
  } catch (_error) {
    // The fallback remains local and collision-resistant enough for one ledger.
  }
  return `event-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

export async function ledgerRequest(method, payload, signal) {
  const init = {
    method,
    credentials: 'same-origin',
    cache: 'no-store',
    headers: { accept: 'application/json' },
    signal,
  }
  if (payload !== undefined) {
    init.headers = { ...init.headers, 'content-type': 'application/json' }
    init.body = JSON.stringify(payload)
  }
  const response = await fetch(LEDGER_ROUTE, init)
  let data = null
  try {
    data = await response.json()
  } catch (_error) {
    // The HTTP status still decides the outcome when the body is not JSON.
  }
  if (!response.ok) {
    const error = new Error(`Ledger request failed with HTTP ${response.status}`)
    error.status = response.status
    if (data !== null && typeof data === 'object' && typeof data.code === 'string') error.code = data.code
    throw error
  }
  if (data === null || typeof data !== 'object' || data.version !== 3
    || !Array.isArray(data.bills) || !Array.isArray(data.contracts) || !Array.isArray(data.events)) {
    throw new Error('Unexpected ledger response')
  }
  return { bills: data.bills, contracts: data.contracts, events: data.events }
}
