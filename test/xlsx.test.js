import assert from 'node:assert/strict'
import test from 'node:test'
import { crc32 } from 'node:zlib'
import { buildLedgerWorkbook } from '../src/shared/excel-export.js'

/** Minimal reader for our stored-ZIP XLSX files: enough to verify the bytes in tests. */
function readStoredZip(bytes) {
  const buffer = Buffer.from(bytes)
  const eocd = buffer.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]))
  assert.notEqual(eocd, -1, 'zip end record exists')
  const count = buffer.readUInt16LE(eocd + 10)
  let position = buffer.readUInt32LE(eocd + 16)
  const files = new Map()
  for (let index = 0; index < count; index += 1) {
    assert.equal(buffer.readUInt32LE(position), 0x02014b50)
    assert.equal(buffer.readUInt16LE(position + 10), 0, 'files are stored for deterministic output')
    const size = buffer.readUInt32LE(position + 20)
    const nameLength = buffer.readUInt16LE(position + 28)
    const name = buffer.toString('utf8', position + 46, position + 46 + nameLength)
    const localOffset = buffer.readUInt32LE(position + 42)
    const localNameLength = buffer.readUInt16LE(localOffset + 26)
    const localExtraLength = buffer.readUInt16LE(localOffset + 28)
    const dataStart = localOffset + 30 + localNameLength + localExtraLength
    const data = buffer.subarray(dataStart, dataStart + size)
    assert.equal(crc32(data) >>> 0, buffer.readUInt32LE(localOffset + 14), `${name} CRC matches`)
    files.set(name, data.toString('utf8'))
    position += 46 + nameLength + buffer.readUInt16LE(position + 30) + buffer.readUInt16LE(position + 32)
  }
  return files
}

test('workbook contains four sheets with payment detail, contract roll-up, and totals', () => {
  const contracts = [
    { id: 'c1', name: 'Main contract', totalCents: 100000, createdAt: 1 },
    { id: 'c2', name: 'Extra project', totalCents: 100000, createdAt: 2 },
    { id: 'c3', name: 'No total yet', totalCents: null, createdAt: 3 },
  ]
  const bills = [
    { id: 'b1', date: '2026-12-20', project: 'Second payment', merchant: '', amountCents: 50000, contractId: 'c2', createdAt: 2 },
    { id: 'b2', date: '2026-12-19', project: 'First payment', merchant: 'Builder', amountCents: 25000, contractId: 'c1', createdAt: 1 },
    { id: 'b3', date: '2026-12-21', project: 'Loose payment', merchant: '', amountCents: 12500, contractId: null, createdAt: 3 },
  ]
  const events = [{ id: 'e1', date: '2026-12-21', title: 'Start work', note: 'First step', contractId: 'c1', createdAt: 1 }]
  const source = JSON.stringify({ contracts, bills, events })
  const workbook = buildLedgerWorkbook({ bills, contracts, events, now: new Date(2026, 11, 25, 8, 30) })
  assert.equal(JSON.stringify({ contracts, bills, events }), source, 'builder does not mutate inputs')
  assert.equal(workbook.filename, '装修账本-2026-12-25.xlsx')
  assert.equal(workbook.mime, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
  assert.equal(workbook.bytes[0], 0x50)
  assert.equal(workbook.bytes[1], 0x4b)

  const files = readStoredZip(workbook.bytes)
  assert.ok(files.has('[Content_Types].xml'))
  assert.ok(files.has('xl/workbook.xml'))
  assert.ok(files.has('xl/styles.xml'))
  for (let index = 1; index <= 4; index += 1) assert.ok(files.has(`xl/worksheets/sheet${index}.xml`))
  const workbookXml = files.get('xl/workbook.xml')
  for (const name of ['总览', '付款明细', '合同汇总', '时间线事件']) {
    assert.ok(workbookXml.includes(`name="${name}"`), `workbook names ${name}`)
  }
  const overview = files.get('xl/worksheets/sheet1.xml')
  assert.ok(overview.includes('所有合同总价'))
  assert.ok(files.get('xl/styles.xml').includes('¥#,##0.00'))
  const detail = files.get('xl/worksheets/sheet2.xml')
  assert.ok(detail.includes('First payment'))
  assert.ok(detail.includes('Second payment'))
  assert.ok(detail.includes('Second payment') && detail.indexOf('First payment') < detail.indexOf('Second payment'), 'detail rows are chronological')
  assert.ok(detail.includes('autoFilter ref="A1:F4"'))
  const contractsXml = files.get('xl/worksheets/sheet3.xml')
  assert.ok(contractsXml.includes('No total yet'))
  assert.ok(contractsXml.includes('未填总价'))
  assert.ok(contractsXml.includes('已超付') === false)
  const eventsXml = files.get('xl/worksheets/sheet4.xml')
  assert.ok(eventsXml.includes('Start work') && eventsXml.includes('First step'))
})
