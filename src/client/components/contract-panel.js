import { createElement as h, useId, useMemo } from 'react'
import { computeContractSummaries, calculatePaidPercent, money } from '../../shared/ledger-model.js'
import { IconTrash } from '../icons.js'

export function ContractPanel({ contracts, bills, locale, t, onEdit, onDelete }) {
  const headingId = useId()
  const summaries = useMemo(() => computeContractSummaries(contracts, bills), [contracts, bills])
  return h('section', { className: 'dsh-ledger-panel dsh-ledger-contracts', 'aria-labelledby': headingId },
    h('div', { className: 'dsh-ledger-panelHead dsh-ledger-contractHead' },
      h('div', { className: 'dsh-ledger-contractHeading' },
        h('h2', { id: headingId, className: 'dsh-ledger-sectionTitle' }, t('contracts.section')))),
    summaries.length === 0
      ? h('p', { className: 'dsh-ledger-panelEmpty' }, t('contracts.empty'))
      : h('div', { className: 'dsh-ledger-contractGrid' }, summaries.map(({ contract, paid, count, remaining }) => {
          const hasTotal = contract.totalCents !== null
          const paidShare = hasTotal ? calculatePaidPercent(paid, contract.totalCents) : 0
          const percent = Math.min(100, Math.max(0, paidShare))
          const overpaid = remaining !== null && remaining < 0
          const totalNode = hasTotal
            ? h('strong', { className: 'dsh-ledger-contractMetricValue' }, money(contract.totalCents, locale))
            : h('strong', { className: 'dsh-ledger-contractMetricValue dsh-ledger-contractMetricValue--muted' }, t('contracts.incomplete'))
          const remainingNode = hasTotal
            ? h('strong', { className: `dsh-ledger-contractMetricValue${overpaid ? ' dsh-ledger-contractMetricValue--danger' : ''}` },
                overpaid ? t('contracts.overpaid', { amount: money(-remaining, locale) }) : money(remaining, locale))
            : h('span', { className: 'dsh-ledger-contractMetricHint' }, t('contracts.incompleteHint'))
          return h('article', { key: contract.id, className: 'dsh-ledger-contract' },
            h('div', { className: 'dsh-ledger-contractTop' },
              h('div', { className: 'dsh-ledger-contractTitleWrap' },
                h('h3', { className: 'dsh-ledger-contractName' }, contract.name),
                h('span', { className: 'dsh-ledger-contractCount' }, t('contracts.count', { count }))),
              h('div', { className: 'dsh-ledger-contractActions' },
                h('button', {
                  type: 'button', className: 'dsh-ledger-linkBtn',
                  'aria-label': t('contracts.editNamed', { name: contract.name }),
                  onClick: () => onEdit(contract),
                }, t('contracts.edit')),
                h('button', {
                  type: 'button', className: 'dsh-ledger-iconBtn dsh-ledger-iconBtn--danger',
                  'aria-label': t('contracts.deleteNamed', { name: contract.name }),
                  title: t('contracts.delete'), onClick: () => onDelete(contract),
                }, h(IconTrash, { size: 14 })))),
            h('div', { className: 'dsh-ledger-contractMetrics' },
              h('div', { className: 'dsh-ledger-contractMetric' },
                h('span', { className: 'dsh-ledger-contractMetricLabel' }, t('contracts.total')), totalNode),
              h('div', { className: 'dsh-ledger-contractMetric' },
                h('span', { className: 'dsh-ledger-contractMetricLabel' }, t('contracts.paid')),
                h('strong', { className: 'dsh-ledger-contractMetricValue' }, money(paid, locale))),
              h('div', { className: 'dsh-ledger-contractMetric' },
                h('span', { className: 'dsh-ledger-contractMetricLabel' }, t('contracts.remaining')), remainingNode)),
            hasTotal && h('div', { className: 'dsh-ledger-contractProgress' },
              h('div', {
                className: 'dsh-ledger-contractBar', role: 'img',
                'aria-label': t('contracts.progressAria', { percent: paidShare }),
              }, h('span', { className: 'dsh-ledger-contractBarFill', style: { width: `${percent}%` } })),
              h('span', {
                className: `dsh-ledger-contractPercent${overpaid ? ' dsh-ledger-contractPercent--danger' : ''}`,
              }, t('contracts.paidPercent', { percent: paidShare }))))
        })))
}
