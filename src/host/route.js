/**
 * The owner-only HTTP route that fronts the ledger file. Request validation and
 * serialization live here; persistence lives in ./store.js.
 */
import { MAX_BILLS, MAX_CONTRACTS, MAX_EVENTS } from '../shared/limits.js'
import { readLedger, validateLedger, writeLedger } from './store.js'

// Stable identifiers retained from the first local install.
export const ROUTE_PATH = '/dsh-local/view-b3d4d88c-b9b0-47f2-b84b-912b2d96bcef/ledger'
const MAX_BODY_BYTES = 4 * 1024 * 1024

function sendJson(res, status, payload) {
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.setHeader('x-content-type-options', 'nosniff')
  res.end(JSON.stringify(payload))
}

function sendMethodNotAllowed(res) {
  res.statusCode = 405
  res.setHeader('allow', 'GET, POST')
  res.setHeader('cache-control', 'no-store')
  res.end()
}

/** Collect a bounded request body as UTF-8 text; null means the ceiling was crossed. */
async function readBoundedBody(req) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.byteLength
    if (size > MAX_BODY_BYTES) {
      req.resume()
      return null
    }
    chunks.push(chunk)
  }
  return Buffer.concat(chunks, size).toString('utf8')
}

/**
 * One serialized route actor per plugin activation: writes never interleave,
 * and a GET queued behind a write observes the committed replacement.
 */
export function createRouteHandler(file) {
  let tail = Promise.resolve()
  const serialize = (task) => {
    const next = tail.then(task, task)
    tail = next.then(() => undefined, () => undefined)
    return next
  }

  return async (req, res, peer) => {
    try {
      if (peer?.principal.kind !== 'owner') {
        sendJson(res, 403, { code: 'forbidden', message: 'Owner access is required' })
        return
      }
      if (req.method === 'GET') {
        const ledger = await serialize(() => readLedger(file))
        sendJson(res, 200, ledger)
        return
      }
      if (req.method !== 'POST') {
        sendMethodNotAllowed(res)
        return
      }
      const essence = String(req.headers['content-type'] ?? '').split(';', 1)[0].trim().toLowerCase()
      if (essence !== 'application/json') {
        sendJson(res, 415, { code: 'unsupported-media-type', message: 'content-type must be application/json' })
        return
      }
      let text
      try {
        text = await readBoundedBody(req)
      } catch (_error) {
        sendJson(res, 400, { code: 'bad-request', message: 'The request body could not be read' })
        return
      }
      if (text === null) {
        sendJson(res, 413, { code: 'payload-too-large', message: 'The request body is too large' })
        return
      }
      let payload
      try {
        payload = JSON.parse(text)
      } catch (_error) {
        sendJson(res, 400, { code: 'invalid-ledger', message: 'The request body is not valid JSON' })
        return
      }
      const validated = validateLedger(payload)
      if (!validated.ok) {
        if (validated.code === 'too-many-bills') {
          sendJson(res, 422, { code: 'too-many-bills', message: `The ledger can store up to ${MAX_BILLS} bills` })
        } else if (validated.code === 'too-many-contracts') {
          sendJson(res, 422, { code: 'too-many-contracts', message: `The ledger can store up to ${MAX_CONTRACTS} contracts` })
        } else if (validated.code === 'too-many-events') {
          sendJson(res, 422, { code: 'too-many-events', message: `The ledger can store up to ${MAX_EVENTS} events` })
        } else {
          sendJson(res, 400, { code: 'invalid-ledger', message: 'The ledger payload is invalid' })
        }
        return
      }
      const ledger = { version: 3, bills: validated.bills, contracts: validated.contracts, events: validated.events }
      await serialize(() => writeLedger(file, ledger))
      sendJson(res, 200, ledger)
    } catch (error) {
      console.error('[renovation-ledger] host request failed:', error)
      if (!res.headersSent) {
        const code = error !== null && typeof error === 'object' && error.code === 'ledger-unreadable'
          ? 'ledger-unreadable' : 'storage-error'
        sendJson(res, 500, { code, message: 'Ledger storage is unavailable' })
      } else {
        res.end()
      }
    }
  }
}
