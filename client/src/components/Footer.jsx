import { useState } from 'react'
import BrandLogo from './BrandLogo'
import InfoModal from './InfoModal'

export default function Footer({ onStart }) {
  const [modalKey, setModalKey] = useState(null)

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-12">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-slate-200">
          <div className="lg:col-span-2">
            <BrandLogo />
            <p className="text-sm text-slate-600 mt-3 max-w-sm leading-relaxed">
              Build your career. Make your mark. Structured, ATS-friendly resumes with drag-and-drop control and clean A4 PDF export.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3">
              Product
            </h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <button type="button" onClick={onStart} className="hover:text-teal-700 transition">
                  Resume Builder
                </button>
              </li>
              <li>
                <a href="#templates" className="hover:text-teal-700 transition">
                  Templates
                </a>
              </li>
              <li>
                <a href="#examples" className="hover:text-teal-700 transition">
                  Resume Examples
                </a>
              </li>
              <li>
                <a href="#ats-checker" className="hover:text-teal-700 transition">
                  ATS Checker
                </a>
              </li>
              <li>
                <a href="#pricing" className="hover:text-teal-700 transition">
                  Pricing
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3">
              Company &amp; Legal
            </h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <button type="button" onClick={() => setModalKey('about')} className="hover:text-teal-700 transition">
                  About
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setModalKey('contact')} className="hover:text-teal-700 transition">
                  Contact
                </button>
              </li>
              <li>
                <a href="#faq" className="hover:text-teal-700 transition">
                  FAQ
                </a>
              </li>
              <li>
                <button type="button" onClick={() => setModalKey('privacy')} className="hover:text-teal-700 transition">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setModalKey('terms')} className="hover:text-teal-700 transition">
                  Terms
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Karyvo. Build your career. Make your mark.</p>
          <p>A4 Print-Ready · Privacy-First</p>
        </div>
      </div>

      <InfoModal sectionKey={modalKey} onClose={() => setModalKey(null)} />
    </footer>
  )
}
