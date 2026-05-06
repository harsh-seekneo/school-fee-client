// ─────────────────────────────────────────────────────────────────────────────
// printReceipt.ts
// src/components/receipt/printReceipt.ts
// ─────────────────────────────────────────────────────────────────────────────

import { generateReceiptHTML, type ReceiptData } from './generateReceiptHTML'

// printReceipt.ts

export function printReceipt(data: ReceiptData): void {
  const html = generateReceiptHTML(data)

  const win = window.open('', '_blank', 'width=1123,height=794')
  if (!win) {
    alert('Popup blocked! Please allow popups for this site.')
    return
  }

  win.document.open()
  win.document.write(html)
  win.document.close()

  // ✅ Wait for all images to load, then print
  win.onload = () => {
    const images = Array.from(win.document.images)

    if (images.length === 0) {
      // No images — seedha print karo
      win.focus()
      win.print()
      win.onafterprint = () => win.close()
      return
    }

    let loaded = 0
    const tryPrint = () => {
      loaded++
      if (loaded === images.length) {
        win.focus()
        win.print()
        win.onafterprint = () => win.close()
      }
    }

    images.forEach((img) => {
      if (img.complete) {
        tryPrint()
      } else {
        img.onload = tryPrint
        img.onerror = tryPrint  // Error pe bhi print karo (logo skip)
      }
    })
  }
}