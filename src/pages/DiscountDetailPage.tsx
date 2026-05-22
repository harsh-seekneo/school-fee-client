import { useNavigate, useParams } from 'react-router-dom';
import {
  Tag,
  Users,
  Calendar,
  User,
  Pencil,
  Trash2,
} from 'lucide-react';

import { useDiscountDetail, useDeleteDiscount } from '../features/discount/useDiscounts';
import type { IDiscount } from '../features/discount/models';
import type { IClass, IStudent, IUser } from '../features/discount/models';
import DashboardLayout from '../components/layout/DashboardLayout';
import { formateDate } from '../utils/formateDate';
import { requestDeletionRemark } from '../utils/deletionRemark';

// ─── Helpers ──────────────────────────────────────────────────────
function formatCurrency(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}



function formatDateTime(dateStr: string): string {
  return new Date(dateStr).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

function getAppliedToLabel(discount: IDiscount): string {
  if (
    discount.targetType === 'CLASS' &&
    discount.classId &&
    typeof discount.classId === 'object'
  ) {
    return (discount.classId as IClass).name;
  }

  if (
    discount.targetType === 'STUDENT' &&
    discount.studentId &&
    typeof discount.studentId === 'object'
  ) {
    return (discount.studentId as IStudent).fullName;
  }

  return '—';
}

function getCreatedByName(discount: IDiscount): string {
  if (discount.createdBy && typeof discount.createdBy === 'object') {
    return (discount.createdBy as IUser).fullName;
  }
  return 'Admin';
}

function computeFinancialImpact(discount: IDiscount): {
  originalFee: number;
  discountAmount: number;
  finalFee: number;
} {
  // On the detail page, the Figma shows a representative financial impact.
  // The backend returns the discount rule (not per-student amounts).
  // We use a representative base — in production swap this with the
  // actual assignment grossAmount fetched from the assignment API.
  const representativeBase = 45000;

  let discountAmount = 0;

  if (discount.discountType === 'PERCENTAGE') {
    discountAmount = Number(
      ((representativeBase * discount.value) / 100).toFixed(2)
    );
  } else {
    discountAmount = discount.value;
  }

  if (
    discount.maxDiscountAmount !== null &&
    discount.maxDiscountAmount !== undefined
  ) {
    discountAmount = Math.min(discountAmount, discount.maxDiscountAmount);
  }

  return {
    originalFee: representativeBase,
    discountAmount,
    finalFee: representativeBase - discountAmount,
  };
}

// ─── Target Badge ─────────────────────────────────────────────────
function TargetBadge({ targetType }: { targetType: IDiscount['targetType'] }) {
  const isClass = targetType === 'CLASS';
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
        isClass
          ? 'bg-blue-50 text-blue-600'
          : 'bg-purple-50 text-purple-600'
      }`}
    >
      <Users size={11} />
      {isClass ? 'Class' : 'Student'}
    </span>
  );
}

// ─── Discount Type Badge ──────────────────────────────────────────
function DiscountTypeBadge({
  discountType,
}: {
  discountType: IDiscount['discountType'];
}) {
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
      {discountType === 'PERCENTAGE' ? 'Percentage' : 'Fixed Amount'}
    </span>
  );
}

// ─── Info Row ─────────────────────────────────────────────────────
interface InfoRowProps {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}

function InfoRow({ icon, label, children }: InfoRowProps) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-1.5 text-gray-400 text-xs">
        {icon}
        <span>{label}</span>
      </div>
      <div className="flex items-center gap-2 mt-0.5">{children}</div>
    </div>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────
function DetailSkeleton() {
  return (
    <div className="p-6 space-y-6 animate-pulse">
      <div className="h-6 bg-gray-100 rounded w-1/3" />
      <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
        <div className="h-5 bg-gray-100 rounded w-1/4" />
        <div className="grid grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="h-3 bg-gray-100 rounded w-1/3" />
              <div className="h-5 bg-gray-100 rounded w-1/2" />
            </div>
          ))}
        </div>
      </div>
      <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
        <div className="h-5 bg-gray-100 rounded w-1/4" />
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-12 bg-gray-50 rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  );
}

const ExtraButtons = ({ handleDelete }: { handleDelete: () => void }) => {
    const navigate = useNavigate();
    const { discountId } = useParams<{ discountId: string }>();
    const { data: discount } = useDiscountDetail(discountId ?? '');
    const deleteMutation = useDeleteDiscount();
  return (
    <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(`/discounts/${discount?._id}/edit`)}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Pencil size={14} />
              Edit Discount
            </button>

            <button
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors disabled:opacity-50"
            >
              <Trash2 size={14} />
              {deleteMutation.isPending ? 'Removing...' : 'Remove Discount'}
            </button>
          </div>
  );
}
    


// ─── Main Component ───────────────────────────────────────────────
export default function DiscountDetailPage() {
  const { discountId } = useParams<{ discountId: string }>();
  const navigate = useNavigate();

  const { data: discount, isLoading, isError } = useDiscountDetail(discountId ?? '');
  const deleteMutation = useDeleteDiscount();

  async function handleDelete() {
    if (!discount) return;

    const confirmed = window.confirm(
      `Remove discount "${discount.name}"? This cannot be undone.`
    );

    if (!confirmed) return;

    const deletionRemark = requestDeletionRemark(discount.name);
    if (!deletionRemark) return;

    await deleteMutation.mutateAsync(discount._id, deletionRemark);
    navigate('/discounts');
  }

  // ── Loading ──
  if (isLoading) return <DetailSkeleton />;

  // ── Error ──
  if (isError || !discount) {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[400px] text-gray-400">
        <p className="text-base font-medium text-gray-500">Discount not found</p>
        <button
          onClick={() => navigate('/discounts')}
          className="mt-4 text-sm text-blue-600 hover:underline"
        >
          Back to Discounts
        </button>
      </div>
    );
  }

  const { originalFee, discountAmount, finalFee } = computeFinancialImpact(discount);

  const discountDisplay =
    discount.discountType === 'PERCENTAGE'
      ? `${discount.value}%`
      : formatCurrency(discount.value);

  return (
        <DashboardLayout title="Discounts & Remarks" subtitle="Manage fee discounts and scholarships" ExtraButtons={<ExtraButtons handleDelete={handleDelete} />}>
    
    <div className="p-6 space-y-6 max-w-3xl">

      {/* ── Discount Info Card ── */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 space-y-6">

        {/* Name + code */}
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
            <Tag size={20} className="text-blue-500" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">{discount.name}</h2>
            <p className="text-sm text-gray-400">{discount.code}</p>
          </div>
        </div>

        <div className="border-t border-gray-50" />

        {/* Info grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <InfoRow icon={<Users size={13} />} label="Applied To">
            <span className="font-semibold text-gray-900 text-sm">
              {getAppliedToLabel(discount)}
            </span>
            <TargetBadge targetType={discount.targetType} />
          </InfoRow>

          <InfoRow icon={<Tag size={13} />} label="Discount Type & Value">
            <span className="font-semibold text-gray-900 text-sm">
              {discountDisplay}
            </span>
            <DiscountTypeBadge discountType={discount.discountType} />
          </InfoRow>

          <InfoRow icon={<Calendar size={13} />} label="Applied Date">
            <span className="font-semibold text-gray-900 text-sm">
              {formateDate(discount.createdAt)}
            </span>
          </InfoRow>

          <InfoRow icon={<User size={13} />} label="Applied By">
            <span className="font-semibold text-gray-900 text-sm">
              {getCreatedByName(discount)}
            </span>
          </InfoRow>
        </div>
      </div>

      {/* ── Financial Impact Card ── */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 space-y-4">
        <h3 className="text-base font-semibold text-gray-900">Financial Impact</h3>

        {/* Original Fee */}
        <div className="space-y-1">
          <p className="text-xs text-gray-400">Original Fee</p>
          <p className="text-2xl font-bold text-gray-900">
            {formatCurrency(originalFee)}
          </p>
        </div>

        {/* Discount Applied */}
        <div className="bg-blue-50 rounded-lg px-4 py-3 flex items-center justify-between">
          <div>
            <p className="text-xs text-blue-500 font-medium mb-0.5">
              Discount Applied
            </p>
            <p className="text-lg font-bold text-blue-600">
              - {formatCurrency(discountAmount)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-blue-400 mb-0.5">
              {discount.discountType === 'PERCENTAGE' ? 'Percentage' : 'Fixed'}
            </p>
            <p className="text-base font-semibold text-blue-600">
              {discountDisplay}
            </p>
          </div>
        </div>

        {/* Final Fee */}
        <div className="bg-green-50 rounded-lg px-4 py-3 flex items-center justify-between">
          <div>
            <p className="text-xs text-green-600 font-medium mb-0.5">
              Final Fee After Discount
            </p>
            <p className="text-2xl font-bold text-green-600">
              {formatCurrency(finalFee)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-green-400 mb-0.5">You Saved</p>
            <p className="text-base font-semibold text-green-600">
              {formatCurrency(discountAmount)}
            </p>
          </div>
        </div>
      </div>

      {/* ── Change History Card ── */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 space-y-4">
        <h3 className="text-base font-semibold text-gray-900">Change History</h3>

        <div className="space-y-4">

          {/* Created event — always present */}
          <div className="flex items-start gap-3">
            <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-gray-800">Discount created</p>
              <p className="text-xs text-gray-400 mt-0.5">
                {formatDateTime(discount.createdAt)}
              </p>
              <p className="text-xs text-gray-400">
                By {getCreatedByName(discount)}
              </p>
            </div>
          </div>

          {/* Updated event — show only if updatedAt differs from createdAt */}
          {discount.updatedAt !== discount.createdAt && (
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-yellow-400 mt-1.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-gray-800">Discount updated</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {formatDateTime(discount.updatedAt)}
                </p>
                <p className="text-xs text-gray-400">
                  By {getCreatedByName(discount)}
                </p>
              </div>
            </div>
          )}

          {/* Inactive / Expired status events */}
          {discount.status === 'INACTIVE' && (
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-red-400 mt-1.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-gray-800">
                  Discount deactivated
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  Status changed to Inactive
                </p>
              </div>
            </div>
          )}

          {discount.status === 'EXPIRED' && (
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-gray-300 mt-1.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-gray-800">
                  Discount expired
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  Valid until {formateDate(discount.endDate)}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
    </DashboardLayout>
  );
}
