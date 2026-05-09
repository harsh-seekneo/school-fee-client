// ─────────────────────────────────────────────────────────────────────────────
// ReportsPage.tsx
// ─────────────────────────────────────────────────────────────────────────────

import { useState } from 'react'
import PendingFeesReport from '../components/reports/PendingFeesReport'
import TotalCollectionReport from './TotalCollectionReport'
import ClassWiseReport from './ClassWiseReport'
import TrashReport from './TrashReport'
import DashboardLayout from '../components/layout/DashboardLayout'
import PaymentEntryModal from '../components/feecollection/PaymentEntryModal'
import PaymentSuccessModal from '../components/feecollection/PaymentSuccessModal'
import type { DefaulterItem } from '../features/report/report.types'
import type { PaymentTransactionRecord } from '../services/schoolApi.payment'
import { exportElementToPdf, exportTablesToCsv } from '../utils/exportUtils'
import { useLocation } from 'react-router-dom'

type ReportTab = 'pending' | 'collection' | 'classwise' | 'trash'

const TABS: { id: ReportTab; label: string }[] = [
  { id: 'pending', label: 'Pending Fees' },
  { id: 'collection', label: 'Total Collection' },
  { id: 'classwise', label: 'Class-wise' },
  { id: 'trash', label: 'Deleted Items' }
]


function todayISO(): string {
  return new Date().toISOString().split('T')[0] ?? ''
}

function ExtraButtons({
  onExportCsv,
  onExportPdf,
}: {
  onExportCsv: () => void
  onExportPdf: () => void
}) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={onExportCsv}
        className="flex items-center gap-1.5 px-4 py-2 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
        Export CSV
      </button>
      <button
        type="button"
        onClick={onExportPdf}
        className="flex items-center gap-1.5 px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
        Export PDF
      </button>
    </div>
  )
}

export default function ReportsPage() {
  const location = useLocation()

const [activeTab, setActiveTab] = useState<ReportTab>(
  (location.state?.activeTab as ReportTab) || 'pending'
)
  const [selectedAssignment, setSelectedAssignment] = useState<DefaulterItem | null>(null)
  const [completedTransaction, setCompletedTransaction] = useState<PaymentTransactionRecord | null>(null)
  const [remainingAfterPayment, setRemainingAfterPayment] = useState(0)
  const [successStudentName, setSuccessStudentName] = useState('')
  const [successStudentDisplayId, setSuccessStudentDisplayId] = useState('')
  const [successClassSection, setSuccessClassSection] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [successFatherName, setSuccessFatherName] = useState('')

  const activeTabLabel = TABS.find((tab) => tab.id === activeTab)?.label ?? 'Report'

  const getReportContainer = () => document.getElementById('active-report-content')

  const handleExportCsv = () => {
    const container = getReportContainer()
    if (!container) return
    try {
      exportTablesToCsv(container, `${activeTab}-report-${todayISO()}.csv`)
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Unable to export CSV.')
    }
  }

  const handleExportPdf = () => {
    const container = getReportContainer()
    if (!container) return
    try {
      exportElementToPdf(container, activeTabLabel)
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Unable to export PDF.')
    }
  }

  const handlePaymentSuccess = (transaction: PaymentTransactionRecord) => {
console.log(selectedAssignment, transaction)

    const previousBalance = selectedAssignment?.amountDue ?? 0
    setSuccessStudentName(selectedAssignment?.studentName ?? '')
    setSuccessStudentDisplayId(selectedAssignment?.admissionNumber ?? '')
    setSuccessClassSection(
      selectedAssignment
        ? `${selectedAssignment.className}${selectedAssignment.section ? `-${selectedAssignment.section}` : ''}`
        : '',
    )
    setRemainingAfterPayment(
      Math.max(0, previousBalance - transaction.amountAllocated - (transaction.discountAmount ?? 0)),
    )
    setSuccessFatherName(transaction?.studentId?.parentName ?? '')
    setCompletedTransaction(transaction)
    setSelectedAssignment(null)
    setRefreshKey((value) => value + 1)
  }

  return (
    <DashboardLayout
      title="Total Collection Report"
      subtitle=""
      ExtraButtons={<ExtraButtons onExportCsv={handleExportCsv} onExportPdf={handleExportPdf} />}
    >
    <div className="flex flex-col h-full">
      {/* Tab Bar */}
      <div className="bg-white border-b border-gray-200 px-6">
        <div className="flex items-center gap-0 -mb-px">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-3.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div id="active-report-content" className="flex-1 overflow-y-auto bg-gray-50">
        {activeTab === 'pending' && (
          <PendingFeesReport
            key={`pending-${refreshKey}`}
            onCollectPayment={setSelectedAssignment}
          />
        )}
        {activeTab === 'collection' && <TotalCollectionReport key={`collection-${refreshKey}`} />}
        {activeTab === 'classwise' && <ClassWiseReport key={`classwise-${refreshKey}`} />}
        {activeTab === 'trash' && <TrashReport key={`trash-${refreshKey}`} />}
      </div>
    </div>

    {selectedAssignment !== null && (
      <PaymentEntryModal
        studentName={selectedAssignment.studentName}
        studentDisplayId={selectedAssignment.admissionNumber}
        studentMongoId={selectedAssignment.studentId}
        assignmentId={selectedAssignment.assignmentId}
        className={`${selectedAssignment.className}${selectedAssignment.section ? `-${selectedAssignment.section}` : ''}`}
        pendingAmount={selectedAssignment.amountDue}
        onSuccess={handlePaymentSuccess}
        onClose={() => setSelectedAssignment(null)}
      />
    )}

    {completedTransaction !== null && (
      <PaymentSuccessModal
        studentName={successStudentName}
        studentDisplayId={successStudentDisplayId}
        classSection={successClassSection}
        fatherName={successFatherName}
        transaction={completedTransaction}
        remainingBalance={remainingAfterPayment}
        onClose={() => setCompletedTransaction(null)}
      />
    )}
    </DashboardLayout>
  )
}
