import { computeContractSummaries } from './ledger-model.js'

const EXCEL_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
const EXCEL_STYLE = { normal: 0, title: 1, header: 2, amount: 3, text: 4, percent: 5, totalText: 6, totalAmount: 7, note: 8, center: 9 }

function excelEscape(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&apos;')
}

function excelColumnName(index) {
  let name = ''
  let n = index
  while (n > 0) {
    name = String.fromCharCode(65 + ((n - 1) % 26)) + name
    n = Math.floor((n - 1) / 26)
  }
  return name
}

function excelCellXml(reference, cell) {
  if (cell === null || cell === undefined) return ''
  const [value, style = 0, kind = 'text'] = cell
  if (value === null || value === undefined || value === '') {
    return `<c r="${reference}" s="${style}"/>`
  }
  if (kind === 'number') return `<c r="${reference}" s="${style}"><v>${value}</v></c>`
  return `<c r="${reference}" s="${style}" t="inlineStr"><is><t xml:space="preserve">${excelEscape(value)}</t></is></c>`
}

function excelSheetXml({ rows, widths = [], freezeRows = 0, filter = null, selected = false, heights = {} }) {
  let maxCols = widths.length
  for (const row of rows) if (Array.isArray(row) && row.length > maxCols) maxCols = row.length
  if (maxCols === 0) maxCols = 1
  const lastCell = `${excelColumnName(maxCols)}${Math.max(rows.length, 1)}`
  const rowsXml = rows.map((row, index) => {
    const rowNumber = index + 1
    const height = heights[rowNumber]
    const heightAttr = height ? ` ht="${height}" customHeight="1"` : ''
    const cellsXml = row.map((cell, columnIndex) =>
      excelCellXml(`${excelColumnName(columnIndex + 1)}${rowNumber}`, cell)).join('')
    return `<row r="${rowNumber}"${heightAttr}>${cellsXml}</row>`
  }).join('')
  const colsXml = widths.length === 0 ? '' : `<cols>${widths.map((width, index) =>
    `<col min="${index + 1}" max="${index + 1}" width="${width}" customWidth="1"/>`).join('')}</cols>`
  const paneXml = freezeRows > 0
    ? `<pane ySplit="${freezeRows}" topLeftCell="A${freezeRows + 1}" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A${freezeRows + 1}" sqref="A${freezeRows + 1}"/>`
    : ''
  const viewXml = `<sheetViews><sheetView workbookViewId="0"${selected ? ' tabSelected="1"' : ''} showGridLines="0">${paneXml}</sheetView></sheetViews>`
  const filterXml = filter ? `<autoFilter ref="${excelEscape(filter)}"/>` : ''
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><dimension ref="A1:${lastCell}"/>${viewXml}${colsXml}<sheetData>${rowsXml}</sheetData>${filterXml}</worksheet>`
}

const EXCEL_STYLES_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<numFmts count="2"><numFmt numFmtId="164" formatCode="¥#,##0.00"/><numFmt numFmtId="165" formatCode="0.0%"/></numFmts>
<fonts count="5">
<font><sz val="11"/><name val="Calibri"/><family val="2"/></font>
<font><b/><sz val="18"/><color rgb="FF1F4D3E"/><name val="Calibri"/><family val="2"/></font>
<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/><family val="2"/></font>
<font><b/><sz val="11"/><name val="Calibri"/><family val="2"/></font>
<font><sz val="10"/><color rgb="FF6D7D76"/><name val="Calibri"/><family val="2"/></font>
</fonts>
<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF2C6C56"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top style="thin"><color rgb="FFD6E2DA"/></top><bottom style="thin"><color rgb="FFD6E2DA"/></bottom><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="10">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="2" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
<xf numFmtId="0" fontId="3" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="164" fontId="3" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
<xf numFmtId="0" fontId="4" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
<dxfs count="0"/><tableStyles count="0" defaultTableStyle="TableStyleMedium2" defaultPivotStyle="PivotStyleLight16"/>
</styleSheet>`

let excelCrcTable = null
function excelCrc32(bytes) {
  if (excelCrcTable === null) {
    excelCrcTable = new Uint32Array(256)
    for (let i = 0; i < 256; i += 1) {
      let c = i
      for (let k = 0; k < 8; k += 1) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1)
      excelCrcTable[i] = c >>> 0
    }
  }
  let crc = 0xFFFFFFFF
  for (let i = 0; i < bytes.length; i += 1) {
    crc = excelCrcTable[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8)
  }
  return (crc ^ 0xFFFFFFFF) >>> 0
}

function excelDosDateTime(date) {
  return {
    time: ((date.getHours() & 31) << 11) | ((date.getMinutes() & 63) << 5) | ((date.getSeconds() >> 1) & 31),
    date: (((Math.max(date.getFullYear(), 1980) - 1980) & 127) << 9) | (((date.getMonth() + 1) & 15) << 5) | (date.getDate() & 31),
  }
}

/** A small stored-ZIP writer so the browser can emit .xlsx without adding a dependency. */
function excelZip(files, date) {
  const encoder = new TextEncoder()
  const dos = excelDosDateTime(date)
  const localParts = []
  const centralParts = []
  let offset = 0
  for (const file of files) {
    const nameBytes = encoder.encode(file.name)
    const data = typeof file.data === 'string' ? encoder.encode(file.data) : file.data
    const crc = excelCrc32(data)
    const local = new Uint8Array(30 + nameBytes.length)
    const localView = new DataView(local.buffer)
    localView.setUint32(0, 0x04034B50, true)
    localView.setUint16(4, 20, true)
    localView.setUint16(6, 0x0800, true)
    localView.setUint16(8, 0, true)
    localView.setUint16(10, dos.time, true)
    localView.setUint16(12, dos.date, true)
    localView.setUint32(14, crc, true)
    localView.setUint32(18, data.length, true)
    localView.setUint32(22, data.length, true)
    localView.setUint16(26, nameBytes.length, true)
    localView.setUint16(28, 0, true)
    local.set(nameBytes, 30)
    localParts.push(local, data)
    const central = new Uint8Array(46 + nameBytes.length)
    const centralView = new DataView(central.buffer)
    centralView.setUint32(0, 0x02014B50, true)
    centralView.setUint16(4, 20, true)
    centralView.setUint16(6, 20, true)
    centralView.setUint16(8, 0x0800, true)
    centralView.setUint16(10, 0, true)
    centralView.setUint16(12, dos.time, true)
    centralView.setUint16(14, dos.date, true)
    centralView.setUint32(16, crc, true)
    centralView.setUint32(20, data.length, true)
    centralView.setUint32(24, data.length, true)
    centralView.setUint16(28, nameBytes.length, true)
    centralView.setUint16(30, 0, true)
    centralView.setUint16(32, 0, true)
    centralView.setUint16(34, 0, true)
    centralView.setUint16(36, 0, true)
    centralView.setUint32(38, 0, true)
    centralView.setUint32(42, offset, true)
    central.set(nameBytes, 46)
    centralParts.push(central)
    offset += local.length + data.length
  }
  let centralSize = 0
  for (const part of centralParts) centralSize += part.length
  const eocd = new Uint8Array(22)
  const eocdView = new DataView(eocd.buffer)
  eocdView.setUint32(0, 0x06054B50, true)
  eocdView.setUint16(4, 0, true)
  eocdView.setUint16(6, 0, true)
  eocdView.setUint16(8, files.length, true)
  eocdView.setUint16(10, files.length, true)
  eocdView.setUint32(12, centralSize, true)
  eocdView.setUint32(16, offset, true)
  eocdView.setUint16(20, 0, true)
  const parts = [...localParts, ...centralParts, eocd]
  let total = 0
  for (const part of parts) total += part.length
  const out = new Uint8Array(total)
  let cursor = 0
  for (const part of parts) {
    out.set(part, cursor)
    cursor += part.length
  }
  return out
}

function excelDateText(date) {
  const pad = n => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/**
 * Build a four-sheet workbook: an overview, every payment row,
 * the contract roll-up, and the manual timeline events.
 */
export function buildLedgerWorkbook({ bills, contracts, events, now = new Date() }) {
  const S = EXCEL_STYLE
  const T = (value, style = S.text) => [value, style, 'text']
  const N = (value, style = S.text) => [String(value), style, 'number']
  const yuan = cents => (cents / 100).toFixed(2)
  const summaries = computeContractSummaries(contracts, bills)
  const complete = summaries.filter(item => item.contract.totalCents !== null)
  const incomplete = summaries.filter(item => item.contract.totalCents === null)
  const totalCents = complete.reduce((sum, item) => sum + item.contract.totalCents, 0)
  const paidCents = complete.reduce((sum, item) => sum + item.paid, 0)
  const remainingCents = totalCents - paidCents
  const ratio = totalCents > 0 ? paidCents / totalCents : 0
  const unlinked = bills.filter(bill => !bill.contractId)
  const unlinkedCents = unlinked.reduce((sum, bill) => sum + bill.amountCents, 0)
  const incompletePaid = incomplete.reduce((sum, item) => sum + item.paid, 0)
  const contractName = new Map(contracts.map(contract => [contract.id, contract.name]))
  const exportTime = excelDateText(now)
  const datePart = exportTime.slice(0, 10)

  const overviewRows = [
    [T('装修账本', S.title)],
    [T('导出时间', S.text), T(exportTime)],
    [],
    [T('账单笔数'), N(bills.length)],
    [T('合同 / 项目数'), N(contracts.length)],
    [T('所有合同总价'), N(yuan(totalCents), S.amount)],
    [T('已付合计'), N(yuan(paidCents), S.amount)],
    [T('还没付合计'), N(yuan(remainingCents), S.amount)],
    [T('已付比例'), N(ratio.toFixed(4), S.percent)],
    [T('未填总价的合同'), N(incomplete.length)],
    [T('未填总价合同的已付款'), N(yuan(incompletePaid), S.amount)],
    [T('未关联合同的已付款'), N(yuan(unlinkedCents), S.amount)],
    [T('未关联合同的付款笔数'), N(unlinked.length)],
    [T('时间线事件'), N(events.length)],
    [],
    [T('说明：所有已记录的账单都按已付款统计；还没付 = 所有合同总价 − 已付；合计只统计已填总价的合同。', S.note)],
  ]

  const detailBills = [...bills].sort((a, b) =>
    a.date.localeCompare(b.date) || a.createdAt - b.createdAt || String(a.id).localeCompare(String(b.id)))
  const detailRows = [[
    T('序号', S.header), T('日期', S.header), T('内容', S.header),
    T('金额（元）', S.header), T('合同 / 项目', S.header), T('商家', S.header),
  ]]
  for (let index = 0; index < detailBills.length; index += 1) {
    const bill = detailBills[index]
    detailRows.push([
      N(index + 1, S.center), T(bill.date), T(bill.project),
      N(yuan(bill.amountCents), S.amount),
      T(contractName.get(bill.contractId) ?? '未关联合同'), T(bill.merchant ?? ''),
    ])
  }
  const detailLastDataRow = detailRows.length
  detailRows.push([])
  detailRows.push([
    T('合计', S.totalText), null, T(`共 ${detailBills.length} 笔`, S.totalText),
    N(yuan(detailBills.reduce((sum, bill) => sum + bill.amountCents, 0)), S.totalAmount),
  ])

  const contractRows = [[
    T('合同 / 项目', S.header), T('总价（元）', S.header), T('已付（元）', S.header),
    T('还没付（元）', S.header), T('已付比例', S.header), T('付款笔数', S.header), T('状态', S.header),
  ]]
  for (const item of summaries) {
    const hasTotal = item.contract.totalCents !== null
    const status = !hasTotal ? '未填总价' : item.remaining < 0 ? '已超付' : item.remaining === 0 ? '已结清' : '还需付'
    contractRows.push([
      T(item.contract.name), hasTotal ? N(yuan(item.contract.totalCents), S.amount) : T('未填', S.center),
      N(yuan(item.paid), S.amount), hasTotal ? N(yuan(item.remaining), S.amount) : T('—', S.center),
      hasTotal && item.contract.totalCents > 0 ? N((item.paid / item.contract.totalCents).toFixed(4), S.percent) : T('—', S.center),
      N(item.count, S.center), T(status, S.center),
    ])
  }
  const contractLastDataRow = contractRows.length
  contractRows.push([])
  contractRows.push([
    T('合计', S.totalText), N(yuan(totalCents), S.totalAmount),
    N(yuan(paidCents), S.totalAmount), N(yuan(remainingCents), S.totalAmount),
    N(ratio.toFixed(4), S.percent), N(complete.reduce((sum, item) => sum + item.count, 0), S.totalText), null,
  ])
  if (incomplete.length > 0) {
    contractRows.push([T(`另有 ${incomplete.length} 个合同未填总价，已付 ${yuan(incompletePaid)} 元，未计入以上合计。`, S.note)])
  }

  const sortedEvents = [...events].sort((a, b) =>
    a.date.localeCompare(b.date) || a.createdAt - b.createdAt || String(a.id).localeCompare(String(b.id)))
  const eventRows = [[
    T('日期', S.header), T('标题', S.header), T('备注', S.header), T('关联合同', S.header),
  ]]
  for (const event of sortedEvents) {
    eventRows.push([T(event.date), T(event.title), T(event.note ?? ''),
      T(contractName.get(event.contractId) ?? '未关联合同')])
  }
  if (sortedEvents.length === 0) eventRows.push([T('还没有时间线事件。', S.note)])

  const sheetDefinitions = [
    { name: '总览', rows: overviewRows, widths: [24, 28], selected: true, heights: { 1: 30 } },
    { name: '付款明细', rows: detailRows, widths: [8, 14, 34, 16, 24, 20], freezeRows: 1, filter: `A1:F${detailLastDataRow}` },
    { name: '合同汇总', rows: contractRows, widths: [26, 16, 16, 16, 13, 12, 13], freezeRows: 1, filter: `A1:G${contractLastDataRow}` },
    { name: '时间线事件', rows: eventRows, widths: [14, 28, 48, 24], freezeRows: 1, filter: sortedEvents.length > 0 ? `A1:D${sortedEvents.length + 1}` : null },
  ]

  const files = []
  files.push({
    name: '[Content_Types].xml',
    data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${sheetDefinitions.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/></Types>`,
  })
  files.push({
    name: '_rels/.rels',
    data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/></Relationships>`,
  })
  files.push({
    name: 'docProps/core.xml',
    data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>装修账本</dc:title><dc:creator>装修账本</dc:creator><cp:lastModifiedBy>装修账本</cp:lastModifiedBy><dcterms:created xsi:type="dcterms:W3CDTF">${now.toISOString()}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${now.toISOString()}</dcterms:modified></cp:coreProperties>`,
  })
  files.push({
    name: 'docProps/app.xml',
    data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes"><Application>装修账本</Application></Properties>`,
  })
  files.push({
    name: 'xl/workbook.xml',
    data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView activeTab="0"/></bookViews><sheets>${sheetDefinitions.map((sheet, i) => `<sheet name="${excelEscape(sheet.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets><calcPr calcId="191029"/></workbook>`,
  })
  files.push({
    name: 'xl/_rels/workbook.xml.rels',
    data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheetDefinitions.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheetDefinitions.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
  })
  files.push({ name: 'xl/styles.xml', data: EXCEL_STYLES_XML })
  for (let index = 0; index < sheetDefinitions.length; index += 1) {
    files.push({ name: `xl/worksheets/sheet${index + 1}.xml`, data: excelSheetXml(sheetDefinitions[index]) })
  }
  return {
    filename: `装修账本-${datePart}.xlsx`,
    mime: EXCEL_MIME,
    bytes: excelZip(files, now),
  }
}
