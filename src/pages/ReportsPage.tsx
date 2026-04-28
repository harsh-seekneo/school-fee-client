// ─────────────────────────────────────────────────────────────────────────────
// ReportsPage.tsx
// ─────────────────────────────────────────────────────────────────────────────

import { useState } from 'react'
import PendingFeesReport from '../components/reports/PendingFeesReport'
import TotalCollectionReport from './TotalCollectionReport'
import ClassWiseReport from './ClassWiseReport'
import DashboardLayout from '../components/layout/DashboardLayout'

type ReportTab = 'pending' | 'collection' | 'classwise'

const TABS: { id: ReportTab; label: string }[] = [
  { id: 'pending', label: 'Pending Fees' },
  { id: 'collection', label: 'Total Collection' },
  { id: 'classwise', label: 'Class-wise' },
]


function ExtraButtons() {
  return (
    <div className="flex items-center gap-2">
      <button className="flex items-center gap-1.5 px-4 py-2 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
        Export CSV
      </button>
      <button className="flex items-center gap-1.5 px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
        Export PDF
      </button>
    </div>
  )
}

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState<ReportTab>('pending');

  

  return (
    <DashboardLayout title="Total Collection Report" subtitle="" ExtraButtons={<ExtraButtons />}>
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
      <div className="flex-1 overflow-y-auto bg-gray-50">
        {activeTab === 'pending' && <PendingFeesReport />}
        {activeTab === 'collection' && <TotalCollectionReport />}
        {activeTab === 'classwise' && <ClassWiseReport />}
      </div>
    </div>
    </DashboardLayout>
  )
}