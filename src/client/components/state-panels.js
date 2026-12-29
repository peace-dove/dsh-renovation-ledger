import { createElement as h } from 'react'
import { IconLedger, IconWarning } from '../icons.js'

export function LoadingPanel({ t }) {
  return h('div', { className: 'dsh-ledger-statePanel dsh-ledger-statePanel--loading', role: 'status', 'aria-live': 'polite' },
    h('span', { className: 'dsh-ledger-spinner', 'aria-hidden': 'true' }),
    h('p', { className: 'dsh-ledger-stateText' }, t('page.loading')))
}

export function LoadErrorPanel({ t, onRetry }) {
  return h('div', { className: 'dsh-ledger-statePanel', role: 'alert' },
    h('span', { className: 'dsh-ledger-stateIcon', 'aria-hidden': 'true' }, h(IconWarning, { size: 24 })),
    h('h2', { className: 'dsh-ledger-stateTitle' }, t('page.loadErrorTitle')),
    h('p', { className: 'dsh-ledger-stateDescription' }, t('page.loadErrorDescription')),
    h('button', { type: 'button', className: 'dsh-ledger-btn dsh-ledger-btn--primary', onClick: onRetry },
      t('page.retry')))
}

export function EmptyPanel({ t }) {
  return h('div', { className: 'dsh-ledger-emptyPanel' },
    h('span', { className: 'dsh-ledger-emptyIcon', 'aria-hidden': 'true' }, h(IconLedger, { size: 32 })),
    h('h2', { className: 'dsh-ledger-emptyTitle' }, t('empty.title')),
    h('p', { className: 'dsh-ledger-emptyDescription' }, t('empty.description')))
}
