import { useState } from 'react'

export default function ShareModal({
  isOpen,
  onClose,
  resumeItem,
  onToggleShare,
  onNotify,
}) {
  const [loading, setLoading] = useState(false)

  if (!isOpen || !resumeItem) return null

  const shareUrl =
    resumeItem.isShared && resumeItem.shareId
      ? `${window.location.origin}/share/${resumeItem.shareId}`
      : ''

  async function handleToggle(enabled) {
    setLoading(true)
    try {
      await onToggleShare(resumeItem.id, enabled)
    } finally {
      setLoading(false)
    }
  }

  async function copyLink() {
    if (!shareUrl) return
    try {
      await navigator.clipboard.writeText(shareUrl)
      onNotify?.('Share link copied to clipboard!')
    } catch {
      onNotify?.('Could not copy automatically. Please copy the URL manually.', 'error')
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
    >
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border">
        <div className="flex items-center justify-between mb-3">
          <h2 id="share-modal-title" className="text-lg font-bold text-gray-900">
            Share Resume
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 text-xl leading-none px-1"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <p className="text-sm text-gray-500 mb-5">
          Anyone with the public link can view a read-only version of{' '}
          <span className="font-medium text-gray-800">{resumeItem.name}</span>.
          You can revoke access at any time.
        </p>

        <div className="flex items-center justify-between p-3.5 rounded-xl bg-gray-50 border mb-4">
          <div>
            <p className="text-sm font-medium text-gray-800">Public Link</p>
            <p className="text-xs text-gray-500">
              {resumeItem.isShared ? 'Sharing is enabled' : 'Private — only you can see this'}
            </p>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={() => handleToggle(!resumeItem.isShared)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition disabled:opacity-50 ${
              resumeItem.isShared
                ? 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100'
                : 'bg-teal-700 text-white hover:bg-teal-800'
            }`}
          >
            {loading
              ? 'Updating...'
              : resumeItem.isShared
                ? 'Revoke Link'
                : 'Enable Link'}
          </button>
        </div>

        {shareUrl && (
          <div className="space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={shareUrl}
                className="flex-1 border rounded-xl px-3 py-2 text-xs bg-gray-50 text-gray-700"
              />
              <button
                type="button"
                onClick={copyLink}
                className="bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-medium hover:bg-slate-700"
              >
                Copy
              </button>
            </div>
            <a
              href={shareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-xs text-teal-700 hover:underline"
            >
              Open public preview ↗
            </a>
          </div>
        )}
      </div>
    </div>
  )
}
