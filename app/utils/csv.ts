type CsvValue = string | number | null | undefined

function escapeCell(value: CsvValue): string {
  const text = value === null || value === undefined ? '' : String(value)
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

/** Downloads a UTF-8 CSV that opens cleanly in Excel. */
export function downloadCsv(filename: string, headers: string[], rows: CsvValue[][]): void {
  if (typeof window === 'undefined') return

  const lines = [headers, ...rows].map((row) => row.map(escapeCell).join(','))
  const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], {
    type: 'text/csv;charset=utf-8;',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
