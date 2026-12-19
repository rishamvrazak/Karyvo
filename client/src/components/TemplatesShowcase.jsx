import { useState } from 'react'
import { ArrowRight } from 'lucide-react'

const TEMPLATE_SHOWCASE = [
  {
    id: 'modern',
    name: 'Modern',
    tag: 'All-purpose',
    description: 'Clean dark header with balanced section spacing and crisp teal accents.',
  },
  {
    id: 'executive',
    name: 'Executive',
    tag: 'Leadership',
    description: 'Formal layout with strong hierarchy, amber-gold rules, and refined typography.',
  },
  {
    id: 'technical',
    name: 'Technical',
    tag: 'Engineering & IT',
    description: 'Monospace accents and structured skill pills built for developers and engineers.',
  },
  {
    id: 'creative',
    name: 'Creative',
    tag: 'Design & product',
    description: 'Two-column sidebar layout separating contact, skills, and languages from experience.',
  },
  {
    id: 'academic',
    name: 'Academic',
    tag: 'Research & CV',
    description: 'Traditional centered serif CV format ideal for publications and education.',
  },
  {
    id: 'compact',
    name: 'Compact',
    tag: 'One-page fit',
    description: 'High-density layout designed to fit extensive experience onto a single A4 page.',
  },
]

export default function TemplatesShowcase({ onSelectTemplate }) {
  const [selected, setSelected] = useState(TEMPLATE_SHOWCASE[0])

  return (
    <section id="templates" className="max-w-7xl mx-auto px-6 sm:px-8 py-20 border-t border-[#1f1b16]/10">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-teal-800">Recruiter-ready templates</p>
          <h2 className="text-3xl font-medium text-[#1f1b16] mt-2 tracking-tight">
            Layouts tailored to your career stage
          </h2>
          <p className="text-[#5e554a] mt-2">
            Every template is structured for clean ATS parsing and crisp A4 PDF export.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSelectTemplate(selected.id)}
          className="h-10 px-4 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 transition-colors inline-flex items-center gap-2"
        >
          <span>Use {selected.name}</span>
          <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 grid sm:grid-cols-2 lg:grid-cols-1 gap-3">
          {TEMPLATE_SHOWCASE.map((item) => {
            const active = selected.id === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelected(item)}
                className={`text-left p-4 rounded-xl border transition-colors ${
                  active
                    ? 'bg-white border-teal-700 ring-1 ring-teal-700'
                    : 'bg-white border-[#1f1b16]/10 hover:border-[#1f1b16]/25'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-[#1f1b16] text-sm">{item.name}</span>
                  <span
                    className={`font-mono-meta text-xs px-2 py-0.5 rounded-md ${
                      active
                        ? 'bg-teal-50 text-teal-800'
                        : 'bg-[#f7f4ee] text-[#7b7266]'
                    }`}
                  >
                    {item.tag}
                  </span>
                </div>
                <p className="text-xs text-[#5e554a] mt-1.5 leading-relaxed">
                  {item.description}
                </p>
              </button>
            )
          })}
        </div>

        <div className="lg:col-span-7 bg-[#efe9df] border border-[#1f1b16]/10 rounded-2xl p-6 sm:p-8">
          <div className="bg-white border border-[#1f1b16]/10 shadow-sm rounded-lg overflow-hidden">
            {selected.id === 'creative' ? (
              <div className="grid grid-cols-1 sm:grid-cols-[170px_1fr] min-h-[340px]">
                <div className="bg-slate-900 text-white p-5">
                  <div className="w-12 h-12 rounded-full bg-teal-700 text-white flex items-center justify-center font-medium text-sm mb-3">
                    AK
                  </div>
                  <p className="font-medium text-sm">Arjun Kapoor</p>
                  <p className="text-xs text-teal-300 mt-0.5">Product Designer</p>
                  <div className="mt-5 pt-3 border-t border-slate-700">
                    <p className="text-xs text-teal-200 font-medium">Skills</p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {['Figma', 'UI Systems', 'React'].map((s) => (
                        <span key={s} className="text-xs bg-slate-800 px-1.5 py-0.5 rounded">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <p className="text-xs font-medium text-[#1f1b16] border-b border-[#1f1b16]/10 pb-1">
                    Summary
                  </p>
                  <p className="text-xs text-[#5e554a] mt-2 leading-relaxed">
                    Product designer with 5+ years crafting accessible B2B SaaS interfaces and design systems.
                  </p>
                  <p className="text-xs font-medium text-[#1f1b16] border-b border-[#1f1b16]/10 pb-1 mt-5">
                    Work experience
                  </p>
                  <p className="text-xs font-medium text-[#1f1b16] mt-2">Senior Designer · FinStack</p>
                  <p className="text-xs text-[#7b7266]">2022 – Present</p>
                  <p className="text-xs text-[#5e554a] mt-1">
                    Led end-to-end redesign of merchant analytics dashboard.
                  </p>
                </div>
              </div>
            ) : (
              <div
                className={`p-7 min-h-[340px] ${
                  selected.id === 'academic' ? 'font-serif' : ''
                }`}
              >
                <div
                  className={`pb-4 mb-4 ${
                    selected.id === 'modern'
                      ? '-mx-7 -mt-7 px-7 py-5 bg-slate-900 text-white'
                      : selected.id === 'executive'
                        ? 'border-b-2 border-amber-600'
                        : selected.id === 'technical'
                          ? 'bg-[#f7f4ee] border border-[#1f1b16]/10 rounded-md p-4'
                          : 'border-b border-[#1f1b16]/15 text-center'
                  }`}
                >
                  <h3 className="text-lg font-medium">Arjun Kapoor</h3>
                  <p
                    className={`text-xs font-medium mt-0.5 ${
                      selected.id === 'modern'
                        ? 'text-teal-300'
                        : selected.id === 'executive'
                          ? 'text-amber-700'
                          : selected.id === 'technical'
                            ? 'font-mono-meta text-teal-800'
                            : 'text-[#5e554a]'
                    }`}
                  >
                    Senior Software Engineer
                  </p>
                  <p
                    className={`font-mono-meta text-xs mt-1 ${
                      selected.id === 'modern' ? 'text-slate-300' : 'text-[#7b7266]'
                    }`}
                  >
                    arjun@example.com | +91 98765 43210 | Bengaluru, India
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <p
                      className={`text-xs font-medium border-b pb-1 ${
                        selected.id === 'technical'
                          ? 'font-mono-meta text-teal-800 border-teal-200'
                          : selected.id === 'executive'
                            ? 'text-[#1f1b16] border-amber-600'
                            : 'text-[#1f1b16] border-[#1f1b16]/10'
                      }`}
                    >
                      Work experience
                    </p>
                    <div className="mt-2">
                      <div className="flex justify-between text-xs font-medium text-[#1f1b16]">
                        <span>Staff Frontend Engineer · CloudScale</span>
                        <span className="font-mono-meta text-[#7b7266] font-normal">2023 – Present</span>
                      </div>
                      <p className="text-xs text-[#5e554a] mt-1 leading-relaxed">
                        Architected micro-frontend workspace serving 120k+ monthly active users.
                      </p>
                    </div>
                  </div>

                  <div>
                    <p
                      className={`text-xs font-medium border-b pb-1 ${
                        selected.id === 'technical'
                          ? 'font-mono-meta text-teal-800 border-teal-200'
                          : selected.id === 'executive'
                            ? 'text-[#1f1b16] border-amber-600'
                            : 'text-[#1f1b16] border-[#1f1b16]/10'
                      }`}
                    >
                      Skills
                    </p>
                    <p className="text-xs text-[#5e554a] mt-2">
                      TypeScript, React, Node.js, PostgreSQL, Tailwind CSS, System Design
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
