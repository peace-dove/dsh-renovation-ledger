import { createElement as h, useId, useRef, useState } from 'react'
import { FIELD_LIMITS, MAX_CONTRACTS } from '../../shared/limits.js'
import { validateContractDraft } from '../../shared/ledger-model.js'
import { IconClose } from '../icons.js'
import { ModalShell } from './modal-shell.js'

export function ContractFormModal({ t, contract, onClose, onSubmit, returnFocus }) {
  const uid = useId()
  const titleId = `${uid}-title`
  const descriptionId = `${uid}-description`
  const editing = contract !== null && contract !== undefined
  const [draft, setDraft] = useState({
    name: editing ? contract.name : '',
    total: editing && contract.totalCents !== null ? String(contract.totalCents / 100) : '',
  })
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const nameRef = useRef(null)
  const totalRef = useRef(null)
  const ids = { name: `${uid}-name`, total: `${uid}-total` }
  const refs = { name: nameRef, total: totalRef }

  const updateField = (field) => (event) => {
    const value = event.target.value
    setDraft(current => ({ ...current, [field]: value }))
    setSubmitError('')
    if (errors[field]) {
      setErrors(current => {
        if (!current[field]) return current
        const next = { ...current }
        delete next[field]
        return next
      })
    }
  }

  const close = () => {
    if (!submitting) onClose()
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitting) return
    const result = validateContractDraft(draft)
    if (result.value === null) {
      setErrors(result.errors)
      setSubmitError(t('form.error.focus'))
      const first = ['name', 'total'].find(field => result.errors[field])
      if (first) refs[first].current?.focus()
      return
    }
    setErrors({})
    setSubmitError('')
    setSubmitting(true)
    try {
      const outcome = await onSubmit(result.value)
      if (outcome !== null && outcome !== undefined && outcome.ok) {
        onClose()
        return
      }
      setSubmitting(false)
      if (outcome !== null && outcome !== undefined && outcome.code === 'too-many-contracts') {
        setSubmitError(t('contracts.tooMany', { max: MAX_CONTRACTS }))
      } else {
        setSubmitError(t('contracts.saveError'))
      }
    } catch (_error) {
      setSubmitting(false)
      setSubmitError(t('contracts.saveError'))
    }
  }

  const fieldError = (field) => errors[field]
    ? h('span', { id: `${ids[field]}-error`, className: 'dsh-ledger-fieldError' }, t(errors[field]))
    : null

  return h(ModalShell, {
    titleId, descriptionId, onClose: close, className: 'dsh-ledger-modal--form', returnFocus,
  },
  h('div', { className: 'dsh-ledger-modalHead' },
    h('div', { className: 'dsh-ledger-modalTitleWrap' },
      h('h2', { id: titleId, className: 'dsh-ledger-modalTitle' },
        t(editing ? 'contracts.editTitle' : 'contracts.createTitle')),
      h('div', { id: descriptionId, className: 'dsh-ledger-modalDesc' },
        h('p', null, t('contracts.formDescription')),
        h('p', { className: 'dsh-ledger-modalNote' }, t('contracts.localNote')))),
    h('button', {
      type: 'button', className: 'dsh-ledger-iconBtn dsh-ledger-modalClose',
      'aria-label': t('contracts.close'), title: t('contracts.close'),
      onClick: close, disabled: submitting,
    }, h(IconClose, { size: 16 }))),
  h('form', { className: 'dsh-ledger-form', onSubmit: handleSubmit, noValidate: true, 'aria-busy': submitting || undefined },
    h('div', { className: 'dsh-ledger-formGrid' },
      h('div', { className: 'dsh-ledger-field dsh-ledger-field--wide' },
        h('label', { className: 'dsh-ledger-fieldLabel', htmlFor: ids.name }, t('contracts.name')),
        h('input', {
          id: ids.name, ref: nameRef, value: draft.name, onChange: updateField('name'),
          className: `dsh-ledger-input${errors.name ? ' dsh-ledger-input--invalid' : ''}`,
          type: 'text', maxLength: FIELD_LIMITS.contractName, placeholder: t('contracts.namePlaceholder'),
          autoComplete: 'off', disabled: submitting, required: true, 'data-autofocus': 'true',
          'aria-invalid': errors.name ? 'true' : undefined,
          'aria-describedby': errors.name ? `${ids.name}-error` : undefined,
        }),
        fieldError('name')),
      h('div', { className: 'dsh-ledger-field dsh-ledger-field--wide' },
        h('label', { className: 'dsh-ledger-fieldLabel', htmlFor: ids.total }, t('contracts.totalLabel')),
        h('input', {
          id: ids.total, ref: totalRef, value: draft.total, onChange: updateField('total'),
          className: `dsh-ledger-input${errors.total ? ' dsh-ledger-input--invalid' : ''}`,
          type: 'text', inputMode: 'decimal', placeholder: t('contracts.totalPlaceholder'),
          autoComplete: 'off', disabled: submitting,
          'aria-invalid': errors.total ? 'true' : undefined,
          'aria-describedby': errors.total ? `${ids.total}-error` : undefined,
        }),
        fieldError('total'))),
    submitError !== '' && h('p', { className: 'dsh-ledger-formError', role: 'alert' }, submitError),
    h('div', { className: 'dsh-ledger-modalFoot' },
      h('button', {
        type: 'button', className: 'dsh-ledger-btn dsh-ledger-btn--ghost',
        onClick: close, disabled: submitting,
      }, t('form.cancel')),
      h('button', {
        type: 'submit', className: 'dsh-ledger-btn dsh-ledger-btn--primary',
        disabled: submitting, 'aria-busy': submitting || undefined,
      }, submitting ? t('contracts.saving') : t('contracts.save')))))
}
