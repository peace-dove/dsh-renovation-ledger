import { createElement as h, useId, useState } from 'react'
import { money } from '../../shared/ledger-model.js'
import { IconClose, IconTrash } from '../icons.js'
import { ModalShell } from './modal-shell.js'

export function DeleteEventModal({ event, t, onClose, onDelete, returnFocus }) {
  const uid = useId()
  const titleId = `${uid}-title`
  const descriptionId = `${uid}-description`
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const close = () => {
    if (!busy) onClose()
  }
  const confirm = async () => {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const outcome = await onDelete(event)
      if (outcome !== null && outcome !== undefined && outcome.ok) {
        onClose()
        return
      }
      setBusy(false)
      setError(t('events.deleteError'))
    } catch (_error) {
      setBusy(false)
      setError(t('events.deleteError'))
    }
  }
  return h(ModalShell, { titleId, descriptionId, onClose: close, className: 'dsh-ledger-modal--confirm', returnFocus },
    h('div', { className: 'dsh-ledger-modalHead' },
      h('div', { className: 'dsh-ledger-confirmTitle' },
        h('span', { className: 'dsh-ledger-confirmIcon', 'aria-hidden': 'true' }, h(IconTrash, { size: 18 })),
        h('div', null,
          h('h2', { id: titleId, className: 'dsh-ledger-modalTitle' }, t('events.deleteTitle')),
          h('p', { id: descriptionId, className: 'dsh-ledger-modalDesc dsh-ledger-modalDesc--confirm' },
            t('events.deleteDescription', { title: event.title })))),
      h('button', {
        type: 'button', className: 'dsh-ledger-iconBtn dsh-ledger-modalClose',
        'aria-label': t('events.deleteClose'), title: t('events.deleteClose'),
        onClick: close, disabled: busy,
      }, h(IconClose, { size: 16 }))),
    error !== '' && h('p', { className: 'dsh-ledger-formError dsh-ledger-formError--confirm', role: 'alert' }, error),
    h('div', { className: 'dsh-ledger-modalFoot' },
      h('button', {
        type: 'button', className: 'dsh-ledger-btn dsh-ledger-btn--ghost',
        onClick: close, disabled: busy, 'data-autofocus': 'true',
      }, t('eventForm.cancel')),
      h('button', {
        type: 'button', className: 'dsh-ledger-btn dsh-ledger-btn--danger',
        onClick: confirm, disabled: busy, 'aria-busy': busy || undefined,
      }, busy ? t('events.deleting') : t('events.deleteConfirm'))))
}

export function DeleteContractModal({ contract, count, t, onClose, onDelete, returnFocus }) {
  const uid = useId()
  const titleId = `${uid}-title`
  const descriptionId = `${uid}-description`
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const close = () => {
    if (!busy) onClose()
  }
  const confirm = async () => {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const outcome = await onDelete(contract)
      if (outcome !== null && outcome !== undefined && outcome.ok) {
        onClose()
        return
      }
      setBusy(false)
      setError(t('contracts.deleteError'))
    } catch (_error) {
      setBusy(false)
      setError(t('contracts.deleteError'))
    }
  }
  return h(ModalShell, { titleId, descriptionId, onClose: close, className: 'dsh-ledger-modal--confirm', returnFocus },
    h('div', { className: 'dsh-ledger-modalHead' },
      h('div', { className: 'dsh-ledger-confirmTitle' },
        h('span', { className: 'dsh-ledger-confirmIcon', 'aria-hidden': 'true' }, h(IconTrash, { size: 18 })),
        h('div', null,
          h('h2', { id: titleId, className: 'dsh-ledger-modalTitle' }, t('contracts.deleteTitle')),
          h('p', { id: descriptionId, className: 'dsh-ledger-modalDesc dsh-ledger-modalDesc--confirm' },
            t('contracts.deleteDescription', { name: contract.name, count })))),
      h('button', {
        type: 'button', className: 'dsh-ledger-iconBtn dsh-ledger-modalClose',
        'aria-label': t('contracts.deleteClose'), title: t('contracts.deleteClose'), onClick: close, disabled: busy,
      }, h(IconClose, { size: 16 }))),
    error !== '' && h('p', { className: 'dsh-ledger-formError dsh-ledger-formError--confirm', role: 'alert' }, error),
    h('div', { className: 'dsh-ledger-modalFoot' },
      h('button', {
        type: 'button', className: 'dsh-ledger-btn dsh-ledger-btn--ghost',
        onClick: close, disabled: busy, 'data-autofocus': 'true',
      }, t('delete.cancel')),
      h('button', {
        type: 'button', className: 'dsh-ledger-btn dsh-ledger-btn--danger',
        onClick: confirm, disabled: busy, 'aria-busy': busy || undefined,
      }, busy ? t('contracts.deleting') : t('contracts.deleteConfirm'))))
}

export function DeleteBillModal({ bill, t, locale, onClose, onDelete, returnFocus }) {
  const uid = useId()
  const titleId = `${uid}-title`
  const descriptionId = `${uid}-description`
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const close = () => {
    if (!busy) onClose()
  }
  const confirm = async () => {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const outcome = await onDelete(bill)
      if (outcome !== null && outcome !== undefined && outcome.ok) {
        onClose()
        return
      }
      setBusy(false)
      setError(t('delete.error'))
    } catch (_error) {
      setBusy(false)
      setError(t('delete.error'))
    }
  }
  return h(ModalShell, { titleId, descriptionId, onClose: close, className: 'dsh-ledger-modal--confirm', returnFocus },
    h('div', { className: 'dsh-ledger-modalHead' },
      h('div', { className: 'dsh-ledger-confirmTitle' },
        h('span', { className: 'dsh-ledger-confirmIcon', 'aria-hidden': 'true' }, h(IconTrash, { size: 18 })),
        h('div', null,
          h('h2', { id: titleId, className: 'dsh-ledger-modalTitle' }, t('delete.title')),
          h('p', { id: descriptionId, className: 'dsh-ledger-modalDesc dsh-ledger-modalDesc--confirm' },
            t('delete.description', { project: bill.project, amount: money(bill.amountCents, locale) })))),
      h('button', {
        type: 'button', className: 'dsh-ledger-iconBtn dsh-ledger-modalClose',
        'aria-label': t('delete.close'), title: t('delete.close'), onClick: close, disabled: busy,
      }, h(IconClose, { size: 16 }))),
    error !== '' && h('p', { className: 'dsh-ledger-formError dsh-ledger-formError--confirm', role: 'alert' }, error),
    h('div', { className: 'dsh-ledger-modalFoot' },
      h('button', {
        type: 'button', className: 'dsh-ledger-btn dsh-ledger-btn--ghost',
        onClick: close, disabled: busy, 'data-autofocus': 'true',
      }, t('delete.cancel')),
      h('button', {
        type: 'button', className: 'dsh-ledger-btn dsh-ledger-btn--danger',
        onClick: confirm, disabled: busy, 'aria-busy': busy || undefined,
      }, busy ? t('delete.deleting') : t('delete.confirm'))))
}
