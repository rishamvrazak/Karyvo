import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import BrandLogo from './BrandLogo'

export default function Navbar({ onStart }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const links = [
    { href: '#features', label: 'Features' },
    { href: '#templates', label: 'Templates' },
    { href: '#examples', label: 'Examples' },
    { href: '#ats-checker', label: 'ATS checker' },
    { href: '#pricing', label: 'Pricing' },
  ]

  return (
    <header className="sticky top-0 z-30 bg-[#f7f4ee]/95 backdrop-blur border-b border-[#1f1b16]/10">
      <nav className="max-w-7xl mx-auto px-6 sm:px-8 h-16 flex items-center justify-between">
        <a href="/" aria-label="Karyvo home">
          <BrandLogo />
        </a>

        <div className="hidden lg:flex items-center gap-8 text-sm font-medium text-[#5e554a]">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-[#1f1b16] transition-colors"
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onStart}
            className="h-9 px-4 rounded-lg bg-[#1f1b16] text-[#fdfbf7] text-sm font-medium hover:bg-[#352f28] transition-colors"
          >
            Create Resume
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={mobileOpen}
            className="lg:hidden h-9 w-9 rounded-lg border border-[#1f1b16]/10 flex items-center justify-center text-[#5e554a] hover:text-[#1f1b16] transition-colors"
          >
            {mobileOpen ? (
              <X className="w-4 h-4" strokeWidth={1.5} />
            ) : (
              <Menu className="w-4 h-4" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[#1f1b16]/10 bg-[#f7f4ee] px-6 py-4 space-y-2">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-sm font-medium text-[#5e554a] hover:text-[#1f1b16]"
            >
              {link.label}
            </a>
          ))}
        </div>
      )}
    </header>
  )
}
