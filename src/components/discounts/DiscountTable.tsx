import { Eye, Pencil, Trash2 } from 'lucide-react';
import type { IDiscount } from '../../features/discount/models';
import { formateDate } from '../../utils/formateDate';

// ─── Helpers ──────────────────────────────────────────────────────
function formatCurrency(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}


function getAppliedToLabel(discount: IDiscount): string {
  if (
    discount.targetType === 'CLASS' &&
    discount.classId &&
    typeof discount.classId === 'object'
  ) {
    return discount.classId.name;
  }

  if (
    discount.targetType === 'STUDENT' &&
    discount.studentId &&
    typeof discount.studentId === 'object'
  ) {
    return discount.studentId.fullName;
  }

  return '—';
}

function getDiscountDisplay(discount: IDiscount): string {
  if (discount.discountType === 'PERCENTAGE') {
    return `${discount.value}%`;
  }
  return formatCurrency(discount.value);
}

// Fee Before is grossAmount from assignment — but on list view
// backend only returns the discount rule, not the assignment.
// So we compute a display value from the discount itself.
// The Figma shows feeAfter in green — we'll show value + type only
// and leave fee before/after columns for detail view.

// ─── Target Type Badge ────────────────────────────────────────────
interface TargetBadgeProps {
  targetType: IDiscount['targetType'];
}

function TargetBadge({ targetType }: TargetBadgeProps) {
  const isClass = targetType === 'CLASS';

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
        isClass
          ? 'bg-blue-50 text-blue-600'
          : 'bg-purple-50 text-purple-600'
      }`}
    >
      <span className="text-[10px]">👤</span>
      {isClass ? 'Class' : 'Student'}
    </span>
  );
}

// ─── Props ────────────────────────────────────────────────────────
interface DiscountTableProps {
  discounts: IDiscount[];
  onView: (discount: IDiscount) => void;
  onEdit: (discount: IDiscount) => void;
  onDelete: (discount: IDiscount) => void;
  isDeleting: boolean;
  deletingId: string | null;
  canUpdate?: boolean;
  canDelete?: boolean;
}

// ─── Component ────────────────────────────────────────────────────
export default function DiscountTable({
  discounts,
  onView,
  onEdit,
  onDelete,
  isDeleting,
  deletingId,
  canUpdate = false,
  canDelete = false,
}: DiscountTableProps) {
  if (discounts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-gray-400">
        <span className="text-4xl mb-3">🏷️</span>
        <p className="text-base font-medium text-gray-500">No discounts found</p>
        <p className="text-sm mt-1">Try adjusting your filters or apply a new discount</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-100">
            <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide py-3 px-4">
              Discount Name
            </th>
            <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide py-3 px-4">
              Applied To
            </th>
            <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide py-3 px-4">
              Type
            </th>
            <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide py-3 px-4">
              Discount
            </th>
            <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide py-3 px-4">
              Fee Before
            </th>
            <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide py-3 px-4">
              Fee After
            </th>
            <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide py-3 px-4">
              Applied Date
            </th>
            <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide py-3 px-4">
              Actions
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-50">
          {discounts.map((discount) => {
            const isCurrentlyDeleting = isDeleting && deletingId === discount._id;

            return (
              <tr
                key={discount._id}
                className={`hover:bg-gray-50 transition-colors ${
                  isCurrentlyDeleting ? 'opacity-40 pointer-events-none' : ''
                }`}
              >
                {/* Discount Name + description */}
                <td className="py-4 px-4">
                  <p className="font-medium text-gray-900">{discount.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{discount.code}</p>
                </td>

                {/* Applied To */}
                <td className="py-4 px-4 text-gray-700">
                  {getAppliedToLabel(discount)}
                </td>

                {/* Target Type Badge */}
                <td className="py-4 px-4">
                  <TargetBadge targetType={discount.targetType} />
                </td>

                {/* Discount value */}
                <td className="py-4 px-4 font-semibold text-gray-900">
                  {getDiscountDisplay(discount)}
                </td>
                <td className="py-4 px-4 font-semibold text-gray-900">
                  {discount.before}
                </td>
                <td className="py-4 px-4 font-semibold text-gray-900">
                  {discount.after}
                </td>

                {/* Applied Date */}
                <td className="py-4 px-4 text-gray-500">
                  {formateDate(discount.createdAt)}
                </td>

                {/* Actions */}
                <td className="py-4 px-4">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => onView(discount)}
                      className="text-gray-400 hover:text-gray-600 transition-colors"
                      title="View"
                    >
                      <Eye size={16} />
                    </button>

                    {canUpdate && (
                      <button
                        onClick={() => onEdit(discount)}
                        className="text-gray-400 hover:text-blue-500 transition-colors"
                        title="Edit"
                      >
                        <Pencil size={16} />
                      </button>
                    )}

                    {canDelete && (
                      <button
                        onClick={() => onDelete(discount)}
                        className="text-gray-400 hover:text-red-500 transition-colors"
                        title="Delete"
                        disabled={isDeleting}
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
