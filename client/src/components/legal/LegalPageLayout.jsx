import { useEffect } from 'react'
import BrandLogo from '../BrandLogo'

const LEGAL_LINKS = [
  { href: '/terms', label: 'Terms' },
  { href: '/privacy', label: 'Privacy' },
  { href: '/cookies', label: 'Cookies' },
  { href: '/copyright', label: 'Copyright' },
  { href: '/ai-disclaimer', label: 'AI Disclaimer' },
  { href: '/acceptable-use', label: 'Acceptable Use' },
  { href: '/data-deletion', label: 'Data Deletion' },
  { href: '/contact', label: 'Contact' },
]

export default function LegalPageLayout({ title, updated, summary, children }) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    document.title = `${title} | Karyvo`
    return () => { document.title = 'Karyvo — Build your career. Make your mark' }
  }, [title])

  return (
    <div className="min-h-screen bg-[#f7f4ee] text-[#1f1b16]">
      <header className="border-b border-[#1f1b16]/10 bg-[#f7f4ee]/95 backdrop-blur">
        <div className="max-w-5xl mx-auto px-6 sm:px-8 h-16 flex items-center justify-between gap-4">
          <a href="/" aria-label="Karyvo home" className="inline-flex items-center">
            <BrandLogo />
          </a>
          <a href="/" className="text-sm font-medium text-[#5e554a] hover:text-[#1f1b16] transition-colors">Back to home</a>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 sm:px-8 py-12 sm:py-16">
        <p className="text-sm font-medium text-teal-800">Legal & privacy</p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-medium tracking-tight text-[#1f1b16]">{title}</h1>
        <p className="mt-3 text-sm text-[#7b7266] font-mono-meta">Last updated: {updated}</p>
        {summary && <p className="mt-6 text-[#5e554a] leading-relaxed max-w-3xl">{summary}</p>}

        <div className="mt-10 grid lg:grid-cols-[220px_minmax(0,1fr)] gap-8 items-start">
          <nav aria-label="Legal pages" className="lg:sticky lg:top-6 bg-white border border-[#1f1b16]/10 rounded-xl p-4">
            <p className="text-xs font-medium text-[#7b7266] uppercase tracking-wide mb-3">Documents</p>
            <ul className="space-y-1.5">
              {LEGAL_LINKS.map((link) => {
                const active = typeof window !== 'undefined' && window.location.pathname === link.href
                return (
                  <li key={link.href}>
                    <a href={link.href} className={`block px-2.5 py-2 rounded-lg text-sm transition-colors ${active ? 'bg-[#f7f4ee] text-teal-800 font-medium' : 'text-[#5e554a] hover:text-[#1f1b16] hover:bg-[#f7f4ee]'}`}>
                      {link.label}
                    </a>
                  </li>
                )
              })}
            </ul>
          </nav>

          <article className="bg-white border border-[#1f1b16]/10 rounded-2xl p-6 sm:p-8">
            <div className="space-y-8 text-sm sm:text-[15px] leading-relaxed text-[#4f473d] [&_h2]:text-lg [&_h2]:font-medium [&_h2]:text-[#1f1b16] [&_h2]:mb-2 [&_h3]:text-base [&_h3]:font-medium [&_h3]:text-[#1f1b16] [&_h3]:mb-1.5 [&_p]:mb-3 [&_p:last-child]:mb-0 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1.5 [&_a]:text-teal-800 [&_a]:underline [&_a]:underline-offset-2 [&_strong]:text-[#1f1b16]">
              {children}
            </div>
          </article>
        </div>
      </main>

      <footer className="border-t border-[#1f1b16]/10 bg-white">
        <div className="max-w-5xl mx-auto px-6 sm:px-8 py-6 flex flex-col sm:flex-row justify-between gap-3 text-xs text-[#7b7266]">
          <p>© 2026 Karyvo — operated by Risham V Razak.</p>
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            <a href="/terms" className="hover:text-teal-800">Terms</a>
            <a href="/privacy" className="hover:text-teal-800">Privacy</a>
            <a href="/contact" className="hover:text-teal-800">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
