import { createElement as h } from 'react'
import { money } from '../../shared/ledger-model.js'

export function Overview({ summaries, bills, locale, t }) {
  const complete = summaries.filter(item => item.contract.totalCents !== null)
  const incompleteCount = summaries.length - complete.length
  const total = complete.reduce((sum, item) => sum + item.contract.totalCents, 0)
  const paid = complete.reduce((sum, item) => sum + item.paid, 0)
  const remaining = total - paid
  const paidShare = total > 0 ? Math.min(100, Math.max(0, paid / total * 100)) : 0
  const paidPercent = Math.round(paidShare)
  const unlinkedPaidBills = bills.filter(bill => !bill.contractId)
  const unlinkedPaid = unlinkedPaidBills.reduce((sum, bill) => sum + bill.amountCents, 0)
  const incompletePaid = summaries.reduce((sum, item) =>
    item.contract.totalCents === null ? sum + item.paid : sum, 0)
  const hasKnownTotal = complete.length > 0
  return h('section', { className: 'dsh-ledger-overview', 'aria-label': t('summary.total') },
    h('div', { className: 'dsh-ledger-overviewHead' },
      h('div', null,
        h('p', { className: 'dsh-ledger-totalLabel' }, t('summary.total')),
        h('p', { className: 'dsh-ledger-total' },
          hasKnownTotal ? money(total, locale) : t('summary.noContractTotal'))),
      h('span', { className: 'dsh-ledger-totalCount' },
        t('summary.billCount', { count: summaries.length }))),
    hasKnownTotal && h('div', {
      className: 'dsh-ledger-progress', role: 'img',
      'aria-label': t('summary.shareAria', { percent: paidPercent }),
    },
    paid > 0 && h('span', {
      className: 'dsh-ledger-progressPart dsh-ledger-progressPart--paid',
      style: { width: `${paidShare}%` },
    })),
    h('div', { className: 'dsh-ledger-splits' },
      h('div', { className: 'dsh-ledger-split' },
        h('span', { className: 'dsh-ledger-dot dsh-ledger-dot--paid', 'aria-hidden': 'true' }),
        h('span', { className: 'dsh-ledger-splitLabel' }, t('summary.paid')),
        h('strong', { className: 'dsh-ledger-splitValue' }, money(paid, locale))),
      h('div', { className: 'dsh-ledger-split' },
        h('span', { className: 'dsh-ledger-dot dsh-ledger-dot--pending', 'aria-hidden': 'true' }),
        h('span', { className: 'dsh-ledger-splitLabel' }, t('summary.pending')),
        h('strong', { className: 'dsh-ledger-splitValue' }, money(remaining, locale)))),
    incompleteCount > 0 && h('p', { className: 'dsh-ledger-overviewNote' },
      t('summary.incomplete', { count: incompleteCount })),
    incompleteCount > 0 && incompletePaid > 0 && h('p', { className: 'dsh-ledger-overviewNote' },
      t('summary.incompletePaid', { amount: money(incompletePaid, locale) })),
    unlinkedPaidBills.length > 0 && h('p', { className: 'dsh-ledger-overviewNote dsh-ledger-overviewNote--warn' },
      t('summary.unlinkedPaid', { count: unlinkedPaidBills.length, amount: money(unlinkedPaid, locale) })))
}
