// ─────────────────────────────────────────────────────────────────────────────
// printReceipt.ts
// src/components/receipt/printReceipt.ts
// ─────────────────────────────────────────────────────────────────────────────

import { generateReceiptHTML, type ReceiptData } from './generateReceiptHTML'

export function printReceipt(data: ReceiptData): void {
  const html = generateReceiptHTML(data)

  const win = window.open('', '_blank', 'width=1122,height=794')
  if (!win) {
    alert('Popup blocked! Please allow popups for this site.')
    return
  }

  win.document.open()
  win.document.write(html)
  win.document.close()

  // Wait for content + images to load then print
  win.onload = () => {
    win.focus()
    win.print()
    // Optional: auto close after print dialog
    win.onafterprint = () => win.close()
  }
}