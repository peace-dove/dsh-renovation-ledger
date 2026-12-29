import { createElement as h } from 'react'

export function IconLedger({ size = 16, active = false }) {
  return h('svg', {
    viewBox: '0 0 24 24', width: size, height: size, fill: 'none',
    'aria-hidden': 'true', focusable: 'false',
    style: { display: 'block', flex: 'none' },
  },
  h('path', {
    d: 'M3.25 10.25 12 3.25l8.75 7', stroke: 'currentColor',
    strokeWidth: active ? 2.2 : 1.8, strokeLinecap: 'round', strokeLinejoin: 'round',
  }),
  h('path', {
    d: 'M5.5 9.25v10.25c0 .69.56 1.25 1.25 1.25h10.5c.69 0 1.25-.56 1.25-1.25V9.25',
    stroke: 'currentColor', strokeWidth: active ? 2.2 : 1.8,
    strokeLinecap: 'round', strokeLinejoin: 'round',
  }),
  h('path', {
    d: 'M9 12.35h6', stroke: 'currentColor',
    strokeWidth: active ? 2.2 : 1.8, strokeLinecap: 'round',
  }),
  h('path', {
    d: 'M9 15.65h4', stroke: 'currentColor',
    strokeWidth: active ? 2.2 : 1.8, strokeLinecap: 'round',
  }))
}

export function IconArrowLeft({ size = 16 }) {
  return h('svg', {
    viewBox: '0 0 24 24', width: size, height: size, fill: 'none',
    'aria-hidden': 'true', focusable: 'false', style: { display: 'block', flex: 'none' },
  },
  h('path', {
    d: 'M19 12H5m6-6-6 6 6 6', stroke: 'currentColor', strokeWidth: 1.8,
    strokeLinecap: 'round', strokeLinejoin: 'round',
  }))
}

export function IconPlus({ size = 16 }) {
  return h('svg', {
    viewBox: '0 0 24 24', width: size, height: size, fill: 'none',
    'aria-hidden': 'true', focusable: 'false', style: { display: 'block', flex: 'none' },
  },
  h('path', {
    d: 'M12 5v14M5 12h14', stroke: 'currentColor', strokeWidth: 1.9,
    strokeLinecap: 'round', strokeLinejoin: 'round',
  }))
}

export function IconEdit({ size = 16 }) {
  return h('svg', {
    viewBox: '0 0 24 24', width: size, height: size, fill: 'none',
    'aria-hidden': 'true', focusable: 'false', style: { display: 'block', flex: 'none' },
  },
  h('path', {
    d: 'M4 20h4L19 9l-4-4L4 16v4Z', stroke: 'currentColor', strokeWidth: 1.8,
    strokeLinecap: 'round', strokeLinejoin: 'round',
  }),
  h('path', {
    d: 'm13.5 6.5 4 4', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round',
  }))
}

export function IconClose({ size = 16 }) {
  return h('svg', {
    viewBox: '0 0 24 24', width: size, height: size, fill: 'none',
    'aria-hidden': 'true', focusable: 'false', style: { display: 'block', flex: 'none' },
  },
  h('path', {
    d: 'm6 6 12 12M18 6 6 18', stroke: 'currentColor', strokeWidth: 1.9,
    strokeLinecap: 'round', strokeLinejoin: 'round',
  }))
}

export function IconTrash({ size = 16 }) {
  return h('svg', {
    viewBox: '0 0 24 24', width: size, height: size, fill: 'none',
    'aria-hidden': 'true', focusable: 'false', style: { display: 'block', flex: 'none' },
  },
  h('path', {
    d: 'M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4.5A.5.5 0 0 1 9.5 4h5a.5.5 0 0 1 .5.5V7',
    stroke: 'currentColor', strokeWidth: 1.8,
    strokeLinecap: 'round', strokeLinejoin: 'round',
  }))
}

export function IconWarning({ size = 24 }) {
  return h('svg', {
    viewBox: '0 0 24 24', width: size, height: size, fill: 'none',
    'aria-hidden': 'true', focusable: 'false', style: { display: 'block', flex: 'none' },
  },
  h('path', {
    d: 'M12 4 21 20H3L12 4Z', stroke: 'currentColor', strokeWidth: 1.7,
    strokeLinecap: 'round', strokeLinejoin: 'round',
  }),
  h('path', { d: 'M12 9v5', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' }),
  h('circle', { cx: 12, cy: 17, r: 1, fill: 'currentColor' }))
}

export function PanelIcon({ size, active }) {
  return h(IconLedger, { size: size ?? 16, active })
}
