import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'
import BrandLogo from './BrandLogo'
import { fetchSharedResume } from '../utils/authAndStorage'
import { sanitizeResume, sanitizeSectionOrder } from '../utils/resumeHelpers'
import ResumePreview from './ResumePreview'

export default function PublicResumeView({ shareId, onGoHome }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    fetchSharedResume(shareId)
      .then((res) => {
        if (active) setData(res)
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load shared resume.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [shareId])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-teal-700 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-gray-500">Loading shared resume...</p>
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="bg-white border rounded-2xl p-8 max-w-md w-full text-center shadow-sm">
          <h1 className="text-xl font-bold text-gray-900 mb-2">Resume Unavailable</h1>
          <p className="text-sm text-gray-500 mb-6">
            {error || 'This link may have expired or been revoked by the owner.'}
          </p>
          <button
            type="button"
            onClick={onGoHome}
            className="bg-teal-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-teal-800"
          >
            Go to Karyvo
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white border-b px-6 py-4 flex flex-wrap justify-between items-center gap-3 print:hidden">
        <button
          type="button"
          onClick={onGoHome}
          aria-label="Karyvo home"
          className="inline-flex items-center"
        >
          <BrandLogo size="sm" />
        </button>

        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-500 hidden sm:inline">
            Shared read-only view
          </span>
          <button
            type="button"
            onClick={() => window.print()}
            className="bg-teal-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-800 transition-colors inline-flex items-center gap-2"
          >
            <Download className="w-4 h-4" strokeWidth={1.5} />
            <span>Download PDF</span>
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6 print:p-0 print:m-0">
        <ResumePreview
          resume={sanitizeResume(data.resume)}
          template={data.template || 'modern'}
          sectionOrder={sanitizeSectionOrder(data.sectionOrder)}
        />
      </main>
    </div>
  )
}
