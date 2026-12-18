import { X } from 'lucide-react'

const CONTENT = {
  about: {
    title: 'About Karyvo',
    body: [
      'Karyvo ("Build your career. Make your mark.") is a structured resume platform designed to help job seekers create clear, ATS-readable resumes without fighting word-processor formatting.',
      'You can draft from scratch or import an existing PDF, reorder sections with drag-and-drop, check keyword alignment against job descriptions, and export crisp A4 PDFs or shareable links.',
    ],
  },
  contact: {
    title: 'Contact',
    body: [
      'Have feedback, a bug report, or a feature suggestion for Karyvo?',
      'Reach out at support@karyvo.example (replace with your project email before deploying) or open an issue in the project repository.',
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    body: [
      'Local development: when cloud auth is not configured, resumes can be stored locally in your browser for convenience and never leave your device unless you use AI text enhancement or sign in.',
      'Production/account mode: when you sign in, resumes are stored in Supabase so you can access them across sessions. Public share links are strictly opt-in and can be revoked at any time. Production does not silently store guest resume data in browser local storage.',
    ],
  },
  terms: {
    title: 'Terms of Service',
    body: [
      'Karyvo is provided as-is to help you format and refine your resume content. You retain full ownership of all resume data, photos, and exported documents you create.',
      'ATS readiness scores and keyword matches are heuristic estimates meant to guide editing and do not guarantee interview or hiring outcomes.',
    ],
  },
}

export default function InfoModal({ sectionKey, onClose }) {
  if (!sectionKey || !CONTENT[sectionKey]) return null
  const { title, body } = CONTENT[sectionKey]

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
    >
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200">
        <div className="flex items-center justify-between mb-4">
          <h2 id="info-modal-title" className="text-lg font-bold text-slate-900">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-neutral-400 hover:text-neutral-700 p-1 rounded-md transition-colors"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
          {body.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
