// ─────────────────────────────────────────────────────────────────────────────
// TotalCollectionReport.tsx
// ─────────────────────────────────────────────────────────────────────────────

import { useState } from "react";
import { AlertCircle, BarChart2, CreditCard, TrendingUp } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type {
  ReportFilterParams,
  ReportPeriod,
} from "../features/report/report.types";
import { fetchTransactionData, useTotalCollectionReport } from "../features/report/useReport";
import type { ReceiptData } from "../components/receipt/generateReceiptHTML";

import { printReceipt } from "../components/receipt/printReceipt";

function formatINR(amount: number): string {
  return "₹" + amount.toLocaleString("en-IN");
}

interface MetricCardProps {
  label: string;
  value: string;
  icon: React.ReactNode;
  iconBg: string;
}

function MetricCard({ label, value, icon, iconBg }: MetricCardProps) {
  return (
    <div className="flex items-center justify-between bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
      <div>
        <p className="text-sm text-gray-500 mb-1">{label}</p>
        <p className="text-2xl font-semibold text-gray-900 tabular-nums">
          {value}
        </p>
      </div>
      <div
        className={`w-12 h-12 rounded-xl flex items-center justify-center ${iconBg}`}
      >
        {icon}
      </div>
    </div>
  );
}

function SkeletonRow() {
  return (
    <tr className="border-b border-gray-100">
      {Array.from({ length: 8 }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <div className="h-4 bg-gray-100 rounded animate-pulse" />
        </td>
      ))}
    </tr>
  );
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}

function ChartTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-md px-3 py-2 text-sm">
      <p className="text-gray-500 mb-0.5">{label}</p>
      <p className="font-semibold text-gray-900 tabular-nums">
        {formatINR(payload[0].value)}
      </p>
    </div>
  );
}

const PERIODS: { label: string; value: ReportPeriod }[] = [
  { label: "Today", value: "today" },
  { label: "This Month", value: "thisMonth" },
  { label: "Custom", value: "custom" },
];

// ✅ BAHAR declare kiya — fix for "Cannot create components during render"

// ── Main Component ────────────────────────────────────────────────────────────

export default function TotalCollectionReport() {
  const [period, setPeriod] = useState<ReportPeriod>("thisMonth");
  const [classFilter, setClassFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");


    const handlePrint = async (id:string) => {

      const transaction=await fetchTransactionData(id);
      const receiptSummary = transaction.receiptSummary
      const remainingBalance =
        receiptSummary?.remainingAfterPayment ?? transaction?.remainingAmount ?? 0
      const discountApplied = receiptSummary?.discountApplied ?? transaction.discountAmount ?? 0
      const amountSettled =
        receiptSummary?.amountSettled ?? transaction.amountAllocated + discountApplied
      const balanceBeforePayment =
        receiptSummary?.remainingBeforePayment ?? amountSettled + remainingBalance
      const totalFee = receiptSummary?.totalFee ?? balanceBeforePayment

    const data: ReceiptData = {
      // School Info — abhi hardcode, baad mein Settings se
      schoolName: 'Akshara Public School',
      schoolLocation: 'Kavadimatti',
      schoolPhone: '8970849999',
      schoolEmail: 'aksharapublicschool@gmail.com',
      schoolWebsite: 'aksharapublicschool.in',
      schoolLogoUrl: '/logo.png',          // apna logo path
      sessionTitle: 'School Fee 26-27',
  
      // Student
      receiptNumber: transaction.receiptNumber,
      paymentMode: transaction.paymentMode,
      classSection:
        transaction.studentId?.className || transaction.studentId?.section
          ? `${transaction.studentId?.className ?? ''} ${transaction.studentId?.section ?? ''}`.trim()
          : 'N/A',
      studentName: transaction.studentId?.fullName,
      fatherName: transaction.studentId?.parentName || 'N/A',
      paymentDate: transaction?.paymentDate,
  
      feeBreakdown: [
        ...(transaction.allocations?.filter((allocation) => allocation.allocatedAmount > 0).map((allocation) => {
          if (allocation.allocationHead === 'LAST_YEAR_BALANCE') {
            return { label: 'Last Year Balance', amount: allocation.allocatedAmount }
          }

          const component = allocation.assignmentComponentId
          const label =
            !component
              ? 'Fee Component'
              : typeof component === 'string'
              ? 'Fee Component'
              : component.componentName ||
                (typeof component.feeComponentId === 'object'
                  ? component.feeComponentId.name
                  : '') ||
                'Fee Component'
  
          return { label, amount: allocation.allocatedAmount }
        }) ?? []),
      ],
      totalFee,
      lastYearBalance: receiptSummary?.lastYearBalance ?? 0,
      remainingBeforePayment: balanceBeforePayment,
      discountApplied,
      amountSettled,
      amountPaid: transaction.amountReceived,
      remainingBalance: remainingBalance,
  
      // Transaction ref
      transactionRef: transaction?.transactionId || transaction?.referenceNumber || '—',
    }

    
  
    printReceipt(data)
  }

  
  const params: ReportFilterParams = {
    period,
    ...(classFilter ? { classId: classFilter } : {}),
    ...(period === "custom" && fromDate ? { fromDate } : {}),
    ...(period === "custom" && toDate ? { toDate } : {}),
  };

  const { loading, error, summary, reload } = useTotalCollectionReport(params);

  const ps = summary?.paymentSummary;
  const chartData = summary?.collectionOverview ?? [];
  const transactions = summary?.recentTransactions ?? [];
  const avgPaymentValue =
    ps && ps.totalTransactions > 0
      ? Math.round(ps.totalCollectedAmount / ps.totalTransactions)
      : 0;

      console.log(summary);

  return (
    <div className="flex flex-col gap-6 p-6 max-w-[1200px] mx-auto w-full">
      {/* Period Tabs */}
      <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1 w-fit">
        <svg
          className="w-5 h-5 ml-1 text-gray-400"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
        {PERIODS.map((p) => (
          <button
            key={p.value}
            onClick={() => setPeriod(p.value)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
              period === p.value
                ? "bg-blue-600 text-white shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Custom Date Range */}
      {period === "custom" && (
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
              From
            </label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
              To
            </label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      )}

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard
          label="Total Collection"
          value={loading ? "—" : formatINR(ps?.totalCollectedAmount ?? 0)}
          icon={<span className="text-green-600 font-bold text-lg">₹</span>}
          iconBg="bg-green-50"
        />
        <MetricCard
          label="Number of Transactions"
          value={loading ? "—" : String(ps?.totalTransactions ?? 0)}
          icon={<BarChart2 className="w-5 h-5 text-blue-500" />}
          iconBg="bg-blue-50"
        />
        <MetricCard
          label="Average Payment Value"
          value={loading ? "—" : formatINR(avgPaymentValue)}
          icon={<TrendingUp className="w-5 h-5 text-purple-500" />}
          iconBg="bg-purple-50"
        />
      </div>

      {/* Chart */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        <h2 className="text-base font-semibold text-gray-800 mb-4">
          Collection Trend
        </h2>
        {loading ? (
          <div className="h-56 flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : chartData.length === 0 ? (
          <div className="h-56 flex flex-col items-center justify-center text-gray-400 gap-2">
            <BarChart2 className="w-10 h-10" />
            <p className="text-sm">No collection data for this period</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart
              data={chartData}
              barSize={40}
              margin={{ top: 4, right: 8, left: 8, bottom: 4 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#f0f0f0"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 12, fill: "#6b7280" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: "#6b7280" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => `${v / 1000}k`}
              />
              <Tooltip
                content={<ChartTooltip />}
                cursor={{ fill: "#f3f4f6" }}
              />
              <Bar dataKey="amount" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
              Class
            </label>
            <input
              type="text"
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              placeholder="Filter by class ID..."
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
              Payment Mode
            </label>
            <select className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
              <option value="">All Modes</option>
              <option value="CASH">Cash</option>
              <option value="UPI">UPI</option>
              <option value="CHEQUE">Cheque</option>
              <option value="CARD">Card</option>
              <option value="BANK_TRANSFER">Bank Transfer</option>
            </select>
          </div>
        </div>
      </div>

      {/* Error */}
      {error !== null && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {error}
          <button
            onClick={reload}
            className="ml-auto underline hover:text-red-800"
          >
            Retry
          </button>
        </div>
      )}

      {/* Transactions Table */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                {[
                  "Date",
                  "Student Name",
                  "Parent Name",
                  "Parent Contact",
                  "Class",
                  "Amount Paid",
                  "Payment Mode",
                  "Receipt ID",
                ].map((col) => (
                  <th
                    key={col}
                    className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading &&
                Array.from({ length: 5 }).map((_, i) => (
                  <SkeletonRow key={i} />
                ))}

              {!loading && transactions.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-16 text-center">
                    <div className="flex flex-col items-center gap-2 text-gray-400">
                      <CreditCard className="w-10 h-10" />
                      <p className="text-base font-medium text-gray-500">
                        No transactions found
                      </p>
                      <p className="text-sm">
                        No payments recorded for this period
                      </p>
                    </div>
                  </td>
                </tr>
              )}

              {!loading &&
                transactions.map((txn, idx) => (
                  <tr
                    key={txn.id}
                    className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${idx % 2 === 0 ? "bg-white" : "bg-gray-50/30"}`}
                  >
                    <td className="px-4 py-3 text-gray-600 tabular-nums whitespace-nowrap">
                      {txn.paidAtLabel}
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap">
                      {txn.studentName}
                    </td>
                    <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                      {txn.parentName || "—"}
                    </td>
                    <td className="px-4 py-3 text-gray-600 tabular-nums whitespace-nowrap">
                      {txn.parentContact || "—"}
                    </td>
                    <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                      {txn?.className || "—"}
                    </td>
                    <td className="px-4 py-3 font-semibold text-gray-900 tabular-nums whitespace-nowrap">
                      {formatINR(txn.amount)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                        {txn.paymentMode}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-blue-600 font-medium tabular-nums whitespace-nowrap">
                      
                      <button onClick={() => handlePrint(txn.id)}  className="ml-2 text-blue-500 hover:text-blue-700 cursor-pointer">
                        {txn.id.slice(-6).toUpperCase()}
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
