import BrandLogo from './BrandLogo'

export default function Navbar({ onStart }) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
      <nav className="max-w-7xl mx-auto px-6 sm:px-8 h-16 flex items-center justify-between">
        <a href="/" aria-label="Karyvo Home">
          <BrandLogo />
        </a>

        <div className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600">
          <a href="#features" className="hover:text-slate-900 transition">
            Features
          </a>
          <a href="#templates" className="hover:text-slate-900 transition">
            Templates
          </a>
          <a href="#examples" className="hover:text-slate-900 transition">
            Examples
          </a>
          <a href="#ats-checker" className="hover:text-slate-900 transition">
            ATS Checker
          </a>
          <a href="#pricing" className="hover:text-slate-900 transition">
            Pricing
          </a>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onStart}
            className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-800 transition"
          >
            Open Builder
          </button>
        </div>
      </nav>
    </header>
  )
}
