/**
 * Limits shared by the Host, the browser, and the Excel export.
 * Changing these values affects validation at both ends of the local API.
 */
export const MAX_BILLS = 5000
export const MAX_CONTRACTS = 1000
export const MAX_EVENTS = 5000
export const MAX_AMOUNT_CENTS = 99999999999
export const FIELD_LIMITS = Object.freeze({
  project: 120,
  merchant: 120,
  contractName: 120,
  eventTitle: 120,
  eventNote: 500,
})
