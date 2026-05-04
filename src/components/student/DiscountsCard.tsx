import { Tag } from 'lucide-react'
import type { StudentDiscountItem } from '../../features/students/student.details.types';
import { formateDate } from '../../utils/formateDate';

export default function DiscountsCard({ items }: { items: StudentDiscountItem[] }) {
  return (
    <div className="rounded-[16px] border border-[#e5e7eb] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="flex items-center gap-2 border-b border-[#eef0f4] px-5 py-4">
        <Tag className="h-4 w-4 text-[#6b7280]" />
        <h2 className="text-[14px] font-semibold text-[#111827]">Discounts</h2>
      </div>

      <div className="space-y-4 px-5 py-5">
        {items.length > 0 ? (
          items.map((item, index) => (
            <div key={index} className="grid gap-5 md:grid-cols-2">
              <InfoItem label="Applied To" value={item.appliedTo} />
              <InfoItem label="Discount Type & Value" value={`${item.discountValue}% ${item.discountType}`} />
              <InfoItem label="Applied Date" value={formateDate(item.appliedDate)} />
              <InfoItem label="Applied By" value={item.appliedBy} />
            </div>
          ))
        ) : (
          <p className="text-[13px] text-[#6b7280]">No discounts applied.</p>
        )}
      </div>
    </div>
  )
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[11px] font-medium text-[#9ca3af]">{label}</p>
      <p className="mt-1 text-[13px] font-medium text-[#111827]">{value || '—'}</p>
    </div>
  )
}