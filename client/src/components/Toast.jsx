import { useEffect } from 'react'
import { X } from 'lucide-react'

export default function Toast({ toast, onDismiss }) {
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(onDismiss, 3500)
    return () => clearTimeout(timer)
  }, [toast, onDismiss])

  if (!toast) return null

  const styles =
    toast.type === 'error'
      ? 'bg-red-600 text-white'
      : toast.type === 'info'
        ? 'bg-neutral-900 text-white'
        : 'bg-teal-700 text-white'

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg shadow-md text-sm font-medium flex items-center gap-3 print:hidden ${styles}`}
    >
      <span>{toast.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="opacity-80 hover:opacity-100 transition-opacity"
      >
        <X className="w-4 h-4" strokeWidth={1.5} />
      </button>
    </div>
  )
}
