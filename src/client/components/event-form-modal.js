import { createElement as h, useId, useRef, useState } from 'react'
import { FIELD_LIMITS, MAX_EVENTS } from '../../shared/limits.js'
import { todayIso, validateEventDraft } from '../../shared/ledger-model.js'
import { IconClose } from '../icons.js'
import { ModalShell } from './modal-shell.js'

const EVENT_TITLE_SUGGESTIONS = {
  zh: ['开工', '水电交底', '水电验收', '泥木验收', '竣工验收', '送货', '安装'],
  en: ['Start of work', 'Plumbing handover', 'Plumbing inspection', 'Masonry inspection', 'Final inspection', 'Delivery', 'Installation'],
}

export function EventFormModal({ t, locale, event = null, initialDate = '', contracts, onClose, onSubmit, returnFocus }) {
  const uid = useId()
  const titleId = `${uid}-title`
  const descriptionId = `${uid}-description`
  const titleListId = `${uid}-event-title-list`
  const editing = event !== null && event !== undefined
  const [draft, setDraft] = useState(() => editing
    ? {
        date: event.date,
        title: event.title,
        note: event.note ?? '',
        contractId: event.contractId ?? '',
      }
    : { date: initialDate || todayIso(), title: '', note: '', contractId: '' })
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const dateRef = useRef(null)
  const eventTitleRef = useRef(null)
  const noteRef = useRef(null)
  const refs = { date: dateRef, title: eventTitleRef, note: noteRef }
  const ids = {
    date: `${uid}-date`, title: `${uid}-title-input`,
    note: `${uid}-note`, contract: `${uid}-contract`,
  }
  const zh = typeof locale === 'string' && locale.toLowerCase().startsWith('zh')
  const titleSuggestions = zh ? EVENT_TITLE_SUGGESTIONS.zh : EVENT_TITLE_SUGGESTIONS.en

  const updateField = (field) => (changeEvent) => {
    const value = changeEvent.target.value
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

  const handleSubmit = async (submitEvent) => {
    submitEvent.preventDefault()
    if (submitting) return
    const result = validateEventDraft(draft)
    if (result.value === null) {
      setErrors(result.errors)
      setSubmitError(t('eventForm.error.focus'))
      const first = ['date', 'title', 'note'].find(field => result.errors[field])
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
      if (outcome !== null && outcome !== undefined && outcome.code === 'too-many-events') {
        setSubmitError(t('eventForm.error.tooMany', { max: MAX_EVENTS }))
      } else {
        setSubmitError(t('eventForm.error.save'))
      }
    } catch (_error) {
      setSubmitting(false)
      setSubmitError(t('eventForm.error.save'))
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
        t(editing ? 'eventForm.editTitle' : 'eventForm.title')),
      h('div', { id: descriptionId, className: 'dsh-ledger-modalDesc' },
        h('p', null, t('eventForm.description')),
        h('p', { className: 'dsh-ledger-modalNote' }, t('eventForm.localNote')))),
    h('button', {
      type: 'button', className: 'dsh-ledger-iconBtn dsh-ledger-modalClose',
      'aria-label': t('eventForm.close'), title: t('eventForm.close'),
      onClick: close, disabled: submitting,
    }, h(IconClose, { size: 16 }))),
  h('form', { className: 'dsh-ledger-form', onSubmit: handleSubmit, noValidate: true, 'aria-busy': submitting || undefined },
    h('div', { className: 'dsh-ledger-formGrid' },
      h('div', { className: 'dsh-ledger-field' },
        h('label', { className: 'dsh-ledger-fieldLabel', htmlFor: ids.date }, t('eventForm.date')),
        h('input', {
          id: ids.date, ref: dateRef, value: draft.date, onChange: updateField('date'),
          className: `dsh-ledger-input${errors.date ? ' dsh-ledger-input--invalid' : ''}`,
          type: 'date', disabled: submitting, required: true, autoComplete: 'off',
          'aria-invalid': errors.date ? 'true' : undefined,
        }),
        fieldError('date')),
      h('div', { className: 'dsh-ledger-field dsh-ledger-field--wide' },
        h('label', { className: 'dsh-ledger-fieldLabel', htmlFor: ids.title }, t('eventForm.name')),
        h('input', {
          id: ids.title, ref: eventTitleRef, value: draft.title, onChange: updateField('title'),
          className: `dsh-ledger-input${errors.title ? ' dsh-ledger-input--invalid' : ''}`,
          type: 'text', maxLength: FIELD_LIMITS.eventTitle, list: titleListId,
          placeholder: t('eventForm.namePlaceholder'), disabled: submitting, required: true,
          autoComplete: 'off', 'data-autofocus': 'true',
          'aria-invalid': errors.title ? 'true' : undefined,
          'aria-describedby': errors.title ? `${ids.title}-error` : undefined,
        }),
        h('datalist', { id: titleListId }, titleSuggestions.map(value => h('option', { key: value, value }))),
        fieldError('title')),
      h('div', { className: 'dsh-ledger-field dsh-ledger-field--wide' },
        h('label', { className: 'dsh-ledger-fieldLabel', htmlFor: ids.note }, t('eventForm.note')),
        h('input', {
          id: ids.note, ref: noteRef, value: draft.note, onChange: updateField('note'),
          className: `dsh-ledger-input${errors.note ? ' dsh-ledger-input--invalid' : ''}`,
          type: 'text', maxLength: FIELD_LIMITS.eventNote,
          placeholder: t('eventForm.notePlaceholder'), disabled: submitting, autoComplete: 'off',
          'aria-invalid': errors.note ? 'true' : undefined,
        }),
        fieldError('note')),
      h('div', { className: 'dsh-ledger-field dsh-ledger-field--wide' },
        h('label', { className: 'dsh-ledger-fieldLabel', htmlFor: ids.contract }, t('eventForm.contract')),
        h('select', {
          id: ids.contract, className: 'dsh-ledger-input dsh-ledger-select',
          value: draft.contractId, onChange: updateField('contractId'), disabled: submitting,
        },
        h('option', { key: 'none', value: '' }, t('eventForm.none')),
        contracts.map(contract => h('option', { key: contract.id, value: contract.id }, contract.name))))),
    submitError !== '' && h('p', { className: 'dsh-ledger-formError', role: 'alert' }, submitError),
    h('div', { className: 'dsh-ledger-modalFoot' },
      h('button', {
        type: 'button', className: 'dsh-ledger-btn dsh-ledger-btn--ghost',
        onClick: close, disabled: submitting,
      }, t('eventForm.cancel')),
      h('button', {
        type: 'submit', className: 'dsh-ledger-btn dsh-ledger-btn--primary',
        disabled: submitting, 'aria-busy': submitting || undefined,
      }, submitting ? t('eventForm.saving') : t('eventForm.save')))))
}
