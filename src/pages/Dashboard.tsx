import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Banknote,
  CalendarDays,
  ChevronDown,
  Clock3,
  IndianRupee,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import DashboardLayout from "../components/layout/DashboardLayout";
import axiosInstance from "../services/axiosInstance";
import { Link, useNavigate } from "react-router-dom";

type DashboardPeriod = "today" | "thisMonth" | "custom";
type ChartGranularity = "monthly" | "weekly";

type AssignmentSummary = {
  totalGrossAmount: number;
  totalDiscountAmount: number;
  totalFineAmount: number;
  totalNetAmount: number;
  totalPaidAmount: number;
  totalDueAmount: number;
  totalStudentsWithAssignments: number;
};

type PaymentSummary = {
  totalCollectedAmount: number;
  totalAllocatedAmount: number;
  totalUnallocatedAmount: number;
  totalTransactions: number;
  todayCollection: number;
};

type CollectionOverviewItem = {
  label: string;
  amount: number;
};

type RecentTransactionItem = {
  id: string;
  studentName: string;
  amount: number;
  paymentMode: string;
  paidAtLabel: string;
};

type PendingFeeItem = {
  id: string;
  studentName: string;
  className: string;
  amountDue: number;
};

type PartialPaymentReminderItem = {
  assignmentId: string;
  studentId: string;
  studentName: string;
  admissionNumber: string;
  className: string;
  section: string;
  netAmount: number;
  amountPaid: number;
  amountDue: number;
  paymentProgressPercent: number;
  lastPaymentDate: string;
  daysSinceLastPayment: number;
};

type DashboardApiInnerData = {
  assignmentSummary?: Partial<AssignmentSummary>;
  paymentSummary?: Partial<PaymentSummary>;
  collectionOverview?: Partial<CollectionOverviewItem>[];
  recentTransactions?: Partial<RecentTransactionItem>[];
  pendingFees?: Partial<PendingFeeItem>[];
  partialPaymentReminders?: Partial<PartialPaymentReminderItem>[];
  partialPaymentReminderCount?: number;
  partialPaymentReminderDays?: number;
};

type DashboardApiResponse = {
  success?: boolean;
  message?: string;
  data?: DashboardApiInnerData;
  meta?: unknown;
};

type DashboardViewData = {
  assignmentSummary: AssignmentSummary;
  paymentSummary: PaymentSummary;
  collectionOverview: CollectionOverviewItem[];
  recentTransactions: RecentTransactionItem[];
  pendingFees: PendingFeeItem[];
  partialPaymentReminders: PartialPaymentReminderItem[];
  partialPaymentReminderCount: number;
  partialPaymentReminderDays: number;
};

const periodTabs: Array<{ key: DashboardPeriod; label: string }> = [
  { key: "today", label: "Today" },
  { key: "thisMonth", label: "This Month" },
  { key: "custom", label: "Custom" },
];

const chartTabs: Array<{ key: ChartGranularity; label: string }> = [
  { key: "monthly", label: "Monthly" },
  { key: "weekly", label: "Weekly" },
];

const emptyDashboardData: DashboardViewData = {
  assignmentSummary: {
    totalGrossAmount: 0,
    totalDiscountAmount: 0,
    totalFineAmount: 0,
    totalNetAmount: 0,
    totalPaidAmount: 0,
    totalDueAmount: 0,
    totalStudentsWithAssignments: 0,
  },
  paymentSummary: {
    totalCollectedAmount: 0,
    totalAllocatedAmount: 0,
    totalUnallocatedAmount: 0,
    totalTransactions: 0,
    todayCollection: 0,
  },
  collectionOverview: [],
  recentTransactions: [],
  pendingFees: [],
  partialPaymentReminders: [],
  partialPaymentReminderCount: 0,
  partialPaymentReminderDays: 30,
};

function toNumber(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function toStringValue(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function formatCompactCurrency(value: number): string {
  if (!value) return "₹0";

  if (value >= 100000) {
    const lakhValue = value / 100000;
    return `₹${Number.isInteger(lakhValue) ? lakhValue : lakhValue.toFixed(1)}L`;
  }

  if (value >= 1000) {
    const thousandValue = value / 1000;
    return `₹${Number.isInteger(thousandValue) ? thousandValue : thousandValue.toFixed(1)}K`;
  }

  return `₹${value.toLocaleString("en-IN")}`;
}

function formatCurrency(value: number): string {
  return `₹${toNumber(value).toLocaleString("en-IN")}`;
}

function formatDateLabel(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function normalizeDashboardResponse(
  apiResponse: DashboardApiResponse | undefined,
): DashboardViewData {
  const payload = apiResponse?.data ?? {};

  return {
    assignmentSummary: {
      totalGrossAmount: toNumber(payload.assignmentSummary?.totalGrossAmount),
      totalDiscountAmount: toNumber(
        payload.assignmentSummary?.totalDiscountAmount,
      ),
      totalFineAmount: toNumber(payload.assignmentSummary?.totalFineAmount),
      totalNetAmount: toNumber(payload.assignmentSummary?.totalNetAmount),
      totalPaidAmount: toNumber(payload.assignmentSummary?.totalPaidAmount),
      totalDueAmount: toNumber(payload.assignmentSummary?.totalDueAmount),
      totalStudentsWithAssignments: toNumber(
        payload.assignmentSummary?.totalStudentsWithAssignments,
      ),
    },
    paymentSummary: {
      totalCollectedAmount: toNumber(
        payload.paymentSummary?.totalCollectedAmount,
      ),
      totalAllocatedAmount: toNumber(
        payload.paymentSummary?.totalAllocatedAmount,
      ),
      totalUnallocatedAmount: toNumber(
        payload.paymentSummary?.totalUnallocatedAmount,
      ),
      totalTransactions: toNumber(payload.paymentSummary?.totalTransactions),
      todayCollection: toNumber(payload.paymentSummary?.todayCollection),
    },
    collectionOverview: Array.isArray(payload.collectionOverview)
      ? payload.collectionOverview.map((item) => ({
          label: toStringValue(item.label),
          amount: toNumber(item.amount),
        }))
      : [],
    recentTransactions: Array.isArray(payload.recentTransactions)
      ? payload.recentTransactions.map((item, index) => ({
          id: toStringValue(item.id, `txn-${index}`),
          studentName: toStringValue(item.studentName, "Unknown Student"),
          amount: toNumber(item.amount),
          paymentMode: toStringValue(item.paymentMode, "N/A"),
          paidAtLabel: toStringValue(item.paidAtLabel, "Recent"),
        }))
      : [],
    pendingFees: Array.isArray(payload.pendingFees)
      ? payload.pendingFees.map((item, index) => ({
          id: toStringValue(item.id, `pending-${index}`),
          studentName: toStringValue(item.studentName, "Unknown Student"),
          className: toStringValue(item.className, "N/A"),
          amountDue: toNumber(item.amountDue),
        }))
      : [],
    partialPaymentReminders: Array.isArray(payload.partialPaymentReminders)
      ? payload.partialPaymentReminders.map((item, index) => ({
          assignmentId: toStringValue(item.assignmentId, `partial-${index}`),
          studentId: toStringValue(item.studentId),
          studentName: toStringValue(item.studentName, "Unknown Student"),
          admissionNumber: toStringValue(item.admissionNumber),
          className: toStringValue(item.className, "N/A"),
          section: toStringValue(item.section),
          netAmount: toNumber(item.netAmount),
          amountPaid: toNumber(item.amountPaid),
          amountDue: toNumber(item.amountDue),
          paymentProgressPercent: toNumber(item.paymentProgressPercent),
          lastPaymentDate: toStringValue(item.lastPaymentDate),
          daysSinceLastPayment: toNumber(item.daysSinceLastPayment),
        }))
      : [],
    partialPaymentReminderCount: toNumber(payload.partialPaymentReminderCount),
    partialPaymentReminderDays:
      toNumber(payload.partialPaymentReminderDays) || 30,
  };
}

async function fetchDashboardSummary(params: {
  period: DashboardPeriod;
  chartView: ChartGranularity;
  fromDate?: string;
  toDate?: string;
}) {
  const response = await axiosInstance.get<DashboardApiResponse>(
    "/reports/dashboard-summary",
    {
      params: {
        period: params.period,
        chartView: params.chartView,
        ...(params.period === "custom" && params.fromDate
          ? { fromDate: params.fromDate }
          : {}),
        ...(params.period === "custom" && params.toDate
          ? { toDate: params.toDate }
          : {}),
      },
    },
  );

  return normalizeDashboardResponse(response.data);
}

type StatCardProps = {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
  iconWrapperClassName: string;
};

type CustomRangePreset = "last7Days" | "last30Days" | "thisMonth";

function formatDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getPresetRange(preset: CustomRangePreset) {
  const today = new Date();
  const start = new Date(today);
  const end = new Date(today);

  if (preset === "last7Days") {
    start.setDate(today.getDate() - 6);
  }

  if (preset === "last30Days") {
    start.setDate(today.getDate() - 29);
  }

  if (preset === "thisMonth") {
    start.setDate(1);
  }

  return {
    fromDate: formatDateInputValue(start),
    toDate: formatDateInputValue(end),
  };
}

function StatCard({
  title,
  value,
  subtitle,
  icon,
  iconWrapperClassName,
}: StatCardProps) {
  return (
    <div className="rounded-[14px] border border-[#e6e8ee] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-[#6b7280]">{title}</p>
          <p className="mt-3 text-[15px] font-semibold tracking-[-0.03em] text-[#111827] sm:text-[16px]">
            {value}
          </p>
          <p className="mt-2 text-[11px] text-[#9ca3af]">{subtitle}</p>
        </div>

        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] ${iconWrapperClassName}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

function SectionCard({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[14px] border border-[#e6e8ee] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="flex items-start justify-between gap-3 border-b border-[#eef0f4] px-4 py-4 sm:px-5">
        <div>
          <h2 className="text-[14px] font-semibold text-[#111827]">{title}</h2>
          {subtitle ? (
            <p className="mt-1 text-[11px] text-[#9ca3af]">{subtitle}</p>
          ) : null}
        </div>
        {action}
      </div>
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}

function EmptyBlock({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center rounded-[12px] border border-dashed border-[#e5e7eb] bg-[#fafafa] px-6 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f3f4f6] text-[#9ca3af]">
        <TrendingUp className="h-4 w-4" />
      </div>
      <h3 className="mt-3 text-[13px] font-semibold text-[#111827]">{title}</h3>
      <p className="mt-1 max-w-[280px] text-[11px] leading-5 text-[#9ca3af]">
        {description}
      </p>
    </div>
  );
}

function FeeCollectionBarChart({ items }: { items: CollectionOverviewItem[] }) {
  if (!items.length) {
    return (
      <EmptyBlock
        title="No chart data available"
        description="Collection overview data is not available for the selected filter."
      />
    );
  }

  const maxValue = Math.max(...items.map((item) => item.amount), 1);
  const axisLabels = ["₹0", "₹15K", "₹30K", "₹45K", "₹60K"];

  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-[640px]">
        <div className="grid grid-cols-[40px_1fr] gap-3">
          <div className="flex h-[230px] flex-col justify-between pb-6">
            {axisLabels
              .slice()
              .reverse()
              .map((label) => (
                <span
                  key={label}
                  className="text-[10px] leading-none text-[#c0c5cf]"
                >
                  {label}
                </span>
              ))}
          </div>

          <div className="relative h-[230px]">
            <div className="absolute inset-0 grid grid-rows-4">
              {[0, 1, 2, 3].map((row) => (
                <div
                  key={row}
                  className="border-t border-dashed border-[#edf0f5]"
                />
              ))}
            </div>

            <div className="absolute inset-0 grid grid-cols-[repeat(auto-fit,minmax(48px,1fr))] gap-4">
              {items.map((item) => {
                const height = Math.max(12, (item.amount / maxValue) * 170);

                return (
                  <div key={item.label} className="flex flex-col justify-end">
                    <div className="flex h-full items-end">
                      <div
                        className="w-full rounded-t-[6px] bg-[#2f66e0]"
                        style={{ height }}
                        title={`${item.label}: ${formatCurrency(item.amount)}`}
                      />
                    </div>
                    <span className="mt-3 text-center text-[10px] text-[#9ca3af]">
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-[112px] rounded-[14px] border border-[#e6e8ee] bg-white"
          />
        ))}
      </div>

      <div className="h-[320px] rounded-[14px] border border-[#e6e8ee] bg-white" />

      <div className="grid gap-5 xl:grid-cols-2">
        <div className="h-[330px] rounded-[14px] border border-[#e6e8ee] bg-white" />
        <div className="h-[330px] rounded-[14px] border border-[#e6e8ee] bg-white" />
      </div>
    </div>
  );
}

function DashboardErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="rounded-[14px] border border-[#f1d0d0] bg-[#fff6f6] px-5 py-6">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-full bg-[#fee2e2] text-[#ef4444]">
          <AlertCircle className="h-4 w-4" />
        </div>

        <div className="min-w-0">
          <h3 className="text-[14px] font-semibold text-[#111827]">
            Unable to load dashboard
          </h3>
          <p className="mt-1 text-[12px] leading-5 text-[#6b7280]">
            Something went wrong while fetching dashboard data.
          </p>

          <button
            type="button"
            onClick={onRetry}
            className="mt-4 inline-flex h-9 items-center justify-center rounded-[10px] bg-[#2f66e0] px-4 text-[12px] font-medium text-white transition hover:bg-[#2557c8]"
          >
            Retry
          </button>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [period, setPeriod] = useState<DashboardPeriod>("thisMonth");
  const [chartView, setChartView] = useState<ChartGranularity>("monthly");
  const [dashboardData, setDashboardData] =
    useState<DashboardViewData>(emptyDashboardData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const defaultCustomRange = getPresetRange("last7Days");
  const [showCustomFilter, setShowCustomFilter] = useState(false);
  const [customRangeError, setCustomRangeError] = useState("");
  const [fromDate, setFromDate] = useState(defaultCustomRange.fromDate);
  const [toDate, setToDate] = useState(defaultCustomRange.toDate);
  const [appliedFromDate, setAppliedFromDate] = useState(
    defaultCustomRange.fromDate,
  );
  const [appliedToDate, setAppliedToDate] = useState(defaultCustomRange.toDate);

  const isCustomRangeInvalid =
    Boolean(fromDate) && Boolean(toDate) && fromDate > toDate;

  const handlePeriodChange = (nextPeriod: DashboardPeriod) => {
    if (nextPeriod === "custom") {
      setPeriod("custom");
      setShowCustomFilter(true);
      return;
    }

    setPeriod(nextPeriod);
    setShowCustomFilter(false);
    setCustomRangeError("");
  };

  const applyPreset = (preset: CustomRangePreset) => {
    const range = getPresetRange(preset);
    setFromDate(range.fromDate);
    setToDate(range.toDate);
    setCustomRangeError("");
  };

  const handleApplyCustomRange = () => {
    if (!fromDate || !toDate) {
      setCustomRangeError("Please select both from and to dates.");
      return;
    }

    if (fromDate > toDate) {
      setCustomRangeError("From date cannot be after to date.");
      return;
    }

    setCustomRangeError("");
    setAppliedFromDate(fromDate);
    setAppliedToDate(toDate);
    setPeriod("custom");
    setShowCustomFilter(false);
  };

  const handleClearCustomRange = () => {
    const range = getPresetRange("last7Days");
    setFromDate(range.fromDate);
    setToDate(range.toDate);
    setAppliedFromDate(range.fromDate);
    setAppliedToDate(range.toDate);
    setCustomRangeError("");
  };

  const loadDashboard = async (options?: {
    period?: DashboardPeriod;
    fromDate?: string;
    toDate?: string;
  }) => {
    const nextPeriod = options?.period ?? period;
    const nextFromDate = options?.fromDate ?? appliedFromDate;
    const nextToDate = options?.toDate ?? appliedToDate;

    try {
      setLoading(true);
      setError("");

      const data = await fetchDashboardSummary({
        period: nextPeriod,
        chartView,
        fromDate: nextPeriod === "custom" ? nextFromDate : undefined,
        toDate: nextPeriod === "custom" ? nextToDate : undefined,
      });

      setDashboardData(data);
    } catch (err) {
      console.error("Dashboard fetch failed:", err);
      setDashboardData(emptyDashboardData);
      setError("Failed to fetch dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await fetchDashboardSummary({
          period,
          chartView,
          fromDate: period === "custom" ? appliedFromDate : undefined,
          toDate: period === "custom" ? appliedToDate : undefined,
        });

        setDashboardData(data);
      } catch (err) {
        console.error("Dashboard fetch failed:", err);
        setDashboardData(emptyDashboardData);
        setError("Failed to fetch dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [period, chartView, appliedFromDate, appliedToDate]);

  const statCards = useMemo(() => {
    const { assignmentSummary, paymentSummary } = dashboardData;

    return [
      {
        title: "Total Collection",
        value: formatCompactCurrency(paymentSummary.totalCollectedAmount),
        subtitle: "This Month",
        icon: <IndianRupee className="h-4 w-4 text-[#16a34a]" />,
        iconWrapperClassName: "bg-[#eaf8ee]",
      },
      {
        title: "Pending Fees",
        value: formatCompactCurrency(assignmentSummary.totalDueAmount),
        subtitle: `${assignmentSummary.totalStudentsWithAssignments} students with assignments`,
        icon: <AlertCircle className="h-4 w-4 text-[#ef4444]" />,
        iconWrapperClassName: "bg-[#feeeee]",
      },
      {
        title: "Total Students",
        value: `${assignmentSummary.totalStudentsWithAssignments}`,
        subtitle: "Students with fee assignments",
        icon: <Users className="h-4 w-4 text-[#3b82f6]" />,
        iconWrapperClassName: "bg-[#eef5ff]",
      },
      {
        title: "Today's Collection",
        value: formatCompactCurrency(paymentSummary.todayCollection),
        subtitle: `${paymentSummary.totalTransactions} transactions`,
        icon: <Banknote className="h-4 w-4 text-[#a855f7]" />,
        iconWrapperClassName: "bg-[#f6efff]",
      },
    ];
  }, [dashboardData]);

  return (
    <DashboardLayout title="Dashboard" subtitle="Last updated: Just now">
      {loading ? (
        <DashboardSkeleton />
      ) : error ? (
        <DashboardErrorState onRetry={() => void loadDashboard()} />
      ) : (
        <div className="space-y-5">
          <div className="flex items-center justify-end">
            <div className="relative">
              <div className="flex items-center rounded-[10px] border border-[#e6e8ee] bg-white p-1 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
                {periodTabs.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => handlePeriodChange(tab.key)}
                    className={`inline-flex h-8 items-center justify-center gap-1 rounded-[8px] px-3 text-[11px] font-medium transition ${
                      period === tab.key
                        ? "bg-[#2f66e0] text-white shadow-sm"
                        : "text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#111827]"
                    }`}
                  >
                    {tab.label}
                    {tab.key === "custom" ? (
                      <ChevronDown className="h-3.5 w-3.5" />
                    ) : null}
                  </button>
                ))}
              </div>

              {showCustomFilter ? (
                <div className="absolute right-0 top-[calc(100%+10px)] z-30 w-[360px] rounded-[16px] border border-[#e6e8ee] bg-white p-4 shadow-[0_20px_40px_rgba(15,23,42,0.12)]">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-[13px] font-semibold text-[#111827]">
                        Custom Range
                      </h3>
                      <p className="mt-1 text-[11px] text-[#9ca3af]">
                        Select date range to filter dashboard data
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowCustomFilter(false)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-[#9ca3af] transition hover:bg-[#f3f4f6] hover:text-[#4b5563]"
                      aria-label="Close custom date filter"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => applyPreset("last7Days")}
                      className="inline-flex h-8 items-center rounded-full border border-[#dbe2f0] bg-[#f8fafc] px-3 text-[11px] font-medium text-[#4b5563] transition hover:border-[#bfd0f5] hover:bg-[#eef4ff]"
                    >
                      Last 7 Days
                    </button>

                    <button
                      type="button"
                      onClick={() => applyPreset("last30Days")}
                      className="inline-flex h-8 items-center rounded-full border border-[#dbe2f0] bg-[#f8fafc] px-3 text-[11px] font-medium text-[#4b5563] transition hover:border-[#bfd0f5] hover:bg-[#eef4ff]"
                    >
                      Last 30 Days
                    </button>

                    <button
                      type="button"
                      onClick={() => applyPreset("thisMonth")}
                      className="inline-flex h-8 items-center rounded-full border border-[#dbe2f0] bg-[#f8fafc] px-3 text-[11px] font-medium text-[#4b5563] transition hover:border-[#bfd0f5] hover:bg-[#eef4ff]"
                    >
                      This Month
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1.5 block text-[11px] font-medium text-[#6b7280]">
                        From date
                      </span>
                      <input
                        type="date"
                        value={fromDate}
                        onChange={(event) => {
                          setFromDate(event.target.value);
                          setCustomRangeError("");
                        }}
                        className="h-11 w-full rounded-[10px] border border-[#d7dce5] bg-white px-3 text-[12px] text-[#111827] outline-none transition focus:border-[#2f66e0] focus:ring-4 focus:ring-[#2f66e0]/10"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-1.5 block text-[11px] font-medium text-[#6b7280]">
                        To date
                      </span>
                      <input
                        type="date"
                        value={toDate}
                        onChange={(event) => {
                          setToDate(event.target.value);
                          setCustomRangeError("");
                        }}
                        className="h-11 w-full rounded-[10px] border border-[#d7dce5] bg-white px-3 text-[12px] text-[#111827] outline-none transition focus:border-[#2f66e0] focus:ring-4 focus:ring-[#2f66e0]/10"
                      />
                    </label>
                  </div>

                  {customRangeError || isCustomRangeInvalid ? (
                    <div className="mt-3 rounded-[10px] border border-[#f6d0d0] bg-[#fff5f5] px-3 py-2 text-[11px] text-[#dc2626]">
                      {customRangeError || "From date cannot be after to date."}
                    </div>
                  ) : null}

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <div className="text-[10px] text-[#9ca3af]">
                      Applied: {appliedFromDate} → {appliedToDate}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleClearCustomRange}
                        className="inline-flex h-9 items-center justify-center rounded-[10px] border border-[#e5e7eb] bg-white px-4 text-[12px] font-medium text-[#4b5563] transition hover:bg-[#f9fafb]"
                      >
                        Clear
                      </button>

                      <button
                        type="button"
                        onClick={handleApplyCustomRange}
                        disabled={!fromDate || !toDate || isCustomRangeInvalid}
                        className="inline-flex h-9 items-center justify-center rounded-[10px] bg-[#2f66e0] px-4 text-[12px] font-medium text-white transition hover:bg-[#2557c8] disabled:cursor-not-allowed disabled:bg-[#aebfe8]"
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
            <div className="grid gap-4 sm:grid-cols-2 xl:flex-1 xl:grid-cols-4">
              {statCards.map((item) => (
                <StatCard
                  key={item.title}
                  title={item.title}
                  value={item.value}
                  subtitle={item.subtitle}
                  icon={item.icon}
                  iconWrapperClassName={item.iconWrapperClassName}
                />
              ))}
            </div>
          </div>

          <SectionCard
            title="Fee Collection Overview"
            subtitle="Track monthly fee collection trends"
            action={
              <div className="flex items-center rounded-[10px] border border-[#e6e8ee] bg-[#fafafb] p-1">
                {chartTabs.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setChartView(tab.key)}
                    className={`inline-flex h-8 items-center justify-center rounded-[8px] px-3 text-[11px] font-medium transition ${
                      chartView === tab.key
                        ? "bg-white text-[#111827] shadow-[0_1px_2px_rgba(16,24,40,0.08)]"
                        : "text-[#9ca3af] hover:text-[#4b5563]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            }
          >
            <FeeCollectionBarChart items={dashboardData.collectionOverview} />
          </SectionCard>

          <div className="grid gap-5 xl:grid-cols-2">
            <SectionCard
              title="Recent Transactions"
              action={
                <Link
                  to="/reports"
                  state={{ activeTab: "collection" }}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5b7be7] transition hover:text-[#2f66e0]"
                >
                  View All
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            >
              <div className="space-y-3">
                {dashboardData.recentTransactions.length > 0 ? (
                  dashboardData.recentTransactions.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-3 rounded-[12px] bg-[#f9fafb] px-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[12px] font-semibold text-[#111827]">
                          {item.studentName}
                        </p>

                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-[#9ca3af]">
                          <span className="inline-flex items-center gap-1">
                            <Clock3 className="h-3 w-3" />
                            {item.paidAtLabel}
                          </span>
                          <span>•</span>
                          <span>{item.paymentMode}</span>
                        </div>
                      </div>

                      <div className="shrink-0 text-[12px] font-semibold text-[#16a34a]">
                        {formatCurrency(item.amount)}
                      </div>
                    </div>
                  ))
                ) : (
                  <EmptyBlock
                    title="No recent transactions"
                    description="No transactions found for the selected filter."
                  />
                )}
              </div>
            </SectionCard>

            <SectionCard
              title="Pending Fees"
              action={
                <button
                  type="button"
                  onClick={() => navigate("/fee-collection")}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5b7be7] transition hover:text-[#2f66e0]"
                >
                  View All
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              }
            >
              <div className="space-y-3">
                {dashboardData.pendingFees.length > 0 ? (
                  dashboardData.pendingFees.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-3 rounded-[12px] border border-[#f5dede] bg-[#fff6f6] px-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[12px] font-semibold text-[#111827]">
                          {item.studentName}
                        </p>
                        <div className="mt-1 inline-flex items-center gap-1 text-[10px] text-[#9ca3af]">
                          <CalendarDays className="h-3 w-3" />
                          <span>{item.className}</span>
                        </div>
                      </div>

                      <div className="shrink-0 text-[12px] font-semibold text-[#ef4444]">
                        {formatCurrency(item.amountDue)}
                      </div>
                    </div>
                  ))
                ) : (
                  <EmptyBlock
                    title="No pending fees"
                    description="No pending fee records found for the selected filter."
                  />
                )}
              </div>
            </SectionCard>
          </div>

          <SectionCard
            title="Partial Payment Reminders"
            subtitle={`Students with partial payments and no payment for ${dashboardData.partialPaymentReminderDays} days`}
            action={
              <button
                type="button"
                onClick={() => navigate("/fee-collection")}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5b7be7] transition hover:text-[#2f66e0]"
              >
                Follow Up
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            }
          >
            <div className="grid gap-3 lg:grid-cols-2">
              {dashboardData.partialPaymentReminders.length > 0 ? (
                dashboardData.partialPaymentReminders.map((item) => (
                  <div
                    key={item.assignmentId}
                    className="rounded-[12px] border border-[#fde6c7] bg-[#fffaf2] px-4 py-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-[12px] font-semibold text-[#111827]">
                          {item.studentName}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-[#9ca3af]">
                          <span>{item.admissionNumber || "No ID"}</span>
                          <span>|</span>
                          <span>
                            {item.className}
                            {item.section ? `-${item.section}` : ""}
                          </span>
                          <span>|</span>
                          <span>
                            Last paid {formatDateLabel(item.lastPaymentDate)}
                          </span>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-[#fff0d4] px-2 py-1 text-[10px] font-semibold text-[#b45309]">
                        {item.daysSinceLastPayment} days
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-3 text-[11px]">
                      <div>
                        <p className="text-[#9ca3af]">Paid</p>
                        <p className="mt-1 font-semibold text-[#16a34a]">
                          {formatCurrency(item.amountPaid)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[#9ca3af]">Pending</p>
                        <p className="mt-1 font-semibold text-[#ef4444]">
                          {formatCurrency(item.amountDue)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3">
                      <div className="flex items-center justify-between text-[10px] text-[#6b7280]">
                        <span>Payment progress</span>
                        <span>{item.paymentProgressPercent.toFixed(1)}%</span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#f3e8d0]">
                        <div
                          className="h-full rounded-full bg-[#f59e0b]"
                          style={{
                            width: `${Math.min(item.paymentProgressPercent, 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="lg:col-span-2">
                  <EmptyBlock
                    title="No partial payment reminders"
                    description="No partially paid student has crossed the reminder window."
                  />
                </div>
              )}
            </div>
          </SectionCard>
        </div>
      )}
    </DashboardLayout>
  );
}
