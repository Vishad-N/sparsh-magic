/** A report as CSV or Excel. Pure apart from compressing in memory. Visitors typed much of the text. */
import { deflateRawSync } from 'node:zlib';
import { IST_OFFSET, DAY, istDateTime, toMs } from './clock';
import type { Cell, Column, ReportResult, Table } from './types';

/** A CSV cell Excel will show as text. Anything that looks like a formula is defused. */
export const cell = (value: string) => `"${(/^[=+\-@\t\r]/.test(value) ? `\t${value}` : value).replace(/"/g, '""')}"`;

export const EMPTY = '–';

/** The words for one value, as the page, CSV and print view show it. */
export function formatCell(value: Cell | undefined, column: Column): string {
  if (value === null || value === undefined) return EMPTY;
  if (typeof value === 'string') {
    if (column.type !== 'datetime') return value;
    const ms = toMs(value);
    return ms === null ? EMPTY : istDateTime(ms);
  }
  if (column.type === 'percent') return `${(value * 100).toFixed(1)}%`;
  return column.decimals === undefined ? String(value) : value.toFixed(column.decimals);
}

/** An empty or partial file would look like "no leads", so nothing is exported until the figures can be read. */
export const exportBlocked = (state: 'ok' | 'nodb' | 'failed' | 'nosync') => state !== 'ok';

export const exportFileName = (report: ReportResult, ext: 'csv' | 'xlsx') =>
  `${report.sample ? 'SAMPLE-' : ''}sparsh-${report.id}-${report.from}-to-${report.to}.${ext}`;

const tables = (report: ReportResult): Table[] => [report, ...report.more];

/** UTF-8 with a BOM (so Excel reads Hindi), CRLF line ends. */
export function toCsv(report: ReportResult): string {
  const lines: string[] = report.banner.map(cell);
  tables(report).forEach((table, i) => {
    if (i) lines.push('', cell(table.title));
    lines.push(table.columns.map((c) => cell(c.label)).join(','));
    for (const row of table.totals ? [...table.rows, table.totals] : table.rows) {
      lines.push(
        table.columns
          .map((column) => {
            const value = row.values[column.key];
            const text = formatCell(value, column);
            // our own numbers must stay numbers, even negative ones
            return typeof value === 'number' ? `"${text}"` : cell(text);
          })
          .join(','),
      );
    }
  });
  // what Excel keeps on its About sheet and paper states above the figures
  lines.push('', `${cell('Data as of (IST)')},${cell(report.dataAsOf ? istDateTime(toMs(report.dataAsOf)!) : 'Unknown')}`);
  for (const [label, value] of report.filterSummary) lines.push(`${cell(label)},${cell(value)}`);
  return '﻿' + lines.join('\r\n');
}

// ---------------------------------------------------------------- xlsx

const CRC = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(data: Buffer) {
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i++) c = CRC[(c ^ data[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function zip(files: [string, string][]): Buffer {
  const parts: Buffer[] = [];
  const directory: Buffer[] = [];
  let offset = 0;
  for (const [name, content] of files) {
    const data = Buffer.from(content, 'utf8');
    const packed = deflateRawSync(data);
    const path = Buffer.from(name, 'utf8');
    // from "version needed" to "extra length": the same in both headers
    const common = Buffer.alloc(26);
    common.writeUInt16LE(20, 0);
    common.writeUInt16LE(0x0800, 2); // names are UTF-8
    common.writeUInt16LE(8, 4); // deflate
    common.writeUInt16LE(0x21, 8); // 1 January 1980, so the same report gives the same file
    common.writeUInt32LE(crc32(data), 10);
    common.writeUInt32LE(packed.length, 14);
    common.writeUInt32LE(data.length, 18);
    common.writeUInt16LE(path.length, 22);

    const local = Buffer.alloc(4);
    local.writeUInt32LE(0x04034b50);
    parts.push(local, common, path, packed);

    const central = Buffer.alloc(6);
    central.writeUInt32LE(0x02014b50);
    central.writeUInt16LE(20, 4);
    const tail = Buffer.alloc(14); // comment, disk, attributes, then where the local header is
    tail.writeUInt32LE(offset, 10);
    directory.push(central, common, tail, path);
    offset += 4 + common.length + path.length + packed.length;
  }
  const size = directory.reduce((n, b) => n + b.length, 0);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(size, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, ...directory, end]);
}

function xml(value: string) {
  return (
    value
      .slice(0, 32767) // Excel's limit for one cell
      // characters XML cannot carry, including half of a split emoji
      .replace(/[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, '')
      // Excel would read a typed "_x000D_" as that character
      .replace(/_(?=x[0-9a-fA-F]{4}_)/g, '_x005F_')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/\r/g, '&#13;')
  );
}

/** Positions in cellXfs below. */
const STYLE = { plain: 0, bold: 1, percent: 2, datetime: 3, one: 4, two: 5 };

type XCell = { value: string | number; style: number } | null;

const letters = (i: number): string => (i < 26 ? '' : letters(Math.floor(i / 26) - 1)) + String.fromCharCode(65 + (i % 26));

function sheet(rows: XCell[][], widths: number[], frozen: number) {
  const body = rows
    .map((row, r) => {
      const cells = row
        .map((c, i) => {
          if (!c || c.value === '') return '';
          const at = `r="${letters(i)}${r + 1}" s="${c.style}"`;
          return typeof c.value === 'number'
            ? `<c ${at}><v>${c.value}</v></c>`
            : `<c ${at} t="inlineStr"><is><t xml:space="preserve">${xml(c.value)}</t></is></c>`;
        })
        .join('');
      return `<row r="${r + 1}">${cells}</row>`;
    })
    .join('');
  const pane = frozen ? `<pane ySplit="${frozen}" topLeftCell="A${frozen + 1}" activePane="bottomLeft" state="frozen"/>` : '';
  const cols = widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('');
  return (
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
    `<sheetViews><sheetView workbookViewId="0">${pane}</sheetView></sheetViews><cols>${cols}</cols><sheetData>${body}</sheetData></worksheet>`
  );
}

function excelCell(value: Cell | undefined, column: Column): XCell {
  if (value === null || value === undefined) return { value: EMPTY, style: STYLE.plain };
  if (column.type === 'datetime') {
    const ms = toMs(value);
    // Excel has no timezones: the serial number is the time on an Indian clock
    return ms === null ? { value: EMPTY, style: STYLE.plain } : { value: (ms + IST_OFFSET) / DAY + 25569, style: STYLE.datetime };
  }
  if (typeof value === 'string') return { value, style: STYLE.plain };
  const style = column.type === 'percent' ? STYLE.percent : column.decimals === 1 ? STYLE.one : column.decimals === 2 ? STYLE.two : STYLE.plain;
  return { value, style };
}

const bold = (value: string): XCell => ({ value, style: STYLE.bold });
const text = (value: string): XCell => ({ value, style: STYLE.plain });

const NS = 'http://schemas.openxmlformats.org';
const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';

const STYLES =
  `${HEAD}<styleSheet xmlns="${NS}/spreadsheetml/2006/main">` +
  `<numFmts count="3"><numFmt numFmtId="164" formatCode="0.0%"/><numFmt numFmtId="165" formatCode="yyyy-mm-dd hh:mm"/><numFmt numFmtId="166" formatCode="0.0"/></numFmts>` +
  `<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>` +
  `<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>` +
  `<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>` +
  `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>` +
  `<cellXfs count="6">` +
  [
    [0, 0],
    [0, 1],
    [164, 0],
    [165, 0],
    [166, 0],
    [2, 0],
  ]
    .map(([format, font]) => `<xf numFmtId="${format}" fontId="${font}" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/>`)
    .join('') +
  `</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;

/** Sheet "Report" holds the figures, sheet "About" the filters, data time, definitions and notes. */
export function toXlsx(report: ReportResult): Buffer {
  const rows: XCell[][] = report.banner.map((line) => [bold(line)]);
  const frozen = rows.length + 1; // through the first header row
  const widths: number[] = [];
  tables(report).forEach((table, i) => {
    if (i) rows.push([], [bold(table.title)]);
    rows.push(table.columns.map((c) => bold(c.label)));
    table.columns.forEach((c, n) => {
      widths[n] = Math.max(widths[n] ?? 0, c.type === 'datetime' ? 18 : c.type === 'text' ? 24 : 14);
    });
    for (const row of table.rows) rows.push(table.columns.map((c) => excelCell(row.values[c.key], c)));
    if (table.totals) {
      const totals = table.totals;
      rows.push(
        table.columns.map((c) => {
          const made = excelCell(totals.values[c.key], c);
          // numbers keep their format; the label is bold
          return made && made.style === STYLE.plain ? { ...made, style: STYLE.bold } : made;
        }),
      );
    }
  });

  const about: XCell[][] = [
    [bold('Report'), text(report.title)],
    [bold('Data as of (IST)'), text(report.dataAsOf ? istDateTime(toMs(report.dataAsOf)!) : 'Unknown')],
    [],
    [bold('Filters')],
    ...report.filterSummary.map(([label, value]) => [text(label), text(value)]),
    [],
    [bold('Definitions')],
    ...report.definitions.map((d) => [text(d)]),
    [],
    [bold('Notes')],
    ...report.notes.map((n) => [text(n)]),
  ];

  const sheetType = 'application/vnd.openxmlformats-officedocument.spreadsheetml';
  return zip([
    [
      '[Content_Types].xml',
      `${HEAD}<Types xmlns="${NS}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>` +
        `<Override PartName="/xl/workbook.xml" ContentType="${sheetType}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${sheetType}.styles+xml"/>` +
        `<Override PartName="/xl/worksheets/sheet1.xml" ContentType="${sheetType}.worksheet+xml"/><Override PartName="/xl/worksheets/sheet2.xml" ContentType="${sheetType}.worksheet+xml"/></Types>`,
    ],
    ['_rels/.rels', `${HEAD}<Relationships xmlns="${NS}/package/2006/relationships"><Relationship Id="rId1" Type="${NS}/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    [
      'xl/workbook.xml',
      `${HEAD}<workbook xmlns="${NS}/spreadsheetml/2006/main" xmlns:r="${NS}/officeDocument/2006/relationships"><sheets><sheet name="Report" sheetId="1" r:id="rId1"/><sheet name="About" sheetId="2" r:id="rId2"/></sheets></workbook>`,
    ],
    [
      'xl/_rels/workbook.xml.rels',
      `${HEAD}<Relationships xmlns="${NS}/package/2006/relationships">` +
        `<Relationship Id="rId1" Type="${NS}/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>` +
        `<Relationship Id="rId2" Type="${NS}/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>` +
        `<Relationship Id="rId3" Type="${NS}/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    ],
    ['xl/styles.xml', STYLES],
    ['xl/worksheets/sheet1.xml', sheet(rows, widths, frozen)],
    ['xl/worksheets/sheet2.xml', sheet(about, [28, 60], 0)],
  ]);
}
