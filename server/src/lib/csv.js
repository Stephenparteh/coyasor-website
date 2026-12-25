// CSV that opens correctly in Excel (UTF-8 with a byte-order mark) and cannot run formulas.
export const BOM = '\uFEFF'

// A cell that starts with = + - @ (or a tab / carriage return) would be run as a formula by a spreadsheet,
// so it gets an apostrophe in front. Then quotes are doubled and the cell is wrapped when needed.
export function csvCell(value) {
  let text = value === null || value === undefined ? '' : String(value)
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export const toCsv = (rows) => BOM + rows.map((row) => row.map(csvCell).join(',')).join('\r\n') + '\r\n'
