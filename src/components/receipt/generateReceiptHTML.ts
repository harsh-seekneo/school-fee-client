// ─────────────────────────────────────────────────────────────────────────────
// generateReceiptHTML.ts
// src/components/receipt/generateReceiptHTML.ts
// ─────────────────────────────────────────────────────────────────────────────

export interface ReceiptData {
  // School Info
  schoolName: string
  schoolLocation: string
  schoolPhone: string
  schoolEmail: string
  schoolWebsite: string
  schoolLogoUrl?: string
  sessionTitle: string        // e.g. "School Fee 25-26"

  // Student Details
  receiptNumber: string
  paymentMode: string
  classSection: string        // e.g. "10-A"
  studentName?: string
  fatherName: string
  paymentDate: string | Date

  // Fee Breakdown
  feeBreakdown: { label: string; amount: number }[]

  // Payment Summary
  totalFee: number
  amountPaid: number
  lastYearBalance?: number
  discountApplied?: number
  amountSettled?: number
  remainingBeforePayment?: number
  remainingBalance: number

  // Footer
  transactionRef: string      // UPI ref / cheque number etc
}


function toINR(value: number): string {
  const amount = Number(value || 0)
  const sign = amount < 0 ? '-' : ''
  return `${sign}₹${Math.abs(amount).toLocaleString('en-IN')}`
}


function formatDate(value: string | Date): string {
  return new Date(value).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}


// ── Single Receipt Copy HTML ──────────────────────────────────────────────────

function singleCopy(data: ReceiptData, isStaffCopy: boolean): string {
  const discountApplied = Math.max(0, data.discountApplied ?? 0)
  const amountSettled = data.amountSettled ?? data.amountPaid + discountApplied
  const remainingBeforePayment = data.remainingBeforePayment ?? data.totalFee
  const discountDisplay = discountApplied > 0 ? `-${toINR(discountApplied)}` : toINR(0)
  const lastYearBalance = Math.max(0, data.lastYearBalance ?? 0)
  const hasDiscount = discountApplied > 0
  const summaryRows = [
    `
      <div class="summary-row">
        <span class="summary-label">Total Fee</span>
        <span class="summary-value">${toINR(data.totalFee)}</span>
      </div>`,
    ...(lastYearBalance > 0
      ? [`
      <div class="summary-row">
        <span class="summary-label">Last Year Balance</span>
        <span class="summary-value">${toINR(lastYearBalance)}</span>
      </div>`]
      : []),
    `
      <div class="summary-row">
        <span class="summary-label">Balance Before Payment</span>
        <span class="summary-value">${toINR(remainingBeforePayment)}</span>
      </div>`,
    ...(hasDiscount
      ? [`
      <div class="summary-row">
        <span class="summary-label">Discount Applied</span>
        <span class="summary-value red">${discountDisplay}</span>
      </div>`]
      : []),
    `
      <div class="summary-row">
        <span class="summary-label">${hasDiscount ? 'Amount Received' : 'Amount Paid'}</span>
        <span class="summary-value green">${toINR(data.amountPaid)}</span>
      </div>`,
    ...(hasDiscount
      ? [`
      <div class="summary-row">
        <span class="summary-label">Total Fee Settled</span>
        <span class="summary-value blue">${toINR(amountSettled)}</span>
      </div>`]
      : []),
    `
      <div class="summary-row">
        <span class="summary-label">Remaining Balance After Payment</span>
        <span class="summary-value green">${toINR(data.remainingBalance)}</span>
      </div>`,
  ].join('')

  const breakdownRows = data.feeBreakdown
    .map(
      (item) => `
      <tr>
        <td class="fee-name">${item.label}</td>
        <td class="fee-amount">${toINR(item.amount)}</td>
      </tr>`
    )
    .join('')

  return `
  <div class="receipt-copy">

    ${isStaffCopy ? '<div class="watermark">Staff Copy</div>' : ''}

    <!-- School Header -->
    <div class="header">
      ${
        data.schoolLogoUrl
          ? `<img src="${"/akahsara-logo.png"}" class="logo" alt="School Logo" />`
          : `<img src="${"/akahsara-logo.png"}" class="logo" alt="School Logo" />`
      }
      <div class="school-info">
        <h1 class="school-name">${data.schoolName}</h1>
        <p class="school-location">${data.schoolLocation}</p>
        <p class="school-contact">
          Phone No: ${data.schoolPhone} | Email: ${data.schoolEmail},
        </p>
        <p class="school-contact">Website: ${data.schoolWebsite}</p>
      </div>
    </div>

    <div class="divider"></div>

    <h2 class="session-title">${data.sessionTitle}</h2>

    <!-- Student Details -->
    <div class="section-box">
      <p class="section-heading">Student Details</p>
      <div class="details-grid">
        <div class="detail-cell">
          <span class="detail-label">Receipt no</span>
          <span class="detail-value">${data.receiptNumber}</span>
        </div>
        <div class="detail-cell">
          <span class="detail-label">Payment Mode</span>
          <span class="detail-value">${data.paymentMode}</span>
        </div>
        <div class="detail-cell">
          <span class="detail-label">Class &amp; Section</span>
          <span class="detail-value">${data.classSection}</span>
        </div>
        <div class="detail-cell">
          <span class="detail-label">Student Name</span>
          <span class="detail-value">${data.studentName}</span>
        </div>
        <div class="detail-cell">
          <span class="detail-label">Father Name</span>
          <span class="detail-value">${data.fatherName}</span>
        </div>
        <div class="detail-cell">
          <span class="detail-label">Date</span>
          <span class="detail-value">${formatDate(data.paymentDate)}</span>
        </div>
      </div>
    </div>

    <!-- Fee Breakdown -->
    <div class="fee-section">
      <p class="section-heading">Fee Breakdown</p>
      <table class="fee-table">
        <thead>
          <tr>
            <th class="fee-th-name">Fee Component</th>
            <th class="fee-th-amount">Amount (₹)</th>
          </tr>
        </thead>
        <tbody>
          ${breakdownRows}
        </tbody>
      </table>
    </div>

    <!-- Payment Summary -->
    <div class="summary-box">
      <p class="section-heading">Payment Summary</p>
      ${summaryRows}
    </div>

    <!-- Footer Info -->
    <div class="footer-row">
      <div>
        <p class="footer-label">Payment Mode</p>
        <p class="footer-value">${data.paymentMode}</p>
      </div>
      <div>
        <p class="footer-label">Transaction ID</p>
        <p class="footer-value">${data.transactionRef || '—'}</p>
      </div>
    </div>

    <div class="divider" style="margin-top: 20px;"></div>

    <!-- Signature Row -->
    <div class="sig-row">
      <p class="computer-generated">
        This is a computer-generated receipt and does not require a signature.
      </p>
      <div class="sig-block">
        <div class="sig-line"></div>
        <p class="sig-label">Authorized Signature</p>
      </div>
    </div>

    <!-- Thank You -->
    <div class="thankyou">
      <p>Thank you for your payment. Please retain this receipt for your records.</p>
      <p>For any queries, please contact the school office.</p>
    </div>

  </div>`
}


// ── Full HTML Document (both copies side by side) ─────────────────────────────

export function generateReceiptHTML(data: ReceiptData): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Receipt ${data.receiptNumber}</title>
  <style>
    /* ── Reset ── */
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    html, body {
  height: 100%;
  margin: 0;
  padding: 0;
}

body {
  font-family: 'Segoe UI', Arial, sans-serif;
  font-size: 11px;    /* ← 12 se 11 kiya, overflow kam hoga */
  color: #111;
  background: #fff;
}

.page {
  display: flex;
  flex-direction: row;
  width: 100%;
  height: 100vh;        /* ← Full viewport height, no overflow */
}

.receipt-copy {
  position: relative;
  width: 50%;
  padding: 16px 16px;   /* ← 24px se 16px kiya */
  border-right: 1px dashed #ccc;
  overflow: hidden;
  height: 100%;
}

    /* ── Watermark ── */
    .watermark {
      position: absolute;
      top: 45%;
      left: 50%;
      transform: translate(-50%, -50%) rotate(-30deg);
      font-size: 42px;
      font-weight: 800;
      color: rgba(0, 0, 0, 0.07);
      pointer-events: none;
      white-space: nowrap;
      z-index: 0;
      letter-spacing: 4px;
    }

    /* ── Header ── */
    .header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 10px;
    }

    .logo {
      width: 52px;
      height: 52px;
      object-fit: contain;
      flex-shrink: 0;
    }

    .school-info {
      text-align: center;
      flex: 1;
    }

    .school-name {
      font-size: 16px;
      font-weight: 700;
      color: #111;
      margin-bottom: 2px;
    }

    .school-location {
      font-size: 11px;
      color: #444;
      margin-bottom: 2px;
    }

    .school-contact {
      font-size: 10px;
      color: #555;
      line-height: 1.5;
    }

    /* ── Divider ── */
    .divider {
      border: none;
      border-top: 1.5px solid #111;
      margin: 8px 0;
    }

    /* ── Session Title ── */
    .session-title {
      text-align: center;
      font-size: 13px;
      font-weight: 700;
      margin: 10px 0 12px;
    }

    /* ── Section Box ── */
    .section-box {
      border: 1px solid #ddd;
      border-radius: 6px;
      padding: 10px 12px;
      margin-bottom: 14px;
    }

    .section-heading {
      font-size: 11px;
      font-weight: 700;
      color: #111;
      margin-bottom: 8px;
    }

    /* ── Details Grid ── */
    .details-grid {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 8px 4px;
    }

    .detail-cell {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .detail-label {
      font-size: 9px;
      color: #888;
    }

    .detail-value {
      font-size: 11px;
      font-weight: 600;
      color: #111;
    }

    /* ── Fee Section ── */
    .fee-section {
      margin-bottom: 14px;
    }

    .fee-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 6px;
    }

    .fee-th-name,
    .fee-th-amount {
      font-size: 10px;
      font-weight: 700;
      color: #111;
      padding: 6px 4px;
      border-bottom: 1px solid #ddd;
    }

    .fee-th-amount {
      text-align: right;
    }

    .fee-name {
      font-size: 11px;
      color: #333;
      padding: 7px 4px;
      border-bottom: 1px solid #f0f0f0;
    }

    .fee-amount {
      font-size: 11px;
      color: #333;
      text-align: right;
      padding: 7px 4px;
      border-bottom: 1px solid #f0f0f0;
    }

    /* ── Payment Summary ── */
    .summary-box {
      border: 1px solid #ddd;
      border-radius: 6px;
      padding: 10px 12px;
      margin-bottom: 14px;
    }

    .summary-row {
      display: flex;
      justify-content: space-between;
      padding: 5px 0;
      border-bottom: 1px solid #f0f0f0;
    }

    .summary-row:last-child {
      border-bottom: none;
    }

    .summary-label {
      font-size: 11px;
      color: #333;
    }

    .summary-value {
      font-size: 11px;
      font-weight: 600;
      color: #111;
    }

    .summary-value.green {
      color: #16a34a;
    }

    .summary-value.red {
      color: #dc2626;
    }

    .summary-value.blue {
      color: #2563eb;
    }

    /* ── Footer Row ── */
    .footer-row {
      display: flex;
      justify-content: space-between;
      margin-top: 10px;
    }

    .footer-label {
      font-size: 9px;
      color: #888;
      margin-bottom: 2px;
    }

    .footer-value {
      font-size: 11px;
      font-weight: 600;
      color: #111;
    }

    /* ── Signature ── */
    .sig-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      margin-top: 14px;
      gap: 12px;
    }

    .computer-generated {
      font-size: 9px;
      color: #888;
      font-style: italic;
      max-width: 55%;
      line-height: 1.4;
    }

    .sig-block {
      text-align: center;
      min-width: 110px;
    }

    .sig-line {
      border-top: 1px solid #333;
      margin-bottom: 4px;
    }

    .sig-label {
      font-size: 9px;
      color: #555;
    }

    /* ── Thank You ── */
    .thankyou {
      text-align: center;
      margin-top: 14px;
      font-size: 9px;
      color: #888;
      line-height: 1.6;
    }

    /* ── Print specific ── */
    @@media print {
  html, body {
    width: 297mm;
    height: 210mm;       /* A4 landscape exact dimensions */
    margin: 0;
    padding: 0;
    overflow: hidden;
  }
  .page {
    width: 297mm;
    height: 210mm;
    display: flex;
    flex-direction: row;
    overflow: hidden;
  }
  .receipt-copy {
    width: 50%;
    height: 210mm;
    padding: 12mm 10mm;
    page-break-inside: avoid;
    overflow: hidden;
  }
  @page {
    size: A4 landscape;
    margin: 0;           /* ← margin: 0 rakho, padding copy ke andar control karo */
  }
}
  </style>
</head>
<body>
  <div class="page">
    ${singleCopy(data, true)}
    ${singleCopy(data, false)}
  </div>
</body>
</html>`
}
