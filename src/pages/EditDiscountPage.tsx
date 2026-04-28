import { useNavigate, useParams } from 'react-router-dom';
import { useMemo } from 'react';

import { useDiscountDetail } from '../features/discount/useDiscounts';
import ApplyDiscountPage from './ApplyDiscountPage';
import DashboardLayout from '../components/layout/DashboardLayout';

import type { WizardFormState } from '../features/discount/discount.types';

export default function EditDiscountPage() {
  const { discountId } = useParams<{ discountId: string }>();
  const navigate = useNavigate();

  const { data: discount, isLoading, isError } = useDiscountDetail(discountId ?? '');

  // ✅ useMemo — no setState, no useEffect, no linter warning
  const prefill = useMemo<WizardFormState | undefined>(() => {
    if (!discount) return undefined;

    const startDate = discount.startDate
      ? new Date(discount.startDate).toISOString().split('T')[0]
      : '';

    const endDate = discount.endDate
      ? new Date(discount.endDate).toISOString().split('T')[0]
      : '';

    return {
      step: 1,
      step1: {
        targetMode: discount.targetType === 'CLASS' ? 'CLASS' : 'STUDENT',
        classId:
          discount.classId && typeof discount.classId === 'object'
            ? (discount.classId as { _id: string })._id
            : (discount.classId as string) ?? '',
        studentIds: discount.studentId
          ? [
              typeof discount.studentId === 'object'
                ? (discount.studentId as { _id: string })._id
                : (discount.studentId as string),
            ]
          : [],
        grossAmount: 0,
      },
      step2: {
        name: discount.name,
        code: discount.code,
        discountType: discount.discountType === 'FLAT' ? 'FLAT' : 'PERCENTAGE',
        value: discount.value,
        remark: discount.remark ?? '',  // Fix 2 — niche dekho
        startDate,
        endDate,
      },
    };
  }, [discount]);

  // ── Loading ──
  if (isLoading || (!prefill && !isError)) {
    return (
      <DashboardLayout title="Edit Discount" subtitle="">
        <div className="p-6 flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center gap-3 text-gray-400">
            <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm">Loading discount...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // ── Error ──
  if (isError || !discount) {
    return (
      <DashboardLayout title="Edit Discount" subtitle="">
        <div className="p-6 flex flex-col items-center justify-center min-h-[400px] text-gray-400">
          <p className="text-base font-medium text-gray-500">Discount not found</p>
          <button
            onClick={() => navigate('/discounts')}
            className="mt-4 text-sm text-blue-600 hover:underline"
          >
            Back to Discounts
          </button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <ApplyDiscountPage
      prefillData={prefill}
      discountId={discountId}
      onSuccess={() => navigate('/discounts')}
    />
  );
}