export const LEDGER_CSS = `.dsh-ledger {
  --ledger-line: var(--dsw-alias-border-l2);
  --ledger-line-soft: var(--dsw-alias-border-l1);
  --ledger-surface: var(--dsw-alias-bg-layer-1);
  --ledger-hover: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
  --ledger-accent-soft: color-mix(in srgb, var(--dsw-alias-brand-primary) 8%, transparent);
  --ledger-success: color-mix(in srgb, var(--dsw-alias-state-success-primary) 58%, var(--dsw-alias-label-primary));
  --ledger-warn: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 54%, var(--dsw-alias-label-primary));
  --ledger-danger: color-mix(in srgb, var(--dsw-alias-state-error-primary) 62%, var(--dsw-alias-label-primary));
  --ledger-danger-soft: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent);
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-family: var(--dsw-font-family);
  font-size: 14px;
  line-height: 1.6;
}
.dsh-ledger *,
.dsh-ledger *::before,
.dsh-ledger *::after { box-sizing: border-box; }
.dsh-ledger :is(button, input, select, textarea):focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
.dsh-ledger-scroll {
  flex: 1;
  min-height: 0;
  overflow: auto;
  scrollbar-gutter: stable;
}
.dsh-ledger-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
  max-width: calc(960px + 2 * clamp(24px, 4vw, 48px));
  min-height: 100%;
  margin: 0 auto;
  padding: calc(28px + var(--dsh-frame-top-clearance, 0px)) clamp(24px, 4vw, 48px) 64px;
}
.dsh-ledger-head {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 4px;
}
.dsh-ledger-headMain {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.dsh-ledger-mark {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: 1px solid var(--ledger-line);
  border-radius: var(--dsw-radius-md);
  background: var(--ledger-accent-soft);
  color: var(--dsw-alias-label-primary);
}
.dsh-ledger-headText { min-width: 0; }
.dsh-ledger-title {
  margin: 0;
  font-size: 20px;
  line-height: 28px;
  font-weight: 500;
}
.dsh-ledger-subtitle {
  max-width: 680px;
  margin: 2px 0 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
}
.dsh-ledger-headActions {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.dsh-ledger-viewTabs {
  display: inline-flex;
  align-self: flex-start;
  gap: 2px;
  padding: 2px;
  border: 1px solid var(--ledger-line);
  border-radius: var(--dsw-radius-sm);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 3%, transparent);
}
.dsh-ledger-viewTab {
  height: 28px;
  padding: 0 14px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  cursor: pointer;
}
.dsh-ledger-viewTab[aria-pressed='true'] {
  background: var(--dsw-alias-brand-primary);
  color: var(--dsw-alias-bg-base);
}
.dsh-ledger-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  border: 1px solid transparent;
  border-radius: var(--dsw-radius-md);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease, opacity 0.15s ease;
}
.dsh-ledger-btn:disabled { opacity: 0.42; cursor: not-allowed; }
.dsh-ledger-btn--primary {
  border-color: var(--dsw-alias-brand-primary);
  background: var(--dsw-alias-brand-primary);
  color: var(--dsw-alias-bg-base);
}
.dsh-ledger-btn--ghost { border-color: var(--ledger-line); color: var(--dsw-alias-label-secondary); }
.dsh-ledger-btn--danger {
  border-color: var(--ledger-danger);
  background: var(--ledger-danger);
  color: var(--dsw-alias-bg-base);
}
.dsh-ledger-iconBtn {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}
.dsh-ledger-iconBtn:disabled { opacity: 0.45; cursor: not-allowed; }
@media (hover: hover) {
  .dsh-ledger-btn--primary:hover:not(:disabled),
  .dsh-ledger-btn--danger:hover:not(:disabled) { opacity: 0.84; }
  .dsh-ledger-btn--ghost:hover:not(:disabled),
  .dsh-ledger-iconBtn:hover:not(:disabled) { background: var(--ledger-hover); color: var(--dsw-alias-label-primary); }
  .dsh-ledger-iconBtn:hover:not(:disabled) { background: var(--ledger-danger-soft); color: var(--ledger-danger); }
  .dsh-ledger-iconBtn--edit:hover:not(:disabled) { background: var(--ledger-hover); color: var(--dsw-alias-label-primary); }
  .dsh-ledger-filter:hover:not([aria-pressed='true']) { color: var(--dsw-alias-label-primary); }
  .dsh-ledger-table tbody tr:hover { background: var(--ledger-hover); }
  .dsh-ledger-option:hover .dsh-ledger-optionBody { border-color: var(--ledger-line); background: var(--dsw-alias-bg-layer-1); }
  .dsh-ledger-linkBtn:hover { background: var(--ledger-hover); color: var(--dsw-alias-label-primary); }
  .dsh-ledger-viewTab:hover:not([aria-pressed='true']) { color: var(--dsw-alias-label-primary); }
  .dsh-ledger-timelineItem--bill:hover { background: var(--ledger-hover); }
  .dsh-ledger-timelineScrollBtn:hover { background: var(--ledger-hover); }
  .dsh-ledger-timelinePoint:hover:not([aria-pressed='true']) { background: var(--ledger-hover); }
}
.dsh-ledger-btn:active:not(:disabled) { transform: translateY(0.5px); }
.dsh-ledger-overview {
  position: relative;
  overflow: hidden;
  padding: clamp(20px, 3vw, 28px);
  border: 1px solid var(--ledger-line);
  border-radius: var(--dsw-radius-lg);
  background:
    radial-gradient(circle at 92% 8%, color-mix(in srgb, var(--dsw-alias-brand-primary) 9%, transparent), transparent 38%),
    linear-gradient(135deg, color-mix(in srgb, var(--dsw-alias-brand-primary) 4%, var(--ledger-surface)), var(--ledger-surface));
}
.dsh-ledger-overviewHead {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px 20px;
}
.dsh-ledger-totalLabel {
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
  font-weight: 500;
}
.dsh-ledger-total {
  margin: 6px 0 0;
  font-size: clamp(32px, 4vw, 44px);
  line-height: 1.15;
  font-weight: 600;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
.dsh-ledger-totalCount {
  padding-bottom: 6px;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
  white-space: nowrap;
}
.dsh-ledger-progress {
  display: flex;
  gap: 2px;
  width: 100%;
  height: 8px;
  margin: 22px 0 18px;
  overflow: hidden;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
}
.dsh-ledger-progressPart { display: block; flex: 0 1 auto; height: 100%; min-width: 0; }
.dsh-ledger-progressPart--paid { background: var(--ledger-success); }
.dsh-ledger-progressPart--pending { background: var(--ledger-warn); }
.dsh-ledger-splits {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.dsh-ledger-split {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  padding: 12px 14px;
  border: 1px solid var(--ledger-line-soft);
  border-radius: var(--dsw-radius-md);
  background: color-mix(in srgb, var(--dsw-alias-bg-base) 58%, transparent);
}
.dsh-ledger-dot {
  display: inline-block;
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: 50%;
}
.dsh-ledger-dot--paid { background: var(--ledger-success); }
.dsh-ledger-dot--pending { background: var(--ledger-warn); }
.dsh-ledger-splitLabel { color: var(--dsw-alias-label-secondary); font-size: 13px; }
.dsh-ledger-splitValue {
  margin-left: auto;
  font-size: 14px;
  line-height: 22px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.dsh-ledger-overviewNote {
  margin: 12px 0 0;
  padding: 8px 10px;
  border: 1px solid var(--ledger-line-soft);
  border-radius: var(--dsw-radius-sm);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.dsh-ledger-overviewNote--warn {
  border-color: color-mix(in srgb, var(--ledger-warn) 35%, transparent);
  background: color-mix(in srgb, var(--ledger-warn) 8%, transparent);
  color: var(--ledger-warn);
}
.dsh-ledger-breakdowns {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}
.dsh-ledger-panel {
  min-width: 0;
  padding: 20px;
  border: 1px solid var(--ledger-line);
  border-radius: var(--dsw-radius-lg);
  background: var(--ledger-surface);
}
.dsh-ledger-panelHead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 24px;
  margin-bottom: 16px;
}
.dsh-ledger-sectionTitle {
  margin: 0;
  font-size: 15px;
  line-height: 24px;
  font-weight: 600;
}
.dsh-ledger-panelEmpty {
  margin: 0;
  padding: 22px 0 8px;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  text-align: center;
}
.dsh-ledger-contractHead { flex-wrap: wrap; align-items: flex-start; gap: 12px 16px; }
.dsh-ledger-contractHeading { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.dsh-ledger-contractDesc {
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.dsh-ledger-contractGrid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 12px;
}
.dsh-ledger-contract {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  padding: 14px;
  border: 1px solid var(--ledger-line-soft);
  border-radius: var(--dsw-radius-md);
  background: color-mix(in srgb, var(--dsw-alias-bg-base) 55%, transparent);
}
.dsh-ledger-contractTop {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}
.dsh-ledger-contractTitleWrap { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.dsh-ledger-contractName {
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.dsh-ledger-contractCount { color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
.dsh-ledger-contractActions { display: flex; flex: none; align-items: center; gap: 2px; }
.dsh-ledger-linkBtn {
  height: 28px;
  padding: 0 8px;
  border: 0;
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  line-height: 18px;
  cursor: pointer;
}
.dsh-ledger-contractMetrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(84px, 1fr));
  gap: 8px;
}
.dsh-ledger-contractMetric { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.dsh-ledger-contractMetricLabel {
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 16px;
}
.dsh-ledger-contractMetricValue {
  font-size: 13px;
  line-height: 20px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
.dsh-ledger-contractMetricValue--muted { color: var(--dsw-alias-label-secondary); font-weight: 500; }
.dsh-ledger-contractMetricValue--danger { color: var(--ledger-danger); }
.dsh-ledger-contractMetricHint {
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 16px;
}
.dsh-ledger-contractBar {
  flex: 1;
  min-width: 0;
  height: 6px;
  overflow: hidden;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);
}
.dsh-ledger-contractProgress { display: flex; align-items: center; gap: 10px; }
.dsh-ledger-contractPercent {
  flex: none;
  color: var(--ledger-success);
  font-size: 12px;
  line-height: 18px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.dsh-ledger-contractPercent--danger { color: var(--ledger-danger); }
.dsh-ledger-contractBarFill {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: var(--ledger-success);
}
.dsh-ledger-contractPending {
  margin: 0;
  color: var(--ledger-warn);
  font-size: 12px;
  line-height: 18px;
  font-variant-numeric: tabular-nums;
}
.dsh-ledger-timeline {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.dsh-ledger-timelineHead {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px 16px;
}
.dsh-ledger-timelineHeading { min-width: 0; }
.dsh-ledger-timelineDesc {
  margin: 4px 0 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.dsh-ledger-timelineControls {
  display: flex;
  flex: none;
  align-items: center;
  gap: 4px;
}
.dsh-ledger-timelineHint {
  margin-right: 4px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.dsh-ledger-timelineScrollBtn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 1px solid var(--ledger-line);
  border-radius: 50%;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
}
.dsh-ledger-timelineScroller {
  margin: 0 -2px;
  padding: 2px 2px 12px;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scroll-snap-type: x proximity;
  scrollbar-gutter: stable;
}
.dsh-ledger-timelineScroller:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
  border-radius: var(--dsw-radius-sm);
}
.dsh-ledger-timelinePoints {
  display: flex;
  align-items: flex-start;
  gap: 0;
  width: max-content;
  min-width: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
}
.dsh-ledger-timelineStop {
  display: flex;
  flex: 0 0 auto;
  width: 154px;
  min-width: 0;
  scroll-snap-align: start;
}
.dsh-ledger-timelinePoint {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  gap: 0;
  width: 100%;
  padding: 8px 8px 10px;
  border: 1px solid transparent;
  border-radius: var(--dsw-radius-md);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  text-align: center;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease;
}
.dsh-ledger-timelinePoint[aria-pressed='true'] {
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 30%, transparent);
  background: var(--ledger-accent-soft);
}
.dsh-ledger-timelinePointDate {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: center;
  gap: 2px 5px;
  min-height: 30px;
}
.dsh-ledger-timelineDayNumber {
  font-size: 24px;
  line-height: 1;
  font-weight: 600;
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
}
.dsh-ledger-timelineMonth,
.dsh-ledger-timelineWeekday {
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 18px;
}
.dsh-ledger-timelinePointRail {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  align-self: stretch;
  height: 20px;
}
.dsh-ledger-timelinePointRail::before {
  content: '';
  position: absolute;
  top: 50%;
  left: -8px;
  right: -8px;
  height: 2px;
  transform: translateY(-50%);
  background: var(--ledger-line);
}
.dsh-ledger-timelineStop:first-child .dsh-ledger-timelinePointRail::before { left: 50%; }
.dsh-ledger-timelineStop:last-child .dsh-ledger-timelinePointRail::before { right: 50%; }
.dsh-ledger-timelinePointDot {
  position: relative;
  z-index: 1;
  display: block;
  width: 12px;
  height: 12px;
  border: 2px solid var(--ledger-line);
  border-radius: 50%;
  background: var(--dsw-alias-bg-base);
}
.dsh-ledger-timelinePoint[aria-pressed='true'] .dsh-ledger-timelinePointDot {
  border-color: var(--dsw-alias-brand-primary);
  background: var(--dsw-alias-brand-primary);
  box-shadow: 0 0 0 4px var(--ledger-accent-soft);
}
.dsh-ledger-timelinePointMeta {
  min-height: 18px;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 18px;
}
.dsh-ledger-timelinePointToday {
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--ledger-accent-soft);
  color: var(--dsw-alias-label-primary);
  font-size: 11px;
  line-height: 16px;
  font-weight: 500;
}
.dsh-ledger-timelineDetail {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px;
  border: 1px solid var(--ledger-line);
  border-radius: var(--dsw-radius-md);
  background: var(--ledger-surface);
}
.dsh-ledger-timelineDetailHead {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px 12px;
}
.dsh-ledger-timelineDetailTitleWrap {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.dsh-ledger-timelineDetailDate {
  font-size: 15px;
  line-height: 24px;
  font-weight: 600;
}
.dsh-ledger-timelineDetailSummary {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px 10px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
  font-variant-numeric: tabular-nums;
}
.dsh-ledger-timelineDayPaid { color: var(--ledger-success); font-weight: 500; }
.dsh-ledger-timelineToday {
  flex: none;
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--ledger-accent-soft);
  color: var(--dsw-alias-label-primary);
  font-size: 11px;
  line-height: 16px;
  font-weight: 500;
}
.dsh-ledger-timelineItems { display: flex; flex-direction: column; gap: 6px; }
.dsh-ledger-timelineItem {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  width: 100%;
  padding: 9px 10px;
  border: 1px solid var(--ledger-line-soft);
  border-radius: var(--dsw-radius-sm);
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  text-align: left;
}
.dsh-ledger-timelineItem--bill {
  cursor: pointer;
  transition: border-color 0.15s ease, background 0.15s ease;
}
.dsh-ledger-timelineTag {
  display: inline-flex;
  flex: none;
  align-items: center;
  margin-top: 1px;
  padding: 1px 6px;
  border-radius: 999px;
  font-size: 11px;
  line-height: 18px;
  font-weight: 500;
  white-space: nowrap;
}
.dsh-ledger-timelineTag--payment {
  background: color-mix(in srgb, var(--ledger-success) 12%, transparent);
  color: var(--ledger-success);
}
.dsh-ledger-timelineTag--event {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);
  color: var(--dsw-alias-label-secondary);
}
.dsh-ledger-timelineItemMain {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}
.dsh-ledger-timelineItemTitle {
  font-size: 13px;
  line-height: 20px;
  font-weight: 500;
  overflow-wrap: anywhere;
}
.dsh-ledger-timelineItemMeta,
.dsh-ledger-timelineItemNote {
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
  overflow-wrap: anywhere;
}
.dsh-ledger-timelineItemAmount {
  flex: none;
  margin-left: auto;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.dsh-ledger-timelineEventMain {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.dsh-ledger-timelineEventMain:hover .dsh-ledger-timelineItemTitle { text-decoration: underline; }
.dsh-ledger-timelineTodayEmpty {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 10px;
  padding: 16px;
  border: 1px dashed var(--ledger-line);
  border-radius: var(--dsw-radius-md);
  background: color-mix(in srgb, var(--dsw-alias-bg-base) 55%, transparent);
}
.dsh-ledger-timelineTodayEmptyText {
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
}
.dsh-ledger-timelineEmptyActions { display: flex; flex-wrap: wrap; gap: 8px; }
.dsh-ledger-timelineEmpty { padding: 20px 0 8px; text-align: center; }
.dsh-ledger-timelineEmptyTitle { margin: 0; font-size: 15px; line-height: 24px; font-weight: 600; }
.dsh-ledger-timelineEmptyDescription {
  margin: 4px 0 14px;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
}

.dsh-ledger-groups { display: flex; flex-direction: column; gap: 16px; }
.dsh-ledger-group { min-width: 0; }
.dsh-ledger-groupHead {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}
.dsh-ledger-groupName {
  min-width: 0;
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  line-height: 20px;
  font-weight: 500;
  overflow-wrap: anywhere;
}
.dsh-ledger-groupAmount {
  flex: none;
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  line-height: 20px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.dsh-ledger-groupBar {
  display: flex;
  gap: 2px;
  height: 6px;
  margin: 8px 0 6px;
  overflow: hidden;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);
}
.dsh-ledger-groupBarPart { display: block; flex: 0 1 auto; min-width: 0; height: 100%; }
.dsh-ledger-groupBarPart--paid { background: var(--ledger-success); }
.dsh-ledger-groupBarPart--pending { background: var(--ledger-warn); }
.dsh-ledger-groupMeta {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 14px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
  font-variant-numeric: tabular-nums;
}
.dsh-ledger-groupPaid { color: var(--ledger-success); }
.dsh-ledger-groupPending { color: var(--ledger-warn); }
.dsh-ledger-details {
  overflow: hidden;
  border: 1px solid var(--ledger-line);
  border-radius: var(--dsw-radius-lg);
  background: var(--ledger-surface);
}
.dsh-ledger-detailsHead {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 20px 20px 16px;
}
.dsh-ledger-detailsTitleWrap { display: flex; align-items: baseline; gap: 10px; }
.dsh-ledger-detailsCount { color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
.dsh-ledger-filters {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 2px;
  border: 1px solid var(--ledger-line);
  border-radius: var(--dsw-radius-sm);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 3%, transparent);
}
.dsh-ledger-filter {
  height: 24px;
  padding: 0 10px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
  cursor: pointer;
}
.dsh-ledger-filter[aria-pressed='true'] {
  background: var(--dsw-alias-brand-primary);
  color: var(--dsw-alias-bg-base);
}
.dsh-ledger-tableScroll { overflow-x: auto; border-top: 1px solid var(--ledger-line-soft); }
.dsh-ledger-table {
  width: 100%;
  min-width: 640px;
  border-collapse: collapse;
  font-size: 13px;
  line-height: 20px;
}
.dsh-ledger-table th {
  padding: 10px 16px;
  border-bottom: 1px solid var(--ledger-line-soft);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  font-weight: 500;
  text-align: left;
  white-space: nowrap;
}
.dsh-ledger-table th:first-child,
.dsh-ledger-table td:first-child { padding-left: 20px; }
.dsh-ledger-table th:last-child,
.dsh-ledger-table td:last-child { padding-right: 20px; }
.dsh-ledger-table td {
  padding: 14px 16px;
  border-bottom: 1px solid var(--ledger-line-soft);
  vertical-align: middle;
}
.dsh-ledger-table tbody tr:last-child td { border-bottom: 0; }
.dsh-ledger-colDate {
  width: 108px;
  color: var(--dsw-alias-label-secondary);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.dsh-ledger-colAmount {
  width: 128px;
  text-align: right !important;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.dsh-ledger-colProject { min-width: 190px; }
.dsh-ledger-project { font-weight: 500; overflow-wrap: anywhere; }
.dsh-ledger-merchant {
  margin-top: 2px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
  overflow-wrap: anywhere;
}
.dsh-ledger-colAction { width: 96px; text-align: right !important; }
.dsh-ledger-rowActions { display: inline-flex; align-items: center; justify-content: flex-end; gap: 2px; }
.dsh-ledger-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 12px;
  line-height: 18px;
  font-weight: 500;
  white-space: nowrap;
}
.dsh-ledger-status--paid {
  background: color-mix(in srgb, var(--ledger-success) 13%, transparent);
  color: var(--ledger-success);
}
.dsh-ledger-status--pending {
  background: color-mix(in srgb, var(--ledger-warn) 15%, transparent);
  color: var(--ledger-warn);
}
.dsh-ledger-statusDot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}
.dsh-ledger-detailsEmpty { padding: 42px 20px; border-top: 1px solid var(--ledger-line-soft); text-align: center; }
.dsh-ledger-detailsEmptyTitle { margin: 0; font-size: 14px; font-weight: 500; }
.dsh-ledger-detailsEmptyHint { margin: 4px 0 0; color: var(--dsw-alias-label-secondary); font-size: 12px; }
.dsh-ledger-statePanel,
.dsh-ledger-emptyPanel {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  padding: 44px 24px;
  border: 1px solid var(--ledger-line);
  border-radius: var(--dsw-radius-lg);
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 72%, transparent);
  text-align: center;
}
.dsh-ledger-emptyPanel { border-style: dashed; min-height: 380px; }
.dsh-ledger-emptyIcon,
.dsh-ledger-stateIcon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  margin-bottom: 18px;
  border: 1px solid var(--ledger-line);
  border-radius: 20px;
  background: var(--ledger-accent-soft);
  color: var(--dsw-alias-label-primary);
}
.dsh-ledger-stateIcon { border-radius: 50%; color: var(--ledger-warn); background: color-mix(in srgb, var(--ledger-warn) 12%, transparent); }
.dsh-ledger-emptyTitle,
.dsh-ledger-stateTitle { margin: 0 0 6px; font-size: 18px; line-height: 26px; font-weight: 600; }
.dsh-ledger-emptyDescription,
.dsh-ledger-stateDescription {
  max-width: 440px;
  margin: 0 0 20px;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
}
.dsh-ledger-statePanel--loading { min-height: 260px; }
.dsh-ledger-stateText { margin: 12px 0 0; color: var(--dsw-alias-label-secondary); font-size: 13px; }
.dsh-ledger-spinner {
  display: inline-block;
  width: 24px;
  height: 24px;
  border: 2px solid var(--ledger-line);
  border-top-color: var(--dsw-alias-brand-primary);
  border-radius: 50%;
  animation: dsh-ledger-spin 0.8s linear infinite;
}
@keyframes dsh-ledger-spin { to { transform: rotate(360deg); } }
.dsh-ledger-modalBackdrop {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: max(24px, var(--dsh-frame-overlay-top, 24px)) 24px;
  background: var(--dsw-alias-bg-mask-1);
  backdrop-filter: var(--dsw-mask-blur, none);
}
.dsh-ledger-modal {
  position: relative;
  width: min(560px, 100%);
  max-height: 100%;
  overflow: auto;
  border: 1px solid var(--ledger-line);
  border-radius: var(--dsw-radius-panel);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  box-shadow: var(--dsw-elevation-prominent);
  outline: none;
}
.dsh-ledger-modal--form { width: min(580px, 100%); }
.dsh-ledger-modal--confirm { width: min(440px, 100%); }
.dsh-ledger-modalHead {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 22px 24px 12px;
}
.dsh-ledger-modalTitleWrap { min-width: 0; }
.dsh-ledger-modalTitle { margin: 0; font-size: 16px; line-height: 24px; font-weight: 500; }
.dsh-ledger-modalDesc {
  margin: 6px 0 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
}
.dsh-ledger-modalDesc p { margin: 0; }
.dsh-ledger-modalDesc--confirm { margin-top: 8px; }
.dsh-ledger-modalNote { margin-top: 4px !important; font-size: 12px; line-height: 18px; }
.dsh-ledger-modalClose { flex: none; margin: -4px -4px 0 0; }
.dsh-ledger-form { padding: 0 24px 24px; }
.dsh-ledger-formGrid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 16px;
}
.dsh-ledger-field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.dsh-ledger-field--wide { margin-top: 14px; }
.dsh-ledger-formGrid .dsh-ledger-field--wide { margin-top: 0; grid-column: 1 / -1; }
.dsh-ledger-fieldLabel { font-size: 13px; line-height: 20px; font-weight: 500; color: var(--dsw-alias-label-primary); }
.dsh-ledger-fieldHint { color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 18px; }
.dsh-ledger-select { appearance: auto; }
.dsh-ledger-input {
  width: 100%;
  height: 36px;
  padding: 0 10px;
  border: 1px solid var(--ledger-line);
  border-radius: var(--dsw-radius-sm);
  outline: 0;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 14px;
  line-height: 22px;
}
.dsh-ledger-input::placeholder { color: var(--dsw-alias-label-secondary); opacity: 0.75; }
.dsh-ledger-input:focus { border-color: var(--dsw-alias-brand-primary); box-shadow: 0 0 0 2px var(--ledger-accent-soft); }
.dsh-ledger .dsh-ledger-input:focus-visible { outline: none; }
.dsh-ledger-input:disabled { opacity: 0.55; cursor: not-allowed; }
.dsh-ledger-input--invalid { border-color: var(--ledger-danger); }
.dsh-ledger-input--invalid:focus { border-color: var(--ledger-danger); box-shadow: 0 0 0 2px var(--ledger-danger-soft); }
.dsh-ledger-fieldError { color: var(--ledger-danger); font-size: 12px; line-height: 18px; }
.dsh-ledger-statusChoices { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.dsh-ledger-option { position: relative; display: block; min-width: 0; cursor: pointer; }
.dsh-ledger-radio {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: 0;
  opacity: 0;
  pointer-events: none;
}
.dsh-ledger-optionBody {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 48px;
  padding: 8px 12px;
  border: 1px solid var(--ledger-line);
  border-radius: var(--dsw-radius-sm);
  background: var(--dsw-alias-bg-base);
  transition: border-color 0.15s ease, background 0.15s ease;
}
.dsh-ledger-option--selected .dsh-ledger-optionBody {
  border-color: var(--dsw-alias-brand-primary);
  background: var(--ledger-accent-soft);
}
.dsh-ledger-radio:focus-visible + .dsh-ledger-optionBody {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
.dsh-ledger-option--selected .dsh-ledger-optionBody--paid .dsh-ledger-dot { box-shadow: 0 0 0 2px color-mix(in srgb, var(--ledger-success) 25%, transparent); }
.dsh-ledger-option--selected .dsh-ledger-optionBody--pending .dsh-ledger-dot { box-shadow: 0 0 0 2px color-mix(in srgb, var(--ledger-warn) 25%, transparent); }
.dsh-ledger-optionText { display: flex; flex-direction: column; min-width: 0; }
.dsh-ledger-optionLabel { font-size: 13px; line-height: 18px; font-weight: 500; }
.dsh-ledger-optionHint { color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 16px; }
.dsh-ledger-formError {
  margin: 16px 0 0;
  padding: 8px 10px;
  border-radius: var(--dsw-radius-sm);
  background: var(--ledger-danger-soft);
  color: var(--ledger-danger);
  font-size: 12px;
  line-height: 18px;
}
.dsh-ledger-formError--confirm { margin: 4px 24px 16px; }
.dsh-ledger-modalFoot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  padding: 0 24px 24px;
}
.dsh-ledger-form .dsh-ledger-modalFoot { padding: 20px 0 0; }
.dsh-ledger-confirmTitle { display: flex; align-items: flex-start; gap: 12px; min-width: 0; }
.dsh-ledger-confirmIcon {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  margin-top: 2px;
  border-radius: 50%;
  background: var(--ledger-danger-soft);
  color: var(--ledger-danger);
}
.dsh-ledger-srOnly {
  position: absolute !important;
  width: 1px !important;
  height: 1px !important;
  padding: 0 !important;
  margin: -1px !important;
  overflow: hidden !important;
  clip: rect(0, 0, 0, 0) !important;
  white-space: nowrap !important;
  border: 0 !important;
}
@media (max-width: 820px) {
  .dsh-ledger-breakdowns { grid-template-columns: 1fr; }
}
@media (max-width: 760px) {
  .dsh-ledger-head { flex-wrap: wrap; }
  .dsh-ledger-tableScroll { overflow-x: visible; border-top: 0; }
  .dsh-ledger-table { display: block; width: 100%; min-width: 0; }
  .dsh-ledger-table thead {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
  .dsh-ledger-table tbody { display: flex; flex-direction: column; }
  .dsh-ledger-table tr {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-areas: "date date" "project project" "amount action";
    gap: 5px 12px;
    padding: 16px;
    border-top: 1px solid var(--ledger-line-soft);
  }
  .dsh-ledger-table td { padding: 0 !important; border: 0; }
  .dsh-ledger-table td:nth-child(1) { grid-area: date; width: auto; font-size: 12px; line-height: 18px; }
  .dsh-ledger-table td:nth-child(2) { grid-area: project; }
  .dsh-ledger-table td:nth-child(3) {
    grid-area: amount;
    align-self: center;
    width: auto;
    font-size: 16px;
    line-height: 24px;
    text-align: left !important;
  }
  .dsh-ledger-table td:nth-child(4) { grid-area: action; align-self: center; width: auto; }
  .dsh-ledger-table tr:first-child { border-top: 1px solid var(--ledger-line-soft); }
}
@media (max-width: 640px) {
  .dsh-ledger-content { padding-inline: 20px; padding-bottom: 40px; }
  .dsh-ledger-splits { grid-template-columns: 1fr; }
  .dsh-ledger-splitValue { font-size: 13px; }
  .dsh-ledger-formGrid { grid-template-columns: 1fr; }
  .dsh-ledger-formGrid .dsh-ledger-field--wide { grid-column: auto; }
  .dsh-ledger-modalBackdrop { padding-inline: 16px; }
  .dsh-ledger-modalHead { padding-inline: 20px; }
  .dsh-ledger-form { padding-inline: 20px; padding-bottom: 20px; }
  .dsh-ledger-modalFoot { padding-inline: 20px; }
  .dsh-ledger-form .dsh-ledger-modalFoot { padding-inline: 0; }
  .dsh-ledger-formError--confirm { margin-inline: 20px; }
  .dsh-ledger-detailsHead { padding-inline: 16px; }
  .dsh-ledger-table th:first-child,
  .dsh-ledger-table td:first-child { padding-left: 16px; }
  .dsh-ledger-table th:last-child,
  .dsh-ledger-table td:last-child { padding-right: 16px; }
}
@media (prefers-reduced-motion: reduce) {
  .dsh-ledger * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
  .dsh-ledger-spinner { animation: none; }
}
`
