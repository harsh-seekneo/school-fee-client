import { Layers3 } from 'lucide-react'
import type { StudentComponentItem } from '../../features/students/student.details.types'

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value)
}

export default function StudentComponentsCard({ items }: { items: StudentComponentItem[] }) {
  return (
    <div className="rounded-[16px] border border-[#e5e7eb] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="flex items-center gap-2 border-b border-[#eef0f4] px-5 py-4">
        <Layers3 className="h-4 w-4 text-[#6b7280]" />
        <h2 className="text-[14px] font-semibold text-[#111827]">Components Added</h2>
      </div>

      <div className="space-y-3 px-5 py-5">
        {items.length > 0 ? (
          items.map((item, index) => (
            <div key={index} className="flex items-start justify-between rounded-[12px] border border-[#eef0f4] p-4">
              <div>
                <p className="text-[13px] font-medium text-[#111827]">{item.name}</p>
                {item.notes ? <p className="mt-1 text-[11px] text-[#6b7280]">{item.notes}</p> : null}
              </div>
              <p className="text-[13px] font-semibold text-[#111827]">{formatCurrency(item.baseAmount)}</p>
            </div>
          ))
        ) : (
          <p className="text-[13px] text-[#6b7280]">No fee components added.</p>
        )}
      </div>
    </div>
  )
}