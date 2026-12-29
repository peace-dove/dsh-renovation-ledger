import { createElement as h, useEffect, useRef } from 'react'

export function ModalShell({ titleId, descriptionId, onClose, className, children, returnFocus }) {
  const dialogRef = useRef(null)
  const previousFocus = useRef(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    previousFocus.current = returnFocus !== null && returnFocus !== undefined
      && typeof returnFocus.focus === 'function' ? returnFocus : document.activeElement
    const dialog = dialogRef.current
    if (dialog === null) return undefined
    const focusable = () => Array.from(dialog.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    )).filter(element => element.getClientRects().length > 0)
    if (!dialog.contains(document.activeElement)) {
      const target = dialog.querySelector('[data-autofocus]') ?? focusable()[0] ?? dialog
      target.focus({ preventScroll: true })
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        closeRef.current()
        return
      }
      if (event.key !== 'Tab') return
      const items = focusable()
      if (items.length === 0) {
        event.preventDefault()
        return
      }
      const index = items.indexOf(document.activeElement)
      if (index === -1) {
        event.preventDefault()
        ;(event.shiftKey ? items[items.length - 1] : items[0]).focus()
      } else if (event.shiftKey && index === 0) {
        event.preventDefault()
        items[items.length - 1].focus()
      } else if (!event.shiftKey && index === items.length - 1) {
        event.preventDefault()
        items[0].focus()
      }
    }
    document.addEventListener('keydown', onKeyDown, true)
    return () => {
      document.removeEventListener('keydown', onKeyDown, true)
      const target = previousFocus.current
      if (target !== null && target.isConnected !== false && typeof target.focus === 'function') {
        try {
          target.focus({ preventScroll: true })
        } catch (_error) {
          // The original opener can disappear with a removed row.
        }
      }
    }
  }, [])

  return h('div', {
    className: 'dsh-ledger-modalBackdrop',
    onMouseDown: (event) => {
      if (event.target === event.currentTarget) closeRef.current()
    },
  },
  h('div', {
    ref: dialogRef,
    className: `dsh-ledger-modal ${className || ''}`.trim(),
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': titleId,
    'aria-describedby': descriptionId,
    tabIndex: -1,
  }, children))
}
