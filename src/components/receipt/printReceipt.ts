// ─────────────────────────────────────────────────────────────────────────────
// printReceipt.ts
// src/components/receipt/printReceipt.ts
// ─────────────────────────────────────────────────────────────────────────────

import { generateReceiptHTML, type ReceiptData } from './generateReceiptHTML'

export function printReceipt(data: ReceiptData): void {
  const html = generateReceiptHTML(data)

  // A4 landscape pixels at 96dpi: 1123 x 794
  const win = window.open('', '_blank', 'width=1123,height=794')
  if (!win) {
    alert('Popup blocked! Please allow popups for this site.')
    return
  }

  win.document.open()
  win.document.write(html)
  win.document.close()

  // onload unreliable with document.write — setTimeout safer hai
  setTimeout(() => {
    win.focus()
    win.print()
    win.onafterprint = () => win.close()
  }, 500)
}