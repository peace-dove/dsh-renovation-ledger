/**
 * Host half of 装修账本 (Renovation ledger).
 *
 * The browser half cannot use localStorage as its durable store: the Desktop
 * app assigns a fresh loopback port on every launch and browser storage is
 * origin-scoped. This entry wires an owner-only JSON route to a ledger file
 * under DSH_HOME/data. Unloading disposes the route; the saved file stays
 * independent of the UI and is never rewritten on teardown.
 */
import { createRouteHandler, ROUTE_PATH } from './src/host/route.js'
import { ledgerFile } from './src/host/store.js'

/** The Web carrier is required to serve the browser half's same-origin reads and writes. */
export const inject = ['webServer']

/** Register the owner-only ledger route and remove it again when this plugin unloads. */
export function apply(ctx) {
  const handler = createRouteHandler(ledgerFile())
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    auth: 'required',
    path: ROUTE_PATH,
    handler,
  }), 'renovation-ledger: local storage route')
}
