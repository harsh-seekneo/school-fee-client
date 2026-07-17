export function escapeCsv(value: string | number | null | undefined): string {
  const text = sanitizeCsvValue(value)
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function sanitizeCsvValue(value: string | number | null | undefined): string {
  return String(value ?? '')
    .replace(/\u00e2\u201a\u00b9/g, '')
    .replace(/\u20b9/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([`\uFEFF${content}`], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export function exportRowsToCsv(
  filename: string,
  headers: Array<string | number>,
  rows: Array<Array<string | number | null | undefined>>,
): void {
  const lines = [
    headers.map(escapeCsv).join(','),
    ...rows.map((row) => row.map(escapeCsv).join(',')),
  ]

  downloadTextFile(filename, lines.join('\r\n'), 'text/csv;charset=utf-8;')
}

export function exportTablesToCsv(container: HTMLElement, filename: string): void {
  const tables = Array.from(container.querySelectorAll('table'))
  if (!tables.length) {
    throw new Error('No table data available to export.')
  }

  const lines: string[] = []

  tables.forEach((table, tableIndex) => {
    if (tableIndex > 0) lines.push('')
    Array.from(table.querySelectorAll('tr')).forEach((row) => {
      const cells = Array.from(row.querySelectorAll('th,td')).map((cell) =>
        escapeCsv(cell.textContent ?? ''),
      )
      lines.push(cells.join(','))
    })
  })

  downloadTextFile(filename, lines.join('\r\n'), 'text/csv;charset=utf-8;')
}

export function exportElementToPdf(container: HTMLElement, title: string): void {
  const printWindow = window.open('', '_blank', 'width=1100,height=800')
  if (!printWindow) {
    throw new Error('Unable to open print window. Please allow popups for this site.')
  }

  printWindow.document.write(`<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #111827; padding: 24px; }
    h1 { font-size: 20px; margin: 0 0 16px; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 12px; }
    th, td { border: 1px solid #d1d5db; padding: 8px; text-align: left; }
    th { background: #f3f4f6; font-weight: 700; }
    button, input, select, svg { display: none !important; }
    .shadow-sm, .shadow-md { box-shadow: none !important; }
    @page { size: A4 landscape; margin: 12mm; }
  </style>
</head>
<body>
  <h1>${title}</h1>
  ${container.innerHTML}
</body>
</html>`)
  printWindow.document.close()
  printWindow.focus()
  printWindow.print()
}
