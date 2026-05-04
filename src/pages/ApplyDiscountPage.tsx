import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Check, Users, User } from "lucide-react";
import type {
  WizardFormState,
  WizardStep1State,
  WizardStep2State,
} from "../features/discount/discount.types";
import {
  useApplyDiscount,
  useCreateDiscount,
} from "../features/discount/useDiscounts";
import type { IClass, IStudent, IStudentFeeAssignment } from "../features/discount/models";
import {
  useClassList,
  useCurrentSession,
  useStudentList,
} from "../features/discount/useStudentsAndClasses";
import { fetchAssignmentByStudentId, updateDiscount, type ApiResponse } from "../features/discount/discount.api";
import DashboardLayout from "../components/layout/DashboardLayout";
import axiosInstance from "../services/axiosInstance";


// ─────────────────────────────────────────────────────────────────
// STEPPER
// ─────────────────────────────────────────────────────────────────
interface StepperProps {
  currentStep: 1 | 2 | 3;
}

function Stepper({ currentStep }: StepperProps) {
  const steps: { number: 1 | 2 | 3; label: string }[] = [
    { number: 1, label: "Select Target" },
    { number: 2, label: "Discount Details" },
    { number: 3, label: "Preview" },
  ];

  return (
    <div className="flex items-center justify-center gap-0 mb-8">
      {steps.map((step, index) => {
        const isDone = currentStep > step.number;
        const isActive = currentStep === step.number;

        return (
          <div key={step.number} className="flex items-center">
            <div className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-colors ${
                  isDone
                    ? "bg-blue-600 text-white"
                    : isActive
                      ? "bg-blue-600 text-white"
                      : "bg-gray-200 text-gray-400"
                }`}
              >
                {isDone ? <Check size={14} /> : step.number}
              </div>
              <span
                className={`text-sm font-medium ${
                  isActive ? "text-gray-900" : "text-gray-400"
                }`}
              >
                {step.label}
              </span>
            </div>

            {index < steps.length - 1 && (
              <div
                className={`w-16 h-px mx-3 ${
                  currentStep > step.number ? "bg-blue-600" : "bg-gray-200"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}


// ─────────────────────────────────────────────────────────────────
// STEP 1 — SELECT TARGET
// ─────────────────────────────────────────────────────────────────
interface Step1Props {
  data: WizardStep1State;
  onChange: (data: WizardStep1State) => void;
  academicSessionId: string;
  onClassesLoaded: (classes: IClass[]) => void;
  onStudentsLoaded: (students: IStudent[]) => void;
  prefilledStudentId?: string | null; // ✅
}

function Step1SelectTarget({
  data,
  onChange,
  academicSessionId,
  onClassesLoaded,
  onStudentsLoaded,
  prefilledStudentId,
}: Step1Props) {
  const [studentSearch, setStudentSearch] = useState("");
  const [genderFilter, setGenderFilter] = useState("");
  const [classFilter, setClassFilter] = useState("");

  const { classes, isLoading: classesLoading } = useClassList(academicSessionId);
  const { students, isLoading: studentsLoading } = useStudentList({
    academicSessionId,
    classId: classFilter || undefined,
    gender: genderFilter || undefined,
    search: studentSearch || undefined,
    limit: 100,
  });

  // ✅ Prefilled student top pe pin karo
  const sortedStudents = useMemo(() => {
    if (!prefilledStudentId) return students;
    const pinned = students.find((s) => s._id === prefilledStudentId);
    const rest = students.filter((s) => s._id !== prefilledStudentId);
    return pinned ? [pinned, ...rest] : students;
  }, [students, prefilledStudentId]);

  useEffect(() => {
    if (classes.length > 0) onClassesLoaded(classes);
  }, [classes]);

  useEffect(() => {
    if (students.length > 0) onStudentsLoaded(students);
  }, [students]);

  // ✅ Students load hone ke baad prefilled student ka grossAmount auto-fetch karo
  useEffect(() => {
    if (
      prefilledStudentId &&
      students.length > 0 &&
      data.studentIds[0] === prefilledStudentId &&
      data.grossAmount === 0
    ) {
      fetchAssignmentByStudentId(prefilledStudentId, academicSessionId)
        .then((assignment) => {
          onChange({ ...data, grossAmount: assignment?.grossAmount ?? 0 });
        })
        .catch(() => {
          // silent fail — Step3 graceful fallback handle karega
        });
    }
  }, [students]); // students load hone ke baad ek baar chalega

  async function toggleStudentId(id: string) {
    const alreadySelected = data.studentIds[0] === id;

    if (alreadySelected) {
      onChange({ ...data, studentIds: [], grossAmount: 0 });
      return;
    }

    try {
      const assignment = await fetchAssignmentByStudentId(id, academicSessionId);
      onChange({
        ...data,
        studentIds: [id],
        grossAmount: assignment?.grossAmount ?? 0,
      });
    } catch {
      onChange({ ...data, studentIds: [id], grossAmount: 0 });
    }
  }

  return (
    <div className="space-y-4">
      {/* Target Mode */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-3">
        <h2 className="text-base font-semibold text-gray-900">Select Target</h2>

        <button
          type="button"
          onClick={() =>
            onChange({ ...data, targetMode: "CLASS", studentIds: [] })
          }
          className={`w-full flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-colors ${
            data.targetMode === "CLASS"
              ? "border-blue-500 bg-blue-50"
              : "border-gray-100 hover:border-gray-200 bg-white"
          }`}
        >
          <Users
            size={18}
            className={
              data.targetMode === "CLASS"
                ? "text-blue-500 mt-0.5"
                : "text-gray-400 mt-0.5"
            }
          />
          <div>
            <p
              className={`text-sm font-semibold ${data.targetMode === "CLASS" ? "text-blue-700" : "text-gray-800"}`}
            >
              Apply to Class
            </p>
            <p className="text-xs text-gray-400 mt-0.5">
              Apply discount to all students in a specific class
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() =>
            onChange({ ...data, targetMode: "STUDENT", classId: "" })
          }
          className={`w-full flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-colors ${
            data.targetMode === "STUDENT"
              ? "border-blue-500 bg-blue-50"
              : "border-gray-100 hover:border-gray-200 bg-white"
          }`}
        >
          <User
            size={18}
            className={
              data.targetMode === "STUDENT"
                ? "text-blue-500 mt-0.5"
                : "text-gray-400 mt-0.5"
            }
          />
          <div>
            <p
              className={`text-sm font-semibold ${data.targetMode === "STUDENT" ? "text-blue-700" : "text-gray-800"}`}
            >
              Apply to Students
            </p>
            <p className="text-xs text-gray-400 mt-0.5">
              Select specific students to apply discount
            </p>
          </div>
        </button>
      </div>

      {/* Class Selector */}
      {data.targetMode === "CLASS" && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-3">
          <h2 className="text-base font-semibold text-gray-900">
            Select Class
          </h2>
          {classesLoading ? (
            <div className="h-10 bg-gray-100 rounded-lg animate-pulse" />
          ) : (
            <select
              value={data.classId}
              onChange={async (e) => {
                const selectedClassId = e.target.value;

                if (!selectedClassId) {
                  onChange({ ...data, classId: "", grossAmount: 0 });
                  return;
                }

                try {
                  const res = await axiosInstance.get<
                    ApiResponse<IStudentFeeAssignment[]>
                  >("/student-fee-assignments", {
                    params: {
                      classId: selectedClassId,
                      academicSessionId,
                      limit: "1",
                    },
                  });
                  const items = res.data.data;
                  const gross =
                    Array.isArray(items) && items.length > 0
                      ? items[0].grossAmount
                      : 0;

                  onChange({
                    ...data,
                    classId: selectedClassId,
                    grossAmount: gross,
                  });
                } catch {
                  onChange({
                    ...data,
                    classId: selectedClassId,
                    grossAmount: 0,
                  });
                }
              }}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select a class</option>
              {classes.map((cls) => (
                <option key={cls._id} value={cls._id}>
                  {cls.name}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {/* Student Selector */}
      {data.targetMode === "STUDENT" && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-4">
          <h2 className="text-base font-semibold text-gray-900">
            Select Students
          </h2>

          <div className="grid grid-cols-3 gap-3">
            <input
              type="text"
              placeholder="Search name or ID"
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm placeholder:text-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Class</option>
              {classes.map((cls) => (
                <option key={cls._id} value={cls._id}>
                  {cls.name}
                </option>
              ))}
            </select>

            <select
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Gender</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          {studentsLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="h-10 bg-gray-50 rounded animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto border border-gray-100 rounded-lg">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50">
                    <th className="py-3 px-3 w-10" />
                    <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide py-3 px-3">
                      Name
                    </th>
                    <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide py-3 px-3">
                      Class
                    </th>
                    <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide py-3 px-3">
                      Gender
                    </th>
                    <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide py-3 px-3">
                      Batch
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {/* ✅ sortedStudents use ho raha hai — prefilled student top pe */}
                  {sortedStudents.map((student) => (
                    <tr
                      key={student._id}
                      onClick={() => toggleStudentId(student._id)}
                      className={`cursor-pointer hover:bg-gray-50 transition-colors ${
                        data.studentIds.includes(student._id)
                          ? "bg-blue-50"
                          : ""
                      } ${
                        student._id === prefilledStudentId &&
                        !data.studentIds.includes(student._id)
                          ? "ring-1 ring-inset ring-blue-100"
                          : ""
                      }`}
                    >
                      <td className="py-3 px-3">
                        <input
                          type="checkbox"
                          checked={data.studentIds.includes(student._id)}
                          onChange={() => toggleStudentId(student._id)}
                          onClick={(e) => e.stopPropagation()}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                      </td>
                      <td className="py-3 px-3 font-medium text-gray-800">
                        {student.fullName}
                      </td>
                      <td className="py-3 px-3 text-gray-500">
                        {student.className} - {student.section}
                      </td>
                      <td className="py-3 px-3 text-gray-500">
                        {student.gender === "MALE"
                          ? "Male"
                          : student.gender === "FEMALE"
                            ? "Female"
                            : "Other"}
                      </td>
                      <td className="py-3 px-3 text-gray-500">
                        {student.batchYear}
                      </td>
                    </tr>
                  ))}

                  {sortedStudents.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-8 text-center text-sm text-gray-400"
                      >
                        No students found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {data.studentIds.length > 0 && (
            <p className="text-xs text-blue-600 font-medium">
              1 student selected
            </p>
          )}
        </div>
      )}
    </div>
  );
}


// ─────────────────────────────────────────────────────────────────
// STEP 2 — DISCOUNT DETAILS
// ─────────────────────────────────────────────────────────────────
interface Step2Props {
  data: WizardStep2State;
  onChange: (data: WizardStep2State) => void;
}

function Step2DiscountDetails({ data, onChange }: Step2Props) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 space-y-6">
      <h2 className="text-base font-semibold text-gray-900">Discount Details</h2>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-gray-700">
          Discount Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          placeholder="e.g., Merit Scholarship, Sibling Discount"
          value={data.name}
          onChange={(e) => onChange({ ...data, name: e.target.value })}
          className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-700 placeholder:text-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-gray-700">
          Discount Type <span className="text-red-500">*</span>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onChange({ ...data, discountType: "FLAT" })}
            className={`flex items-center justify-center gap-2 py-3 rounded-xl border-2 text-sm font-medium transition-colors ${
              data.discountType === "FLAT"
                ? "border-blue-500 bg-blue-50 text-blue-700"
                : "border-gray-200 text-gray-500 hover:border-gray-300"
            }`}
          >
            <span>₹</span> Fixed Amount (₹)
          </button>
          <button
            type="button"
            onClick={() => onChange({ ...data, discountType: "PERCENTAGE" })}
            className={`flex items-center justify-center gap-2 py-3 rounded-xl border-2 text-sm font-medium transition-colors ${
              data.discountType === "PERCENTAGE"
                ? "border-blue-500 bg-blue-50 text-blue-700"
                : "border-gray-200 text-gray-500 hover:border-gray-300"
            }`}
          >
            <span>%</span> Percentage (%)
          </button>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-gray-700">
          Discount Value <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
            {data.discountType === "PERCENTAGE" ? "%" : "₹"}
          </span>
          <input
            type="number"
            min={0}
            max={data.discountType === "PERCENTAGE" ? 100 : undefined}
            step="0.01"
            placeholder="0.00"
            value={data.value === 0 ? "" : data.value}
            onChange={(e) =>
              onChange({ ...data, value: parseFloat(e.target.value) || 0 })
            }
            className="w-full border border-gray-200 rounded-lg pl-8 pr-4 py-2.5 text-sm text-gray-700 placeholder:text-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-gray-700">
          Remark{" "}
          <span className="text-gray-400 font-normal">(Optional)</span>
        </label>
        <textarea
          rows={4}
          placeholder="Brief reason or description for this discount..."
          value={data.remark}
          onChange={(e) => onChange({ ...data, remark: e.target.value })}
          className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-700 placeholder:text-gray-300 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>
    </div>
  );
}


// ─────────────────────────────────────────────────────────────────
// STEP 3 — PREVIEW & CONFIRM
// ─────────────────────────────────────────────────────────────────
function formatCurrency(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

interface Step3Props {
  step1: WizardStep1State;
  step2: WizardStep2State;
  classes: IClass[];
  students: IStudent[];
}

function Step3Preview({ step1, step2, classes, students }: Step3Props) {
  const grossAmount = step1.grossAmount;

  let discountAmount = 0;
  if (step2.discountType === "PERCENTAGE") {
    discountAmount = Number(((grossAmount * step2.value) / 100).toFixed(2));
  } else {
    discountAmount = step2.value;
  }

  discountAmount = Math.min(discountAmount, grossAmount);
  const finalFee = grossAmount - discountAmount;

  const appliedToLabel = () => {
    if (step1.targetMode === "CLASS") {
      const cls = classes.find((c) => c._id === step1.classId);
      return cls ? cls.name : "—";
    }
    const student = students.find((s) => s._id === step1.studentIds[0]);
    return student ? student.fullName : "—";
  };

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 space-y-5">
      <h2 className="text-base font-semibold text-gray-900">Preview & Confirm</h2>

      <div className="divide-y divide-gray-50">
        <div className="flex items-center justify-between py-3">
          <span className="text-sm text-gray-500">Discount Name:</span>
          <span className="text-sm font-semibold text-gray-900">{step2.name || "—"}</span>
        </div>

        <div className="flex items-center justify-between py-3">
          <span className="text-sm text-gray-500">Applied To:</span>
          <span className="text-sm font-semibold text-gray-900">
            {appliedToLabel()}
          </span>
        </div>

        <div className="flex items-center justify-between py-3">
          <span className="text-sm text-gray-500">Discount Type:</span>
          <span className="text-sm font-semibold text-gray-900">
            {step2.discountType === "PERCENTAGE" ? "Percentage" : "Fixed Amount"}
          </span>
        </div>

        {step2.remark && (
          <div className="py-3">
            <span className="text-sm text-gray-500 block mb-1">Remark:</span>
            <span className="text-sm text-gray-700 bg-gray-50 rounded-lg px-3 py-2 block">
              {step2.remark}
            </span>
          </div>
        )}
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-gray-900">Financial Impact</h3>

        {grossAmount === 0 ? (
          <div className="bg-yellow-50 border border-yellow-100 rounded-lg px-4 py-3 text-sm text-yellow-600">
            Fee amount could not be loaded. Discount will still be applied correctly.
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-gray-500">Total Fee</span>
              <span className="text-sm font-semibold text-gray-900">
                {formatCurrency(grossAmount)}
              </span>
            </div>

            <div className="bg-blue-50 rounded-lg px-4 py-3 flex items-center justify-between">
              <span className="text-sm text-blue-600 font-medium">Discount Applied</span>
              <span className="text-sm font-bold text-blue-600">
                - {formatCurrency(discountAmount)}
              </span>
            </div>

            <div className="bg-green-50 rounded-lg px-4 py-3 flex items-center justify-between">
              <span className="text-sm text-green-600 font-medium">
                Final Fee After Discount
              </span>
              <span className="text-lg font-bold text-green-600">
                {formatCurrency(finalFee)}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}


// ─────────────────────────────────────────────────────────────────
// STEP VALIDATION
// ─────────────────────────────────────────────────────────────────
function validateStep1(step1: WizardStep1State): string | null {
  if (step1.targetMode === "CLASS" && !step1.classId) {
    return "Please select a class";
  }
  if (step1.targetMode === "STUDENT" && step1.studentIds.length === 0) {
    return "Please select at least one student";
  }
  return null;
}

function validateStep2(step2: WizardStep2State): string | null {
  if (!step2.name.trim()) return "Discount name is required";
  if (!step2.value || step2.value <= 0) return "Discount value must be greater than 0";
  if (step2.discountType === "PERCENTAGE" && step2.value > 100) {
    return "Percentage cannot exceed 100";
  }
  return null;
}


// ─────────────────────────────────────────────────────────────────
// MAIN PAGE
// ─────────────────────────────────────────────────────────────────
function getInitialState(
  prefill?: WizardFormState,
  prefilledStudentId?: string | null
): WizardFormState {
  if (prefill) return prefill;
  return {
    step: 1,
    step1: {
      targetMode: prefilledStudentId ? "STUDENT" : "CLASS",
      classId: "",
      studentIds: prefilledStudentId ? [prefilledStudentId] : [],
      grossAmount: 0,
    },
    step2: {
      name: "",
      discountType: "PERCENTAGE",
      value: 0,
      remark: "",
    },
  };
}

interface ApplyDiscountPageProps {
  prefillData?: WizardFormState;
  onSuccess?: () => void;
  discountId?: string;
}

export default function ApplyDiscountPage({
  prefillData,
  onSuccess,
  discountId,
}: ApplyDiscountPageProps = {}) {
  const navigate = useNavigate();
  const location = useLocation();

  // ✅ Location state se studentId nikalo
  const prefilledStudentId =
    (location.state as { studentId?: string } | null)?.studentId ?? null;

  const isEditMode = !!discountId;
  const { session, isLoading: sessionLoading } = useCurrentSession();
  const sessionId = session?._id ?? "";

  const [form, setForm] = useState<WizardFormState>(() =>
    getInitialState(prefillData, prefilledStudentId)
  );
  const [error, setError] = useState<string | null>(null);

  const [availableClasses, setAvailableClasses] = useState<IClass[]>([]);
  const [availableStudents, setAvailableStudents] = useState<IStudent[]>([]);

  const createDiscountMutation = useCreateDiscount();
  const applyDiscountMutation = useApplyDiscount();

  const isSubmitting =
    createDiscountMutation.isPending || applyDiscountMutation.isPending;

  function goBack() {
    if (onSuccess) onSuccess();
    else navigate("/discounts");
  }

  if (sessionLoading) {
    return (
      <DashboardLayout
        title={isEditMode ? "Edit Discount" : "Apply Discount"}
        subtitle=""
      >
        <div className="p-6 flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center gap-3 text-gray-400">
            <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm">Loading session...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  function handleNext() {
    setError(null);

    if (form.step === 1) {
      const err = validateStep1(form.step1);
      if (err) {
        setError(err);
        return;
      }
      setForm((prev) => ({ ...prev, step: 2 }));
    } else if (form.step === 2) {
      const err = validateStep2(form.step2);
      if (err) {
        setError(err);
        return;
      }
      setForm((prev) => ({ ...prev, step: 3 }));
    }
  }

  function handleBack() {
    setError(null);
    if (form.step > 1) {
      setForm((prev) => ({
        ...prev,
        step: (prev.step - 1) as 1 | 2 | 3,
      }));
    }
  }

  async function handleApply() {
    setError(null);

    if (!sessionId) {
      setError("Academic session not found. Please refresh the page.");
      return;
    }

    try {
      if (isEditMode && discountId) {
        await updateDiscount(discountId, {
          name: form.step2.name.trim(),
          discountType: form.step2.discountType,
          value: form.step2.value,
          isActive: true,
          status: "ACTIVE",
          ...(form.step2.remark ? { remark: form.step2.remark.trim() } : {}),
        });
      } else {
        const created = await createDiscountMutation.mutateAsync({
          name: form.step2.name.trim(),
          academicSessionId: sessionId,
          targetType: form.step1.targetMode,
          classId:
            form.step1.targetMode === "CLASS" ? form.step1.classId : null,
          studentId:
            form.step1.targetMode === "STUDENT" &&
            form.step1.studentIds.length === 1
              ? form.step1.studentIds[0]
              : null,
          scopeType: "FULL_ASSIGNMENT",
          discountType: form.step2.discountType,
          value: form.step2.value,
          isActive: true,
          status: "ACTIVE",
        });

        const studentIds =
          form.step1.targetMode === "STUDENT" ? form.step1.studentIds : [];

        for (const studentId of studentIds) {
          const assignment = await fetchAssignmentByStudentId(
            studentId,
            sessionId
          );
          if (!assignment) continue;

          await applyDiscountMutation.mutateAsync({
            assignmentId: assignment._id,
            discountId: created._id,
            remarks: form.step2.remark.trim(),
          });
        }
      }

      goBack();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    }
  }

  return (
    <DashboardLayout
      title={isEditMode ? "Edit Discount" : "Apply Discount"}
      subtitle=""
    >
      <div className="p-6 max-w-3xl">
        <Stepper currentStep={form.step} />

        {form.step === 1 && (
          <Step1SelectTarget
            data={form.step1}
            onChange={(step1) => setForm((prev) => ({ ...prev, step1 }))}
            academicSessionId={sessionId}
            onClassesLoaded={setAvailableClasses}
            onStudentsLoaded={setAvailableStudents}
            prefilledStudentId={prefilledStudentId}
          />
        )}

        {form.step === 2 && (
          <Step2DiscountDetails
            data={form.step2}
            onChange={(step2) => setForm((prev) => ({ ...prev, step2 }))}
          />
        )}

        {form.step === 3 && (
          <Step3Preview
            step1={form.step1}
            step2={form.step2}
            classes={availableClasses}
            students={availableStudents}
          />
        )}

        {error && (
          <div className="mt-4 px-4 py-3 bg-red-50 border border-red-100 rounded-lg text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-4 flex items-center justify-end gap-3">
          {form.step > 1 && (
            <button
              onClick={handleBack}
              disabled={isSubmitting}
              className="px-5 py-2.5 text-sm font-medium border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Back
            </button>
          )}

          <button
            onClick={() => navigate("/discounts")}
            disabled={isSubmitting}
            className="px-5 py-2.5 text-sm font-medium border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>

          {form.step < 3 ? (
            <button
              onClick={handleNext}
              className="px-6 py-2.5 text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              Next
            </button>
          ) : (
            <button
              onClick={handleApply}
              disabled={isSubmitting}
              className="px-6 py-2.5 text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50"
            >
              {isSubmitting ? "Applying..." : "Apply Discount"}
            </button>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}