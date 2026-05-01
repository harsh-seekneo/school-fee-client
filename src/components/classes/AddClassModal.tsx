import React, { useState, useEffect } from 'react'
import { X, Loader2 } from 'lucide-react'
import { classApi, type ClassItem, type CreateClassPayload, type UpdateClassPayload } from '../../features/classes/classApi'

interface AcademicSession {
  _id: string
  name: string
}

interface AddClassModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  editClass?: ClassItem | null
  academicSessions: AcademicSession[]
  defaultSessionId?: string
}

export const AddClassModal: React.FC<AddClassModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  editClass,
  academicSessions,
  defaultSessionId,
}) => {
  const isEditing = !!editClass

  const [form, setForm] = useState({
    name: '',
    academicSessionId: defaultSessionId || '',
    isActive: true,
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (editClass) {
      setForm({
        name: editClass.name,
        academicSessionId: editClass.academicSessionId._id,
        isActive: editClass.isActive,
      })
    } else {
      setForm({
        name: '',
        academicSessionId: defaultSessionId || academicSessions[0]?._id || '',
        isActive: true,
      })
    }
    setError(null)
  }, [editClass, isOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) { setError('Class name is required'); return }
    if (!form.academicSessionId) { setError('Academic session is required'); return }

    setIsSubmitting(true)
    setError(null)

    try {
      if (isEditing && editClass) {
        const payload: UpdateClassPayload = {
          name: form.name.trim(),
          isActive: form.isActive,
        }
        await classApi.updateClass(editClass._id, payload)
      } else {
        const payload: CreateClassPayload = {
          name: form.name.trim(),
          academicSessionId: form.academicSessionId,
          isActive: form.isActive,
        }
        await classApi.createClass(payload)
      }
      onSuccess()
      onClose()
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } }; message?: string }
      setError(e?.response?.data?.message || e?.message || 'Something went wrong')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">
            {isEditing ? 'Edit Class' : 'Add New Class'}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {error && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          {/* Class Name */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-gray-700">
              Class Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-gray-400"
              placeholder="e.g. Class 1, Nursery, LKG"
              maxLength={80}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          {/* Academic Session — only on create */}
          {!isEditing && (
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-gray-700">
                Academic Session <span className="text-red-500">*</span>
              </label>
              <select
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                value={form.academicSessionId}
                onChange={(e) => setForm({ ...form, academicSessionId: e.target.value })}
              >
                <option value="">Select session...</option>
                {academicSessions.map((s) => (
                  <option key={s._id} value={s._id}>{s.name}</option>
                ))}
              </select>
            </div>
          )}

          {/* Is Active toggle */}
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-700">Active</label>
            <button
              type="button"
              onClick={() => setForm({ ...form, isActive: !form.isActive })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 ${
                form.isActive ? 'bg-blue-600' : 'bg-gray-200'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                  form.isActive ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-60 flex items-center gap-2"
            >
              {isSubmitting && <Loader2 size={14} className="animate-spin" />}
              {isEditing ? 'Save Changes' : 'Create Class'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}