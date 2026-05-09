import { Controller } from "react-hook-form";
import StudentSectionCard from "./StudentSectionCard";
import type { UseStudentFormReturn } from "../../features/students/useStudentForm";

type StudentFormProps = UseStudentFormReturn & {
  onCancel: () => void;
  mode: "create" | "edit";
};

export default function StudentForm({
  control,
  register,
  handleSubmit,
  errors,
  isSubmitting,
  classOptions,
  sectionOptions,
  sessionOptions,
  classesLoading,
  sessionsLoading,
  generatedStudentId,
  generatedStudentIdLoading,
  submitForm,
  onCancel,
  mode,
}: StudentFormProps) {
  return (
    <form onSubmit={handleSubmit(submitForm)} className="space-y-5">
      <StudentSectionCard
        title="Student Information"
        description="Add the core student details used across fee assignment and reporting."
      >
        <Field label="Student Full Name" error={errors.fullName?.message}>
          <input
            {...register("fullName")}
            placeholder="Enter student's full name"
            className="input-style"
          />
        </Field>
        <div className="grid gap-4 md:grid-cols-2 mt-2">
          <Field label="Class" error={errors.classId?.message}>
            <Controller
              control={control}
              name="classId"
              render={({ field }) => (
                <select
                  {...field}
                  className="input-style"
                  disabled={classesLoading}
                >
                  <option value="">
                    {classesLoading ? "Loading classes..." : "Select class"}
                  </option>
                  {classOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              )}
            />
          </Field>

          {/* Section dropdown — driven by selected class */}
          <Field label="Section" error={errors.section?.message}>
            <Controller
              control={control}
              name="section"
              render={({ field }) => (
                <select
                  {...field}
                  className="input-style"
                  disabled={sectionOptions.length === 0}
                >
                  <option value="">
                    {sectionOptions.length === 0
                      ? "Select class first"
                      : "Select section"}
                  </option>
                  {sectionOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              )}
            />
          </Field>

          {mode === "edit" ? (
            <Field label="Student ID" error={errors.studentId?.message}>
              <input
                {...register("studentId")}
                className="input-style disabled:bg-[#f3f4f6] disabled:text-[#6b7280] disabled:cursor-not-allowed"
                readOnly
              />
              <p className="mt-1 text-[11px] text-[#9ca3af]">
                Student ID cannot be changed once created.
              </p>
            </Field>
          ) : (
            <Field label="Student ID" error={errors.studentId?.message}>
              <input
                {...register("studentId")}
                value={
                  generatedStudentIdLoading
                    ? "Generating..."
                    : generatedStudentId
                }
                readOnly
                className="input-style bg-[#f9fafb] text-[#4b5563] cursor-not-allowed"
              />
              <p className="mt-1 text-[11px] font-medium text-[#16a34a]">
                {generatedStudentId
                  ? "✓ ID auto-generated based on class"
                  : "⚠ Select a class to generate Student ID"}
              </p>
            </Field>
          )}

          <Field label="Date of Birth" error={errors.dateOfBirth?.message}>
            <input
              type="date"
              {...register("dateOfBirth")}
              className="input-style"
              max={new Date().toISOString().split("T")[0]}
            />
          </Field>

          <Field label="Gender" error={errors.gender?.message}>
            <Controller
              control={control}
              name="gender"
              render={({ field }) => (
                <select {...field} className="input-style">
                  <option value="">Select gender</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              )}
            />
          </Field>

          <Field
            label="Last Year Balance"
            error={errors.lastYearBalance?.message}
          >
            <input
              {...register("lastYearBalance")}
              placeholder="Put 0 if NA"
              className="input-style"
            />
          </Field>

          <Field label="Admission Date" error={errors.admissionDate?.message}>
            <input
              type="date"
              {...register("admissionDate")}
              className="input-style"
            />
          </Field>

          <Field
            label="Select Batch Year"
            error={errors.academicSessionId?.message}
          >
            <Controller
              control={control}
              name="academicSessionId"
              render={({ field }) => (
                <select {...field} className="input-style">
                  <option value="">
                    {sessionsLoading ? "Loading..." : "Select session"}
                  </option>
                  {sessionOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              )}
            />
          </Field>
        </div>
      </StudentSectionCard>

      <StudentSectionCard
        title="Parent / Guardian Information"
        description="Contact and address details for communication and fee follow-ups."
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Field
            label="Parent/Guardian Name"
            error={errors.parentName?.message}
          >
            <input
              {...register("parentName")}
              placeholder="Enter parent or guardian name"
              className="input-style"
            />
          </Field>

          <Field label="Parent Contact" error={errors.parentContact?.message}>
            <input
              {...register("parentContact")}
              placeholder="+91 98765 43210"
              className="input-style"
            />
          </Field>

          <Field label="Mother Name" error={errors.motherName?.message}>
            <input
              {...register("motherName")}
              placeholder="Enter mother name"
              className="input-style"
            />
          </Field>

          <Field label="Mother Contact" error={errors.motherContact?.message}>
            <input
              {...register("motherContact")}
              placeholder="+91 98765 43210"
              className="input-style"
            />
          </Field>

          <Field
            label="Address"
            error={errors.addressLine?.message}
            className="md:col-span-2"
          >
            <textarea
              {...register("addressLine")}
              rows={4}
              placeholder="Enter complete address with city and postal code"
              className="input-style"
            />
          </Field>

          <Field label="City" error={errors.city?.message}>
            <input
              {...register("city")}
              placeholder="Varanasi"
              className="input-style"
            />
          </Field>

          <Field label="State" error={errors.state?.message}>
            <input
              {...register("state")}
              placeholder="Uttar Pradesh"
              className="input-style"
            />
          </Field>

          <Field label="Postal Code" error={errors.postalCode?.message}>
            <input
              {...register("postalCode")}
              placeholder="221001"
              className="input-style"
            />
          </Field>
        </div>
      </StudentSectionCard>

      <StudentSectionCard title="Transport">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Transport Opted">
            <Controller
              control={control}
              name="transportOpted"
              render={({ field }) => (
                <select
                  value={field.value ? "true" : "false"}
                  onChange={(event) =>
                    field.onChange(event.target.value === "true")
                  }
                  className="input-style"
                >
                  <option value="false">No</option>
                  <option value="true">Yes</option>
                </select>
              )}
            />
          </Field>

          <Field
            label="Transport Route Code"
            error={errors.transportRouteCode?.message}
          >
            <Controller
              control={control}
              name="transportRouteCode"
              render={({ field }) => (
                <select {...field} className="input-style">
                  <option value="">Select route</option>
                  <option value="T1">T-1</option>
                  <option value="T2">T-2</option>
                  <option value="T3">T-3</option>
                  <option value="T4">T-4</option>
                  <option value="T5">T-5</option>
                </select>
              )}
            />
          </Field>
        </div>
      </StudentSectionCard>

      <div className="flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="h-11 rounded-[10px] border border-[#d1d5db] bg-white px-5 text-[13px] font-medium text-[#374151]"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="h-11 rounded-[10px] bg-[#2563eb] px-5 text-[13px] font-medium text-white disabled:opacity-60"
        >
          {isSubmitting ? "Saving..." : "Save Student"}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  error,
  children,
  className = "",
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="mb-1.5 block text-[12px] font-medium text-[#374151]">
        {label}
      </label>
      {children}
      {error ? <p className="mt-1 text-[11px] text-red-600">{error}</p> : null}
    </div>
  );
}
