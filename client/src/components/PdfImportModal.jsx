import { useState } from 'react'
import { X } from 'lucide-react'

export default function PdfImportModal({
  isOpen,
  onClose,
  initialData,
  rawText,
  warnings,
  onApply,
}) {
  const [draft, setDraft] = useState(initialData)
  const [showRaw, setShowRaw] = useState(false)

  if (!isOpen || !draft) return null

  function updateField(field, value) {
    setDraft((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-import-title"
    >
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-xl border">
        <div className="px-6 py-4 border-b flex items-center justify-between gap-4">
          <div>
            <h2 id="pdf-import-title" className="text-lg font-bold text-gray-900">
              Review Imported PDF Resume
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              PDF text extraction is best-effort. Review and correct fields before importing.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-700 p-1 rounded-md transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4">
          {warnings?.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800 space-y-1">
              {warnings.map((w, i) => (
                <p key={i}>• {w}</p>
              ))}
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Full Name</label>
              <input
                value={draft.name}
                onChange={(e) => updateField('name', e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Professional Title</label>
              <input
                value={draft.role}
                onChange={(e) => updateField('role', e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Email</label>
              <input
                value={draft.email}
                onChange={(e) => updateField('email', e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Phone</label>
              <input
                value={draft.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Summary</label>
            <textarea
              rows={3}
              value={draft.summary}
              onChange={(e) => updateField('summary', e.target.value)}
              className="w-full border rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Skills</label>
            <textarea
              rows={2}
              value={draft.skills}
              onChange={(e) => updateField('skills', e.target.value)}
              className="w-full border rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div>
            <button
              type="button"
              onClick={() => setShowRaw((s) => !s)}
              className="text-xs text-teal-700 hover:text-teal-900 font-medium"
            >
              {showRaw ? 'Hide' : 'Show'} raw extracted PDF text
            </button>
            {showRaw && (
              <pre className="mt-2 p-3 bg-gray-50 border rounded-lg text-xs text-gray-600 max-h-40 overflow-y-auto whitespace-pre-wrap">
                {rawText}
              </pre>
            )}
          </div>
        </div>

        <div className="px-6 py-4 border-t flex justify-end gap-3 bg-gray-50 rounded-b-2xl">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border text-sm text-gray-700 hover:bg-white"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onApply(draft)}
            className="px-5 py-2 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800"
          >
            Apply to Editor
          </button>
        </div>
      </div>
    </div>
  )
}
