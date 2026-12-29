// Client entry: register the locale, sidebar entry, and ledger main page.
import { NS, PANEL_ID } from './config.js'
import { EN, ZH } from './messages.js'
import { PanelIcon } from './icons.js'
import { LedgerPage } from './components/ledger-page.js'

const plugin = {
  inject: ['slots', 'locale', 'layout', 'theme'],
  apply(ctx) {
    ctx.effect(() => ctx.locale.register(NS, { zh: ZH, en: EN }), 'renovation-ledger: locales')
    const t = ctx.locale.bind(NS)

    ctx.effect(() => {
      const disposeEntry = ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
        name: 'sidebar.panellist',
        id: PANEL_ID,
        order: 30,
        label: () => t('panel.title'),
      }, PanelIcon))
      const disposePage = ctx.slots.inject('main', () => ctx.slots.register({
        name: 'main',
        key: PANEL_ID,
        locale: NS,
        inject: () => ({ ledgerCtx: ctx, ledgerT: t }),
      }, LedgerPage))
      return () => {
        try {
          const layout = ctx.get('layout')
          if (layout !== undefined && layout.panelInfo.getSnapshot().activePanelId === PANEL_ID) {
            layout.selectPanel(null)
          }
        } catch (_error) {
          // Removing the main entry lets layout reconcile its own selection if it has already moved on.
        }
        disposePage()
        disposeEntry()
      }
    }, 'renovation-ledger: sidebar entry and page')
  },
}

export default plugin
