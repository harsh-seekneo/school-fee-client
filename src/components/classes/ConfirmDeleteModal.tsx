import React, { useState } from 'react'
import { X, Trash2, Loader2, AlertTriangle } from 'lucide-react'

interface ConfirmDeleteModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: (deletionRemark: string) => Promise<void>
  title: string
  description: string
}

export const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
}) => {
  const [isDeleting, setIsDeleting] = useState(false)
  const [deletionRemark, setDeletionRemark] = useState('')
  const trimmedRemark = deletionRemark.trim()

  const handleConfirm = async () => {
    if (!trimmedRemark) return
    setIsDeleting(true)
    try {
      await onConfirm(trimmedRemark)
      setDeletionRemark('')
      onClose()
    } finally {
      setIsDeleting(false)
    }
  }

  const handleClose = () => {
    setDeletionRemark('')
    onClose()
  }

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget && !isDeleting) handleClose() }}
    >
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm mx-4 overflow-hidden">

        <div className="flex items-start justify-between px-6 pt-5 pb-0">
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0 w-9 h-9 rounded-full bg-red-50 flex items-center justify-center">
              <AlertTriangle size={18} className="text-red-500" />
            </div>
            <h3 className="text-base font-semibold text-gray-900">{title}</h3>
          </div>
          <button
            onClick={handleClose}
            disabled={isDeleting}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-6 pt-3 pb-5">
          <p className="text-sm text-gray-500 ml-12">{description}</p>
          <label className="mt-4 block text-xs font-medium text-gray-600">
            Deletion Remark
          </label>
          <textarea
            value={deletionRemark}
            onChange={(event) => setDeletionRemark(event.target.value)}
            maxLength={500}
            disabled={isDeleting}
            className="mt-1 min-h-[88px] w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100 disabled:opacity-60"
            placeholder="Reason for deleting this record"
          />
          <div className="flex items-center justify-end gap-3 mt-5">
            <button
              onClick={handleClose}
              disabled={isDeleting}
              className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              disabled={isDeleting || !trimmedRemark}
              className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-60 flex items-center gap-2"
            >
              {isDeleting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
