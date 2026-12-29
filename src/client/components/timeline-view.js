import { createElement as h, useEffect, useId, useMemo, useRef, useState } from 'react'
import { buildTimelineDays, formatTimelineDate, money, timelineDateParts, todayIso } from '../../shared/ledger-model.js'
import { IconPlus, IconTrash } from '../icons.js'

export function TimelineView({ bills, events, contractNames, locale, t, onEditBill, onEditEvent, onDeleteEvent, onAddEvent, onAddBill }) {
  const headingId = useId()
  const dayGroups = useMemo(() => buildTimelineDays(bills, events), [bills, events])
  const today = todayIso()
  const orderedDays = useMemo(() => {
    const ordered = dayGroups.map(day => ({ ...day, placeholder: false }))
    if (ordered.length > 0 && !ordered.some(day => day.date === today)) {
      ordered.push({ date: today, items: [], placeholder: true })
    }
    return ordered.sort((a, b) => a.date.localeCompare(b.date))
  }, [dayGroups, today])
  const [selectedDate, setSelectedDate] = useState(null)
  const scrollerRef = useRef(null)
  const [canScroll, setCanScroll] = useState(false)

  useEffect(() => {
    const scroller = scrollerRef.current
    if (scroller === null) return
    scroller.scrollLeft = scroller.scrollWidth
    setCanScroll(scroller.scrollWidth > scroller.clientWidth + 1)
  }, [orderedDays.length])

  if (dayGroups.length === 0) {
    return h('section', { className: 'dsh-ledger-panel dsh-ledger-timeline', 'aria-labelledby': headingId },
      h('div', { className: 'dsh-ledger-panelHead' },
        h('h2', { id: headingId, className: 'dsh-ledger-sectionTitle' }, t('timeline.title'))),
      h('div', { className: 'dsh-ledger-timelineEmpty' },
        h('p', { className: 'dsh-ledger-timelineEmptyTitle' }, t('timeline.emptyTitle')),
        h('p', { className: 'dsh-ledger-timelineEmptyDescription' }, t('timeline.emptyDescription'))))
  }

  const latestRecordedDay = [...orderedDays].reverse().find(day => !day.placeholder)
  const activeDay = orderedDays.find(day => day.date === selectedDate)
    ?? latestRecordedDay ?? orderedDays[orderedDays.length - 1] ?? null
  const activeBills = activeDay === null
    ? [] : activeDay.items.filter(item => item.type === 'bill').map(item => item.bill)
  const activeEvents = activeDay === null
    ? [] : activeDay.items.filter(item => item.type === 'event').map(item => item.event)
  const activePaidTotal = activeBills.reduce((sum, bill) => sum + bill.amountCents, 0)
  const activeIsToday = activeDay !== null && activeDay.date === today

  const scrollTimeline = (direction) => {
    const scroller = scrollerRef.current
    if (scroller === null) return
    scroller.scrollBy({ left: direction * Math.max(280, Math.round(scroller.clientWidth * 0.8)), behavior: 'smooth' })
  }
  const addEventOnDay = (date) => {
    setSelectedDate(date)
    onAddEvent(date)
  }

  return h('section', { className: 'dsh-ledger-panel dsh-ledger-timeline', 'aria-labelledby': headingId },
    h('div', { className: 'dsh-ledger-timelineHead' },
      h('div', { className: 'dsh-ledger-timelineHeading' },
        h('h2', { id: headingId, className: 'dsh-ledger-sectionTitle' }, t('timeline.title')),
        h('p', { className: 'dsh-ledger-timelineDesc' }, t('timeline.description'))),
      canScroll && h('div', { className: 'dsh-ledger-timelineControls' },
        h('span', { className: 'dsh-ledger-timelineHint' }, t('timeline.scrollHint')),
        h('button', {
          type: 'button', className: 'dsh-ledger-timelineScrollBtn',
          'aria-label': t('timeline.scrollBack'), title: t('timeline.scrollBack'),
          onClick: () => scrollTimeline(-1),
        }, '‹'),
        h('button', {
          type: 'button', className: 'dsh-ledger-timelineScrollBtn',
          'aria-label': t('timeline.scrollForward'), title: t('timeline.scrollForward'),
          onClick: () => scrollTimeline(1),
        }, '›'))),
    h('div', {
      ref: scrollerRef, className: 'dsh-ledger-timelineScroller', role: 'region',
      'aria-label': t('timeline.title'), tabIndex: 0,
    },
    h('ol', { className: 'dsh-ledger-timelinePoints' }, orderedDays.map(day => {
      const countBills = day.items.filter(item => item.type === 'bill').length
      const countEvents = day.items.filter(item => item.type === 'event').length
      const isToday = day.date === today
      const selected = activeDay !== null && activeDay.date === day.date
      const dateParts = timelineDateParts(day.date, locale)
      const pointMeta = day.placeholder
        ? t('timeline.todayEmpty')
        : [
            countBills > 0 && t('timeline.pointBills', { count: countBills }),
            countEvents > 0 && t('timeline.dayEvents', { count: countEvents }),
          ].filter(Boolean).join(' · ')
      return h('li', {
        key: day.date,
        className: `dsh-ledger-timelineStop${selected ? ' dsh-ledger-timelineStop--selected' : ''}`,
      },
      h('button', {
        type: 'button', className: 'dsh-ledger-timelinePoint', 'aria-pressed': selected,
        onClick: () => setSelectedDate(day.date),
      },
      h('time', { dateTime: day.date, className: 'dsh-ledger-timelinePointDate' },
        h('span', { className: 'dsh-ledger-timelineDayNumber' }, dateParts.day),
        h('span', { className: 'dsh-ledger-timelineMonth' }, dateParts.month),
        h('span', { className: 'dsh-ledger-timelineWeekday' }, dateParts.weekday)),
      h('span', { className: 'dsh-ledger-timelinePointRail', 'aria-hidden': 'true' },
        h('span', { className: 'dsh-ledger-timelinePointDot' })),
      h('span', { className: 'dsh-ledger-timelinePointMeta' }, pointMeta),
      isToday && h('span', { className: 'dsh-ledger-timelinePointToday' }, t('timeline.today'))))
    }))),
    activeDay !== null && h('div', {
      className: 'dsh-ledger-timelineDetail', 'aria-live': 'polite',
    },
    h('div', { className: 'dsh-ledger-timelineDetailHead' },
      h('div', { className: 'dsh-ledger-timelineDetailTitleWrap' },
        h('time', { dateTime: activeDay.date, className: 'dsh-ledger-timelineDetailDate' },
          formatTimelineDate(activeDay.date, locale)),
        activeIsToday && h('span', { className: 'dsh-ledger-timelineToday' }, t('timeline.today'))),
      !activeDay.placeholder && h('button', {
        type: 'button', className: 'dsh-ledger-linkBtn', onClick: () => addEventOnDay(activeDay.date),
        'aria-label': t('timeline.addEventOnDay'), title: t('timeline.addEventOnDay'),
      }, `＋ ${t('timeline.addEvent')}`)),
    (activeBills.length > 0 || activeEvents.length > 0) && h('div', {
      className: 'dsh-ledger-timelineDetailSummary',
    },
    activeBills.length > 0 && h('span', { className: 'dsh-ledger-timelineDayPaid' },
      t('timeline.dayPaid', { count: activeBills.length, amount: money(activePaidTotal, locale) })),
    activeEvents.length > 0 && h('span', { className: 'dsh-ledger-timelineDayEvents' },
      t('timeline.dayEvents', { count: activeEvents.length }))),
    activeDay.placeholder
      ? h('div', { className: 'dsh-ledger-timelineTodayEmpty' },
          h('p', { className: 'dsh-ledger-timelineTodayEmptyText' }, t('timeline.todayEmpty')),
          h('div', { className: 'dsh-ledger-timelineEmptyActions' },
            h('button', {
              type: 'button', className: 'dsh-ledger-btn dsh-ledger-btn--primary',
              onClick: () => onAddBill(),
            }, h(IconPlus, { size: 15 }), t('page.add')),
            h('button', {
              type: 'button', className: 'dsh-ledger-btn dsh-ledger-btn--ghost',
              onClick: () => addEventOnDay(activeDay.date),
            }, t('timeline.addEvent'))))
      : h('div', { className: 'dsh-ledger-timelineItems' }, activeDay.items.map(item => {
          if (item.type === 'bill') {
            const bill = item.bill
            const contractName = contractNames.get(bill.contractId)
            const meta = [contractName, bill.merchant].filter(Boolean).join(' · ') || t('timeline.noContract')
            return h('button', {
              key: `bill:${bill.id}`, type: 'button',
              className: 'dsh-ledger-timelineItem dsh-ledger-timelineItem--bill',
              'aria-label': t('timeline.editBillNamed', { project: bill.project }),
              onClick: () => onEditBill(bill),
            },
            h('span', { className: 'dsh-ledger-timelineTag dsh-ledger-timelineTag--payment' }, t('timeline.badgePayment')),
            h('span', { className: 'dsh-ledger-timelineItemMain' },
              h('span', { className: 'dsh-ledger-timelineItemTitle' }, bill.project),
              h('span', { className: 'dsh-ledger-timelineItemMeta' }, meta)),
            h('strong', { className: 'dsh-ledger-timelineItemAmount' }, money(bill.amountCents, locale)))
          }
          const event = item.event
          const contractName = contractNames.get(event.contractId)
          return h('div', { key: `event:${event.id}`, className: 'dsh-ledger-timelineItem dsh-ledger-timelineItem--event' },
            h('span', { className: 'dsh-ledger-timelineTag dsh-ledger-timelineTag--event' }, t('timeline.badgeEvent')),
            h('button', {
              type: 'button', className: 'dsh-ledger-timelineEventMain',
              'aria-label': t('timeline.editEventNamed', { title: event.title }),
              onClick: () => onEditEvent(event),
            },
            h('span', { className: 'dsh-ledger-timelineItemTitle' }, event.title),
            event.note && h('span', { className: 'dsh-ledger-timelineItemNote' }, event.note),
            contractName && h('span', { className: 'dsh-ledger-timelineItemMeta' }, contractName)),
            h('button', {
              type: 'button', className: 'dsh-ledger-iconBtn dsh-ledger-iconBtn--danger',
              'aria-label': t('timeline.deleteEventNamed', { title: event.title }),
              title: t('timeline.deleteEventNamed', { title: event.title }),
              onClick: () => onDeleteEvent(event),
            }, h(IconTrash, { size: 14 })))
        }))))
}
