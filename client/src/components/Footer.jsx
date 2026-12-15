import { useState } from 'react'
import BrandLogo from './BrandLogo'
import InfoModal from './InfoModal'

export default function Footer({ onStart }) {
  const [modalKey, setModalKey] = useState(null)

  return (
    <footer className="border-t border-[#1f1b16]/10 bg-white">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-12">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-[#1f1b16]/10">
          <div className="lg:col-span-2">
            <BrandLogo />
            <p className="text-sm text-[#5e554a] mt-3 max-w-sm leading-relaxed">
              Build your career. Make your mark. Structured, ATS-friendly resumes with drag-and-drop control and clean A4 PDF export.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-medium text-[#1f1b16] mb-3">Product</h3>
            <ul className="space-y-2 text-sm text-[#5e554a]">
              <li>
                <button type="button" onClick={onStart} className="hover:text-teal-800 transition-colors">
                  Resume builder
                </button>
              </li>
              <li>
                <a href="#templates" className="hover:text-teal-800 transition-colors">
                  Templates
                </a>
              </li>
              <li>
                <a href="#examples" className="hover:text-teal-800 transition-colors">
                  Resume examples
                </a>
              </li>
              <li>
                <a href="#ats-checker" className="hover:text-teal-800 transition-colors">
                  ATS checker
                </a>
              </li>
              <li>
                <a href="#pricing" className="hover:text-teal-800 transition-colors">
                  Pricing
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-medium text-[#1f1b16] mb-3">Company &amp; legal</h3>
            <ul className="space-y-2 text-sm text-[#5e554a]">
              <li>
                <button type="button" onClick={() => setModalKey('about')} className="hover:text-teal-800 transition-colors">
                  About
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setModalKey('contact')} className="hover:text-teal-800 transition-colors">
                  Contact
                </button>
              </li>
              <li>
                <a href="#faq" className="hover:text-teal-800 transition-colors">
                  FAQ
                </a>
              </li>
              <li>
                <button type="button" onClick={() => setModalKey('privacy')} className="hover:text-teal-800 transition-colors">
                  Privacy policy
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setModalKey('terms')} className="hover:text-teal-800 transition-colors">
                  Terms
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-[#7b7266]">
          <p>© 2026 Karyvo — Build your career. Make your mark</p>
          <p className="font-mono-meta">A4 print-ready · Privacy-first</p>
        </div>
      </div>

      <InfoModal sectionKey={modalKey} onClose={() => setModalKey(null)} />
    </footer>
  )
}
