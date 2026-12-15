import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'

const FAQS = [
  {
    q: 'Are the resume templates ATS-friendly?',
    a: 'Yes. All 8 templates use clean semantic structure, standard fonts, and clear section headings so Applicant Tracking Systems can parse your experience and skills accurately.',
  },
  {
    q: 'Can I import my existing PDF resume?',
    a: 'Yes. Click "Import PDF" inside the builder to extract selectable text from your existing resume into structured fields, then review and edit before applying.',
  },
  {
    q: 'How does the writing assistant work?',
    a: 'You can enhance your Professional Summary or any Work Experience description with one click. It refines clarity and impact while preserving your actual facts without inventing fake metrics.',
  },
  {
    q: 'Can I share my resume online or download it as a PDF?',
    a: 'Both. You can export an A4 print-ready PDF at any time, or sign in to generate a revocable public share link for recruiters.',
  },
]

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0)

  return (
    <section id="faq" className="max-w-4xl mx-auto px-6 sm:px-8 py-20">
      <div className="mb-10">
        <p className="text-sm font-medium text-teal-800">FAQ</p>
        <h2 className="text-3xl font-medium text-[#1f1b16] mt-2 tracking-tight">
          Common questions
        </h2>
      </div>

      <div className="divide-y divide-[#1f1b16]/10 border border-[#1f1b16]/10 bg-white rounded-xl px-6">
        {FAQS.map((item, idx) => {
          const isOpen = openIndex === idx
          return (
            <div key={item.q} className="py-5">
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                aria-expanded={isOpen}
                className="w-full flex items-center justify-between gap-4 text-left"
              >
                <span className="font-medium text-[#1f1b16] text-sm sm:text-base">
                  {item.q}
                </span>
                <span className="text-[#7b7266] shrink-0">
                  {isOpen ? (
                    <Minus className="w-4 h-4" strokeWidth={1.5} />
                  ) : (
                    <Plus className="w-4 h-4" strokeWidth={1.5} />
                  )}
                </span>
              </button>
              {isOpen && (
                <p className="text-sm text-[#5e554a] mt-3 leading-relaxed">
                  {item.a}
                </p>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
