import BrandLogo from './BrandLogo'

export default function Footer({ onStart }) {
  return (
    <footer className="border-t border-[#1f1b16]/10 bg-white">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-12">
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-8 pb-10 border-b border-[#1f1b16]/10">
          <div className="lg:col-span-2">
            <BrandLogo />
            <p className="text-sm text-[#5e554a] mt-3 max-w-sm leading-relaxed">
              Build your career. Make your mark. Structured, ATS-friendly resumes with drag-and-drop control and clean A4 PDF export.
            </p>
            <p className="text-xs text-[#7b7266] mt-4">Operated by Risham V Razak (individual), India.</p>
          </div>

          <div>
            <h3 className="text-sm font-medium text-[#1f1b16] mb-3">Product</h3>
            <ul className="space-y-2 text-sm text-[#5e554a]">
              <li><button type="button" onClick={onStart} className="hover:text-teal-800 transition-colors">Create Resume</button></li>
              <li><a href="#templates" className="hover:text-teal-800 transition-colors">Templates</a></li>
              <li><a href="#examples" className="hover:text-teal-800 transition-colors">Resume examples</a></li>
              <li><a href="#ats-checker" className="hover:text-teal-800 transition-colors">ATS checker</a></li>
              <li><a href="#pricing" className="hover:text-teal-800 transition-colors">Pricing</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-medium text-[#1f1b16] mb-3">Legal</h3>
            <ul className="space-y-2 text-sm text-[#5e554a]">
              <li><a href="/terms" className="hover:text-teal-800 transition-colors">Terms of Service</a></li>
              <li><a href="/privacy" className="hover:text-teal-800 transition-colors">Privacy Policy</a></li>
              <li><a href="/cookies" className="hover:text-teal-800 transition-colors">Cookie & Storage Policy</a></li>
              <li><a href="/copyright" className="hover:text-teal-800 transition-colors">Copyright & IP</a></li>
              <li><a href="/ai-disclaimer" className="hover:text-teal-800 transition-colors">AI Disclaimer</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-medium text-[#1f1b16] mb-3">Support</h3>
            <ul className="space-y-2 text-sm text-[#5e554a]">
              <li><a href="/acceptable-use" className="hover:text-teal-800 transition-colors">Acceptable Use</a></li>
              <li><a href="/data-deletion" className="hover:text-teal-800 transition-colors">Data Deletion</a></li>
              <li><a href="/contact" className="hover:text-teal-800 transition-colors">Contact</a></li>
              <li><a href="/privacy#8-your-choices-and-rights" className="hover:text-teal-800 transition-colors">Privacy requests</a></li>
              <li><a href="#faq" className="hover:text-teal-800 transition-colors">FAQ</a></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-[#7b7266]">
          <p>© 2026 Karyvo — Build your career. Make your mark</p>
          <p className="font-mono-meta">A4 print-ready · Privacy-first</p>
        </div>
      </div>
    </footer>
  )
}
