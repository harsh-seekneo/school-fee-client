import {
  ArrowLeft,
  BadgePercent,
  Calendar,
  CreditCard,
  IndianRupee,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Tag,
  User,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import DashboardLayout from '../components/layout/DashboardLayout'

export default function ViewStudentPage() {
  return (
    <DashboardLayout title="" subtitle="">
      <div className="mx-auto max-w-[1180px] space-y-4">
        <Link
          to="/students"
          className="inline-flex items-center gap-2 text-[11px] font-medium text-[#6b7280] transition hover:text-[#111827]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Students
        </Link>

        <div className="rounded-xl border border-[#e8e8ee] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#7c5cff] text-[13px] font-semibold text-white">
                AS
              </div>

              <div>
                <h1 className="text-[28px] font-semibold tracking-[-0.02em] text-[#111827]">
                  Aarav Sharma
                </h1>
                <p className="mt-1 text-[12px] text-[#6b7280]">
                  Student ID: STU001
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="rounded-full bg-[#eef2ff] px-2.5 py-1 text-[10px] font-medium text-[#4f46e5]">
                    Class 10
                  </span>
                  <span className="rounded-full bg-[#eff6ff] px-2.5 py-1 text-[10px] font-medium text-[#2563eb]">
                    Section A
                  </span>
                  <span className="rounded-full bg-[#ecfdf3] px-2.5 py-1 text-[10px] font-medium text-[#16a34a]">
                    Fees Paid
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                to="/students/edit/1"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-[#e5e7eb] bg-white px-4 text-[12px] font-medium text-[#374151] shadow-sm"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit Student
              </Link>

              <button className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-[#e5e7eb] bg-white px-4 text-[12px] font-medium text-[#374151] shadow-sm">
                <IndianRupee className="h-3.5 w-3.5" />
                Add Discount
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.55fr_0.75fr]">
          <div className="space-y-4">
            <div className="rounded-xl border border-[#e8e8ee] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
              <div className="flex items-center gap-2 border-b border-[#f0f1f4] px-4 py-3">
                <User className="h-3.5 w-3.5 text-[#6b7280]" />
                <h2 className="text-[14px] font-semibold text-[#111827]">
                  Student Information
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-x-10 gap-y-6 p-4 md:grid-cols-2">
                <div>
                  <p className="text-[11px] text-[#9ca3af]">Full Name</p>
                  <p className="mt-1 text-[12px] font-medium text-[#111827]">
                    Aarav Sharma
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#9ca3af]">Student ID</p>
                  <p className="mt-1 text-[12px] font-medium text-[#111827]">
                    STU001
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#9ca3af]">Date of Birth</p>
                  <p className="mt-1 text-[12px] font-medium text-[#111827]">
                    15 May 2010
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#9ca3af]">Admission Date</p>
                  <p className="mt-1 text-[12px] font-medium text-[#111827]">
                    01 April 2020
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#9ca3af]">Class</p>
                  <p className="mt-1 text-[12px] font-medium text-[#111827]">
                    Class 10
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#9ca3af]">Section</p>
                  <p className="mt-1 text-[12px] font-medium text-[#111827]">
                    Section A
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#9ca3af]">Transport</p>
                  <p className="mt-1 text-[12px] font-medium text-[#111827]">
                    T3
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#e8e8ee] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
              <div className="flex items-center gap-2 border-b border-[#f0f1f4] px-4 py-3">
                <Phone className="h-3.5 w-3.5 text-[#6b7280]" />
                <h2 className="text-[14px] font-semibold text-[#111827]">
                  Parent/Guardian Details
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-x-10 gap-y-6 p-4 md:grid-cols-2">
                <div>
                  <p className="text-[11px] text-[#9ca3af]">
                    Parent/Guardian Name
                  </p>
                  <p className="mt-1 text-[12px] font-medium text-[#111827]">
                    Mr. Rajesh Sharma
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#9ca3af]">Primary Contact</p>
                  <p className="mt-1 text-[12px] font-medium text-[#111827]">
                    +91 98765 43210
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#9ca3af]">Mothers Name</p>
                  <p className="mt-1 text-[12px] font-medium text-[#111827]">
                    Mrs. Neha Sharma
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#9ca3af]">Alternate Contact</p>
                  <p className="mt-1 text-[12px] font-medium text-[#111827]">
                    +91 98765 43299
                  </p>
                </div>
                <div className="md:col-span-2">
                  <p className="flex items-center gap-2 text-[11px] text-[#9ca3af]">
                    <MapPin className="h-3.5 w-3.5" />
                    Address
                  </p>
                  <p className="mt-1 text-[12px] font-medium text-[#111827]">
                    123 Main Street, Apartment 4B, Green Park Colony, Mumbai,
                    Maharashtra - 400001
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="rounded-xl border border-[#e8e8ee] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
              <div className="border-b border-[#f0f1f4] px-4 py-3">
                <h2 className="text-[14px] font-semibold text-[#111827]">
                  Fee Summary
                </h2>
              </div>

              <div className="space-y-5 p-4">
                <div>
                  <p className="text-[11px] text-[#9ca3af]">Last Year Balance</p>
                  <p className="mt-1 text-[15px] font-semibold text-[#111827]">
                    ₹0
                  </p>
                </div>

                <div>
                  <p className="text-[11px] text-[#9ca3af]">
                    Total Annual Fee
                  </p>
                  <p className="mt-1 text-[28px] font-semibold leading-none tracking-[-0.02em] text-[#111827]">
                    ₹50,000
                  </p>
                </div>

                <div>
                  <p className="text-[11px] text-[#9ca3af]">
                    Discount Applied (15% Discount)
                  </p>
                  <p className="mt-1 text-[15px] font-semibold text-[#111827]">
                    ₹4,500
                  </p>
                </div>

                <div>
                  <p className="text-[11px] text-[#9ca3af]">Paid Amount</p>
                  <p className="mt-1 text-[15px] font-semibold text-[#16a34a]">
                    ₹45,000
                  </p>
                </div>

                <div className="rounded-lg border border-[#d1fae5] bg-[#f0fdf4] p-3">
                  <p className="text-[11px] text-[#16a34a]">Pending Amount</p>
                  <p className="mt-1 text-[20px] font-semibold text-[#16a34a]">
                    ₹0
                  </p>
                  <p className="mt-1 text-[10px] text-[#16a34a]">
                    All fees paid for this year
                  </p>
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between text-[11px] text-[#6b7280]">
                    <span>Payment Progress</span>
                    <span>100%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#e5e7eb]">
                    <div className="h-2 w-full rounded-full bg-[#2f66e0]" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#e8e8ee] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <div className="flex items-center gap-2 border-b border-[#f0f1f4] px-4 py-3">
            <CreditCard className="h-3.5 w-3.5 text-[#6b7280]" />
            <h2 className="text-[14px] font-semibold text-[#111827]">
              Payment History
            </h2>
          </div>

          <div className="overflow-x-auto p-4">
            <table className="min-w-full text-left">
              <thead>
                <tr className="border-b border-[#eef0f4] bg-[#fcfcfd] text-[11px] text-[#6b7280]">
                  <th className="px-3 py-3 font-medium">Date</th>
                  <th className="px-3 py-3 font-medium">Amount Paid</th>
                  <th className="px-3 py-3 font-medium">Mode</th>
                  <th className="px-3 py-3 font-medium">Receipt ID</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['15 Mar 2026', '₹15,000', 'Online Transfer', 'RCP/2026-0316'],
                  ['10 Jan 2026', '₹15,000', 'Credit Card', 'RCP/2026-0110'],
                  ['05 Oct 2025', '₹10,000', 'Cash', 'RCP/2025-1006'],
                  ['01 Jul 2025', '₹10,000', 'Cheque', 'RCP/2025-0701'],
                ].map((row) => (
                  <tr
                    key={row[3]}
                    className="border-b border-[#f3f4f6] text-[12px] text-[#111827] last:border-b-0"
                  >
                    <td className="px-3 py-3">{row[0]}</td>
                    <td className="px-3 py-3 font-medium">{row[1]}</td>
                    <td className="px-3 py-3">{row[2]}</td>
                    <td className="px-3 py-3 text-[#3b82f6]">{row[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border border-[#e8e8ee] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <div className="flex items-center gap-2 border-b border-[#f0f1f4] px-4 py-3">
            <BadgePercent className="h-3.5 w-3.5 text-[#6b7280]" />
            <h2 className="text-[14px] font-semibold text-[#111827]">
              Discounts
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 p-4 md:grid-cols-2">
            <div>
              <p className="text-[11px] text-[#9ca3af]">Applied To</p>
              <div className="mt-1 flex items-center gap-2">
                <span className="text-[12px] font-semibold text-[#111827]">
                  Class 10
                </span>
                <span className="rounded bg-[#eef2ff] px-2 py-0.5 text-[10px] font-medium text-[#4f46e5]">
                  1 Class
                </span>
              </div>
            </div>

            <div>
              <p className="text-[11px] text-[#9ca3af]">Discount Type & Value</p>
              <p className="mt-1 text-[12px] font-semibold text-[#111827]">
                15% <span className="font-normal text-[#6b7280]">Percentage</span>
              </p>
            </div>

            <div>
              <p className="flex items-center gap-2 text-[11px] text-[#9ca3af]">
                <Calendar className="h-3.5 w-3.5" />
                Applied Date
              </p>
              <p className="mt-1 text-[12px] font-semibold text-[#111827]">
                15 March 2026
              </p>
            </div>

            <div>
              <p className="text-[11px] text-[#9ca3af]">Applied By</p>
              <p className="mt-1 text-[12px] font-semibold text-[#111827]">
                Admin
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#e8e8ee] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <div className="flex items-center gap-2 border-b border-[#f0f1f4] px-4 py-3">
            <Tag className="h-3.5 w-3.5 text-[#6b7280]" />
            <h2 className="text-[14px] font-semibold text-[#111827]">
              Components Added
            </h2>
          </div>

          <div className="space-y-3 p-4">
            <div className="flex items-center justify-between rounded-lg border border-[#eef0f4] bg-[#fbfbfc] px-4 py-3">
              <div>
                <p className="text-[12px] font-medium text-[#111827]">
                  Uniform
                </p>
              </div>
              <p className="text-[12px] font-semibold text-[#111827]">₹3,000</p>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-[#eef0f4] bg-[#fbfbfc] px-4 py-3">
              <div>
                <p className="text-[12px] font-medium text-[#111827]">
                  Sports Fee
                </p>
                <p className="mt-1 text-[10px] text-[#9ca3af]">
                  Sports facilities
                </p>
              </div>
              <div className="text-right">
                <p className="text-[12px] font-semibold text-[#111827]">₹3,000</p>
                <p className="mt-1 text-[10px] text-[#9ca3af]">Yearly</p>
              </div>
            </div>

            <button className="inline-flex items-center gap-2 rounded-md border border-dashed border-[#d1d5db] px-3 py-2 text-[11px] font-medium text-[#6b7280] hover:bg-[#fafafa]">
              <Plus className="h-3.5 w-3.5" />
              Add Component
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}