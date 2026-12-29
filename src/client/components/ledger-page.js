import { createElement as h, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { MAX_BILLS, MAX_CONTRACTS, MAX_EVENTS } from '../../shared/limits.js'
import { computeContractSummaries, money, sortBills, sortContracts, sortEvents } from '../../shared/ledger-model.js'
import { buildLedgerWorkbook } from '../../shared/excel-export.js'
import { newBillId, newContractId, newEventId, ledgerRequest } from '../api.js'
import { saveWorkbookToDisk } from '../download.js'
import { IconArrowLeft, IconEdit, IconLedger, IconPlus, IconTrash } from '../icons.js'
import { LEDGER_CSS } from '../styles.js'
import { Overview } from './overview.js'
import { ContractPanel } from './contract-panel.js'
import { TimelineView } from './timeline-view.js'
import { EmptyPanel, LoadErrorPanel, LoadingPanel } from './state-panels.js'
import { BillFormModal } from './bill-form-modal.js'
import { ContractFormModal } from './contract-form-modal.js'
import { EventFormModal } from './event-form-modal.js'
import { DeleteBillModal, DeleteContractModal, DeleteEventModal } from './delete-modals.js'

export function LedgerPage({ ledgerCtx, ledgerT }) {
  const t = ledgerT
  const [, forceLocaleRender] = useState(0)
  const [colorScheme, setColorScheme] = useState(() => ledgerCtx.theme.getTheme().active.colorScheme)
  const [bills, setBills] = useState([])
  const [contracts, setContracts] = useState([])
  const [events, setEvents] = useState([])
  const [loadState, setLoadState] = useState('loading')
  const [reloadTick, setReloadTick] = useState(0)
  const [view, setView] = useState('ledger')
  const [billForm, setBillForm] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [contractForm, setContractForm] = useState(null)
  const [contractDeleteTarget, setContractDeleteTarget] = useState(null)
  const [eventForm, setEventForm] = useState(null)
  const [eventDeleteTarget, setEventDeleteTarget] = useState(null)
  const [announcement, setAnnouncement] = useState(null)
  const returnFocus = useRef(null)
  const detailsTitleId = useId()

  useEffect(() => ledgerCtx.locale.subscribe(() => forceLocaleRender(value => value + 1)), [ledgerCtx])
  useEffect(() => {
    const sync = () => setColorScheme(ledgerCtx.theme.getTheme().active.colorScheme)
    sync()
    return ledgerCtx.on('theme/change', sync)
  }, [ledgerCtx])

  const locale = ledgerCtx.locale.getLocale().active

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    setLoadState('loading')
    ledgerRequest('GET', undefined, controller.signal).then((nextLedger) => {
      if (!active) return
      setBills(sortBills(nextLedger.bills))
      setContracts(sortContracts(nextLedger.contracts))
      setEvents(sortEvents(nextLedger.events))
      setLoadState('ready')
    }).catch((error) => {
      if (!active || (error !== null && error !== undefined && error.name === 'AbortError')) return
      setLoadState('error')
    })
    return () => {
      active = false
      controller.abort()
    }
  }, [reloadTick])

  const contractSummaries = useMemo(() => computeContractSummaries(contracts, bills), [contracts, bills])
  const contractNames = useMemo(
    () => new Map(contracts.map(contract => [contract.id, contract.name])),
    [contracts],
  )
  const openForm = useCallback(() => {
    if (loadState === 'ready' && bills.length < MAX_BILLS) {
      returnFocus.current = typeof document !== 'undefined' ? document.activeElement : null
      setBillForm({ bill: null })
    }
  }, [bills.length, loadState])

  const openBillEdit = useCallback((bill) => {
    returnFocus.current = typeof document !== 'undefined' ? document.activeElement : null
    setBillForm({ bill })
  }, [])

  const submitNewBill = useCallback(async (value) => {
    if (bills.length >= MAX_BILLS) return { ok: false, code: 'too-many-bills' }
    const bill = { ...value, id: newBillId(), createdAt: Date.now() }
    const next = sortBills([bill, ...bills])
    try {
      const saved = await ledgerRequest('POST', { version: 3, bills: next, contracts, events })
      setBills(sortBills(saved.bills))
      setContracts(sortContracts(saved.contracts))
      setEvents(sortEvents(saved.events))
      setLoadState('ready')
      setAnnouncement({ key: 'announce.saved', params: { project: bill.project } })
      return { ok: true }
    } catch (error) {
      return { ok: false, code: error !== null && error !== undefined ? error.code : undefined }
    }
  }, [bills, contracts, events, t])

  const updateBill = useCallback(async (bill, value) => {
    const next = bills.map(candidate => candidate.id === bill.id
      ? { ...candidate, ...value } : candidate)
    try {
      const saved = await ledgerRequest('POST', { version: 3, bills: next, contracts, events })
      setBills(sortBills(saved.bills))
      setContracts(sortContracts(saved.contracts))
      setEvents(sortEvents(saved.events))
      setAnnouncement({ key: 'announce.saved', params: { project: value.project } })
      return { ok: true }
    } catch (error) {
      return { ok: false, code: error !== null && error !== undefined ? error.code : undefined }
    }
  }, [bills, contracts, events])

  const deleteBill = useCallback(async (bill) => {
    const next = bills.filter(candidate => candidate.id !== bill.id)
    try {
      const saved = await ledgerRequest('POST', { version: 3, bills: next, contracts, events })
      setBills(sortBills(saved.bills))
      setContracts(sortContracts(saved.contracts))
      setEvents(sortEvents(saved.events))
      setAnnouncement({ key: 'announce.deleted', params: { project: bill.project } })
      return { ok: true }
    } catch (error) {
      return { ok: false, code: error !== null && error !== undefined ? error.code : undefined }
    }
  }, [bills, contracts, events, t])

  const openContractCreate = useCallback(() => {
    if (loadState === 'ready' && contracts.length < MAX_CONTRACTS) {
      returnFocus.current = typeof document !== 'undefined' ? document.activeElement : null
      setContractForm({ contract: null })
    }
  }, [contracts.length, loadState])

  const openContractEdit = useCallback((contract) => {
    returnFocus.current = typeof document !== 'undefined' ? document.activeElement : null
    setContractForm({ contract })
  }, [])

  const saveContract = useCallback(async (value) => {
    const editing = contractForm === null ? null : contractForm.contract
    if (editing === null && contracts.length >= MAX_CONTRACTS) return { ok: false, code: 'too-many-contracts' }
    const nextContracts = editing === null
      ? [...contracts, { id: newContractId(), name: value.name, totalCents: value.totalCents, createdAt: Date.now() }]
      : contracts.map(contract => contract.id === editing.id
        ? { ...contract, name: value.name, totalCents: value.totalCents }
        : contract)
    try {
      const saved = await ledgerRequest('POST', { version: 3, bills, contracts: nextContracts, events })
      setBills(sortBills(saved.bills))
      setContracts(sortContracts(saved.contracts))
      setEvents(sortEvents(saved.events))
      setAnnouncement({ key: 'announce.contractSaved', params: { name: value.name } })
      return { ok: true }
    } catch (error) {
      return { ok: false, code: error !== null && error !== undefined ? error.code : undefined }
    }
  }, [bills, contracts, events, contractForm])

  const deleteContract = useCallback(async (contract) => {
    const nextContracts = contracts.filter(candidate => candidate.id !== contract.id)
    const nextBills = bills.map(bill => bill.contractId === contract.id
      ? { ...bill, contractId: null } : bill)
    const nextEvents = events.map(event => event.contractId === contract.id
      ? { ...event, contractId: null } : event)
    try {
      const saved = await ledgerRequest('POST', {
        version: 3, bills: nextBills, contracts: nextContracts, events: nextEvents,
      })
      setBills(sortBills(saved.bills))
      setContracts(sortContracts(saved.contracts))
      setEvents(sortEvents(saved.events))
      setAnnouncement({ key: 'announce.contractDeleted', params: { name: contract.name } })
      return { ok: true }
    } catch (error) {
      return { ok: false, code: error !== null && error !== undefined ? error.code : undefined }
    }
  }, [bills, contracts, events])

  const openEventCreate = useCallback((date) => {
    if (loadState === 'ready' && events.length < MAX_EVENTS) {
      returnFocus.current = typeof document !== 'undefined' ? document.activeElement : null
      setEventForm({ event: null, date: typeof date === 'string' ? date : '' })
    }
  }, [events.length, loadState])

  const openEventEdit = useCallback((event) => {
    returnFocus.current = typeof document !== 'undefined' ? document.activeElement : null
    setEventForm({ event })
  }, [])

  const submitEvent = useCallback(async (value) => {
    if (eventForm === null) return { ok: false, code: 'invalid-ledger' }
    const editing = eventForm.event
    if (editing === null && events.length >= MAX_EVENTS) return { ok: false, code: 'too-many-events' }
    const nextEvents = editing === null
      ? sortEvents([{ ...value, id: newEventId(), createdAt: Date.now() }, ...events])
      : events.map(event => event.id === editing.id ? { ...event, ...value } : event)
    try {
      const saved = await ledgerRequest('POST', { version: 3, bills, contracts, events: nextEvents })
      setBills(sortBills(saved.bills))
      setContracts(sortContracts(saved.contracts))
      setEvents(sortEvents(saved.events))
      setAnnouncement({ key: 'announce.eventSaved', params: { title: value.title } })
      return { ok: true }
    } catch (error) {
      return { ok: false, code: error !== null && error !== undefined ? error.code : undefined }
    }
  }, [bills, contracts, events, eventForm])

  const deleteEvent = useCallback(async (event) => {
    const nextEvents = events.filter(candidate => candidate.id !== event.id)
    try {
      const saved = await ledgerRequest('POST', { version: 3, bills, contracts, events: nextEvents })
      setBills(sortBills(saved.bills))
      setContracts(sortContracts(saved.contracts))
      setEvents(sortEvents(saved.events))
      setAnnouncement({ key: 'announce.eventDeleted', params: { title: event.title } })
      return { ok: true }
    } catch (error) {
      return { ok: false, code: error !== null && error !== undefined ? error.code : undefined }
    }
  }, [bills, contracts, events])

  const exportLedger = useCallback(() => {
    try {
      const workbook = buildLedgerWorkbook({ bills, contracts, events })
      saveWorkbookToDisk(workbook.filename, workbook.bytes, workbook.mime)
      setAnnouncement({ key: 'export.done', params: { filename: workbook.filename } })
    } catch (error) {
      console.error('[renovation-ledger] export failed:', error)
      setAnnouncement({ key: 'export.error' })
    }
  }, [bills, contracts, events])

  const goBack = useCallback(() => ledgerCtx.layout.selectPanel(null), [ledgerCtx])

  const hasModal = billForm !== null || deleteTarget !== null || contractForm !== null
    || contractDeleteTarget !== null || eventForm !== null || eventDeleteTarget !== null
  let content
  if (loadState === 'loading') {
    content = h(LoadingPanel, { t })
  } else if (loadState === 'error') {
    content = h(LoadErrorPanel, { t, onRetry: () => setReloadTick(value => value + 1) })
  } else if (view === 'timeline') {
    content = h(TimelineView, {
      bills, events, contractNames, locale, t,
      onEditBill: openBillEdit,
      onEditEvent: openEventEdit,
      onDeleteEvent: (event) => {
        returnFocus.current = typeof document !== 'undefined' ? document.activeElement : null
        setEventDeleteTarget(event)
      },
      onAddEvent: openEventCreate,
      onAddBill: openForm,
    })
  } else if (bills.length === 0) {
    content = [
      contracts.length > 0 && h(Overview, {
        key: 'overview', summaries: contractSummaries, bills, locale, t,
      }),
      h(ContractPanel, {
        key: 'contracts', contracts, bills, locale, t,
        onEdit: openContractEdit,
        onDelete: (contract) => {
          returnFocus.current = typeof document !== 'undefined' ? document.activeElement : null
          setContractDeleteTarget(contract)
        },
      }),
      contracts.length > 0 && h(EmptyPanel, { key: 'empty', t }),
    ]
  } else {
    content = [
      contracts.length > 0 && h(Overview, {
        key: 'overview', summaries: contractSummaries, bills, locale, t,
      }),
      h(ContractPanel, {
        key: 'contracts', contracts, bills, locale, t,
        onEdit: openContractEdit,
        onDelete: (contract) => {
          returnFocus.current = typeof document !== 'undefined' ? document.activeElement : null
          setContractDeleteTarget(contract)
        },
      }),
      h('section', {
        key: 'details', className: 'dsh-ledger-details',
        'aria-labelledby': detailsTitleId,
      },
      h('div', { className: 'dsh-ledger-detailsHead' },
        h('div', { className: 'dsh-ledger-detailsTitleWrap' },
          h('h2', { id: detailsTitleId, className: 'dsh-ledger-sectionTitle' }, t('details.title')),
          h('span', { className: 'dsh-ledger-detailsCount' }, t('details.count', { count: bills.length })))),
      h('div', { className: 'dsh-ledger-tableScroll' },
            h('table', { className: 'dsh-ledger-table' },
              h('caption', { className: 'dsh-ledger-srOnly' }, t('table.caption')),
              h('thead', null,
                h('tr', null,
                  h('th', { scope: 'col' }, t('table.date')),
                  h('th', { scope: 'col' }, t('table.project')),
                  h('th', { scope: 'col', className: 'dsh-ledger-colAmount' }, t('table.amount')),
                  h('th', { scope: 'col', className: 'dsh-ledger-colAction' }, t('table.action')))),
              h('tbody', null, bills.map(bill => h('tr', { key: bill.id },
                h('td', { className: 'dsh-ledger-colDate' }, h('time', { dateTime: bill.date }, bill.date)),
                h('td', { className: 'dsh-ledger-colProject' },
                  h('div', { className: 'dsh-ledger-project' }, bill.project),
                  (bill.contractId !== null || bill.merchant !== '') && h('div', { className: 'dsh-ledger-merchant' },
                    [contractNames.get(bill.contractId), bill.merchant].filter(Boolean).join(' · '))),
                h('td', { className: 'dsh-ledger-colAmount' }, money(bill.amountCents, locale)),
                h('td', { className: 'dsh-ledger-colAction' },
                  h('div', { className: 'dsh-ledger-rowActions' },
                    h('button', {
                      type: 'button', className: 'dsh-ledger-iconBtn dsh-ledger-iconBtn--edit',
                      'aria-label': t('row.editNamed', { project: bill.project }),
                      title: t('row.edit'),
                      onClick: () => openBillEdit(bill),
                    }, h(IconEdit, { size: 15 })),
                    h('button', {
                      type: 'button', className: 'dsh-ledger-iconBtn',
                      'aria-label': t('row.deleteNamed', { project: bill.project }),
                      title: t('row.delete'),
                      onClick: () => {
                        returnFocus.current = typeof document !== 'undefined' ? document.activeElement : null
                        setDeleteTarget(bill)
                      },
                    }, h(IconTrash, { size: 15 }))))))))))
    ]
  }

  const contractCreatePrimary = view === 'ledger' && contracts.length === 0
  const showAddBill = loadState === 'ready' && contracts.length > 0
  return h('div', { className: 'dsh-ledger', style: { colorScheme } },
    h('style', null, LEDGER_CSS),
    h('div', { className: 'dsh-ledger-scroll', ...(hasModal ? { inert: 'inert' } : {}) },
      h('div', { className: 'dsh-ledger-content' },
        h('header', { className: 'dsh-ledger-head' },
          h('div', { className: 'dsh-ledger-headMain' },
            h('span', { className: 'dsh-ledger-mark', 'aria-hidden': 'true' }, h(IconLedger, { size: 22 })),
            h('div', { className: 'dsh-ledger-headText' },
              h('h1', { className: 'dsh-ledger-title' }, t('panel.title')),
              h('p', { className: 'dsh-ledger-subtitle' }, t('page.subtitle')))),
          h('div', { className: 'dsh-ledger-headActions' },
            h('button', {
              type: 'button', className: 'dsh-ledger-btn dsh-ledger-btn--ghost', onClick: goBack,
            }, h(IconArrowLeft, { size: 15 }), t('page.back')),
            loadState === 'ready' && h('button', {
              type: 'button', className: 'dsh-ledger-btn dsh-ledger-btn--ghost', onClick: exportLedger,
            }, t('export.button')),
            loadState === 'ready' && h('button', {
              type: 'button',
              className: `dsh-ledger-btn ${contractCreatePrimary ? 'dsh-ledger-btn--primary' : 'dsh-ledger-btn--ghost'}`,
              onClick: openContractCreate, disabled: contracts.length >= MAX_CONTRACTS,
            }, h(IconPlus, { size: 15 }), t('contracts.add')),
            showAddBill && h('button', {
              type: 'button',
              className: `dsh-ledger-btn ${view === 'ledger' ? 'dsh-ledger-btn--primary' : 'dsh-ledger-btn--ghost'}`,
              onClick: openForm, disabled: bills.length >= MAX_BILLS,
            }, h(IconPlus, { size: 15 }), t('page.add')),
            view === 'timeline' && h('button', {
              type: 'button', className: 'dsh-ledger-btn dsh-ledger-btn--primary',
              onClick: () => openEventCreate(),
              disabled: loadState !== 'ready' || events.length >= MAX_EVENTS,
            }, h(IconPlus, { size: 15 }), t('timeline.addEvent')))),
        loadState === 'ready' && h('div', {
          className: 'dsh-ledger-viewTabs', role: 'group', 'aria-label': t('view.switch'),
        },
        ['ledger', 'timeline'].map(key => h('button', {
          key, type: 'button', className: 'dsh-ledger-viewTab', 'aria-pressed': view === key,
          onClick: () => setView(key),
        }, t(`view.${key}`)))),
        content,
        h('div', {
          className: 'dsh-ledger-srOnly', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true',
        }, announcement === null ? '' : t(announcement.key, announcement.params)))),
    billForm !== null ? h(BillFormModal, {
      key: billForm.bill === null ? 'new-bill' : billForm.bill.id,
      t, locale, existingBills: bills, contracts, bill: billForm.bill,
      onClose: () => setBillForm(null),
      onSubmit: billForm.bill === null
        ? submitNewBill
        : (value) => updateBill(billForm.bill, value),
      returnFocus: returnFocus.current,
    }) : null,
    contractForm !== null ? h(ContractFormModal, {
      key: contractForm.contract === null ? 'new-contract' : contractForm.contract.id,
      t, contract: contractForm.contract, onClose: () => setContractForm(null), onSubmit: saveContract,
      returnFocus: returnFocus.current,
    }) : null,
    contractDeleteTarget !== null ? h(DeleteContractModal, {
      key: contractDeleteTarget.id, contract: contractDeleteTarget, t,
      count: bills.filter(bill => bill.contractId === contractDeleteTarget.id).length,
      onClose: () => setContractDeleteTarget(null), onDelete: deleteContract,
      returnFocus: returnFocus.current,
    }) : null,
    deleteTarget !== null ? h(DeleteBillModal, {
      key: deleteTarget.id, bill: deleteTarget, t, locale,
      onClose: () => setDeleteTarget(null), onDelete: deleteBill,
      returnFocus: returnFocus.current,
    }) : null,
    eventForm !== null ? h(EventFormModal, {
      key: eventForm.event === null ? `new-event-${eventForm.date || ''}` : eventForm.event.id,
      t, locale, contracts, event: eventForm.event,
      initialDate: eventForm.date || '',
      onClose: () => setEventForm(null), onSubmit: submitEvent,
      returnFocus: returnFocus.current,
    }) : null,
    eventDeleteTarget !== null ? h(DeleteEventModal, {
      key: eventDeleteTarget.id, event: eventDeleteTarget, t,
      onClose: () => setEventDeleteTarget(null), onDelete: deleteEvent,
      returnFocus: returnFocus.current,
    }) : null)
}
