import { createElement as h, useId, useMemo, useRef, useState } from 'react'
import { FIELD_LIMITS, MAX_BILLS } from '../../shared/limits.js'
import { money, todayIso, validateBillDraft } from '../../shared/ledger-model.js'
import { IconClose } from '../icons.js'
import { ModalShell } from './modal-shell.js'

const REQUIRED_BILL_FIELDS = new Set(['date', 'amount', 'project'])

export function BillFormModal({ t, locale, existingBills, contracts, bill = null, onClose, onSubmit, returnFocus }) {
  const uid = useId()
  const titleId = `${uid}-title`
  const descriptionId = `${uid}-description`
  const editing = bill !== null && bill !== undefined
  const [draft, setDraft] = useState(() => editing
    ? {
        date: bill.date,
        project: bill.project,
        merchant: bill.merchant ?? '',
        amount: String(bill.amountCents / 100),
        contractId: bill.contractId ?? '',
      }
    : {
        date: todayIso(), project: '', merchant: '', amount: '', contractId: '',
      })
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const dateRef = useRef(null)
  const projectRef = useRef(null)
  const merchantRef = useRef(null)
  const amountRef = useRef(null)
  const refs = { date: dateRef, project: projectRef, merchant: merchantRef, amount: amountRef }
  const ids = {
    date: `${uid}-date`, project: `${uid}-project`,
    merchant: `${uid}-merchant`, amount: `${uid}-amount`,
    contractId: `${uid}-contract`,
  }
  const duplicateContractNames = useMemo(() => {
    const counts = new Map()
    for (const contract of contracts) counts.set(contract.name, (counts.get(contract.name) ?? 0) + 1)
    return new Set([...counts.entries()].filter(([, count]) => count > 1).map(([name]) => name))
  }, [contracts])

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
    const result = validateBillDraft(draft)
    if (result.value === null) {
      setErrors(result.errors)
      setSubmitError(t('form.error.focus'))
      const first = ['date', 'project', 'merchant', 'amount'].find(field => result.errors[field])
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
      if (outcome !== null && outcome !== undefined && outcome.code === 'too-many-bills') {
        setSubmitError(t('form.error.tooMany', { max: MAX_BILLS }))
      } else {
        setSubmitError(t('form.error.save'))
      }
    } catch (_error) {
      setSubmitting(false)
      setSubmitError(t('form.error.save'))
    }
  }

  const inputProps = (field) => ({
    id: ids[field],
    ref: refs[field],
    value: draft[field],
    onChange: updateField(field),
    disabled: submitting,
    required: REQUIRED_BILL_FIELDS.has(field),
    autoComplete: 'off',
    'aria-invalid': errors[field] ? 'true' : undefined,
    'aria-describedby': errors[field] ? `${ids[field]}-error` : undefined,
    'data-autofocus': field === 'date' ? 'true' : undefined,
  })
  const fieldError = (field) => errors[field]
    ? h('span', { id: `${ids[field]}-error`, className: 'dsh-ledger-fieldError' }, t(errors[field]))
    : null
  const field = (name, control, extraClass) => h('div', {
    className: `dsh-ledger-field${extraClass ? ` ${extraClass}` : ''}`,
  },
  h('label', { className: 'dsh-ledger-fieldLabel', htmlFor: ids[name] }, t(`form.${name}`)),
  control,
  fieldError(name))

  return h(ModalShell, {
    titleId, descriptionId, onClose: close, className: 'dsh-ledger-modal--form', returnFocus,
  },
  h('div', { className: 'dsh-ledger-modalHead' },
    h('div', { className: 'dsh-ledger-modalTitleWrap' },
      h('h2', { id: titleId, className: 'dsh-ledger-modalTitle' },
        t(editing ? 'form.editTitle' : 'form.title')),
      h('div', { id: descriptionId, className: 'dsh-ledger-modalDesc' },
        h('p', null, t('form.description')),
        h('p', { className: 'dsh-ledger-modalNote' }, t('form.localNote')))),
    h('button', {
      type: 'button', className: 'dsh-ledger-iconBtn dsh-ledger-modalClose',
      'aria-label': t('form.close'), title: t('form.close'),
      onClick: close, disabled: submitting,
    }, h(IconClose, { size: 16 }))),
  h('form', { className: 'dsh-ledger-form', onSubmit: handleSubmit, noValidate: true, 'aria-busy': submitting || undefined },
    h('div', { className: 'dsh-ledger-formGrid' },
      field('date', h('input', {
        ...inputProps('date'), className: `dsh-ledger-input${errors.date ? ' dsh-ledger-input--invalid' : ''}`,
        type: 'date',
      })),
      field('amount', h('input', {
        ...inputProps('amount'), className: `dsh-ledger-input${errors.amount ? ' dsh-ledger-input--invalid' : ''}`,
        type: 'text', inputMode: 'decimal', placeholder: t('form.amountPlaceholder'),
      })),
      field('project', h('input', {
        ...inputProps('project'), className: `dsh-ledger-input${errors.project ? ' dsh-ledger-input--invalid' : ''}`,
        type: 'text', maxLength: FIELD_LIMITS.project, placeholder: t('form.projectPlaceholder'),
      }), 'dsh-ledger-field--wide'),
      h('div', { className: 'dsh-ledger-field dsh-ledger-field--wide' },
        h('label', { className: 'dsh-ledger-fieldLabel', htmlFor: ids.contractId }, t('contracts.select')),
        h('select', {
          ...inputProps('contractId'),
          className: 'dsh-ledger-input dsh-ledger-select',
        },
        h('option', { key: 'none', value: '' }, t('contracts.none')),
        contracts.map(contract => {
          const totalLabel = contract.totalCents === null ? t('contracts.incomplete') : money(contract.totalCents, locale)
          const suffix = duplicateContractNames.has(contract.name)
            ? ` · #${String(contract.id).slice(-6)}` : ''
          return h('option', { key: contract.id, value: contract.id },
            `${contract.name} · ${totalLabel}${suffix}`)
        })),
        contracts.length === 0 && h('span', { className: 'dsh-ledger-fieldHint' }, t('contracts.selectHint'))),
      field('merchant', h('input', {
        ...inputProps('merchant'), className: `dsh-ledger-input${errors.merchant ? ' dsh-ledger-input--invalid' : ''}`,
        type: 'text', maxLength: FIELD_LIMITS.merchant, placeholder: t('form.merchantPlaceholder'),
      }), 'dsh-ledger-field--wide')),
    submitError !== '' && h('p', { className: 'dsh-ledger-formError', role: 'alert' }, submitError),
    h('div', { className: 'dsh-ledger-modalFoot' },
      h('button', {
        type: 'button', className: 'dsh-ledger-btn dsh-ledger-btn--ghost',
        onClick: close, disabled: submitting,
      }, t('form.cancel')),
      h('button', {
        type: 'submit', className: 'dsh-ledger-btn dsh-ledger-btn--primary',
        disabled: submitting, 'aria-busy': submitting || undefined,
      }, submitting ? t('form.saving') : t(editing ? 'form.saveEdit' : 'form.save')))))
}
