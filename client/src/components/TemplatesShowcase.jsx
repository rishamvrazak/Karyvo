import { useState } from 'react'

const TEMPLATE_SHOWCASE = [
  {
    id: 'modern',
    name: 'Modern',
    tag: 'All-Purpose',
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
    tag: 'Design & Product',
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
    tag: 'One-Page Fit',
    description: 'High-density layout designed to fit extensive experience onto a single A4 page.',
  },
]

export default function TemplatesShowcase({ onSelectTemplate }) {
  const [selected, setSelected] = useState(TEMPLATE_SHOWCASE[0])

  return (
    <section id="templates" className="max-w-7xl mx-auto px-6 sm:px-8 py-20 border-t border-slate-200">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">
            Recruiter-Ready Templates
          </p>
          <h2 className="text-3xl font-bold text-slate-900 mt-2 tracking-tight">
            Layouts tailored to your career stage.
          </h2>
          <p className="text-slate-600 mt-2">
            Every template is structured for clean ATS parsing and crisp A4 PDF export.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSelectTemplate(selected.id)}
          className="bg-teal-700 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-teal-800 transition"
        >
          Use {selected.name} Template →
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Template List */}
        <div className="lg:col-span-5 grid sm:grid-cols-2 lg:grid-cols-1 gap-3">
          {TEMPLATE_SHOWCASE.map((item) => {
            const active = selected.id === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelected(item)}
                className={`text-left p-4 rounded-xl border transition ${
                  active
                    ? 'bg-white border-teal-700 ring-1 ring-teal-700 shadow-sm'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900 text-sm">{item.name}</span>
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded font-medium ${
                      active
                        ? 'bg-teal-50 text-teal-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {item.tag}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                  {item.description}
                </p>
              </button>
            )
          })}
        </div>

        {/* Live Mini Preview */}
        <div className="lg:col-span-7 bg-slate-100 border border-slate-200 rounded-xl p-6 sm:p-8">
          <div className="bg-white border border-slate-200 shadow-sm rounded-sm overflow-hidden">
            {selected.id === 'creative' ? (
              <div className="grid grid-cols-[170px_1fr] min-h-[340px]">
                <div className="bg-slate-900 text-white p-5">
                  <div className="w-12 h-12 rounded-full bg-teal-700 text-white flex items-center justify-center font-bold text-sm mb-3">
                    AK
                  </div>
                  <p className="font-bold text-sm">Arjun Kapoor</p>
                  <p className="text-[11px] text-teal-300 mt-0.5">Product Designer</p>
                  <div className="mt-5 pt-3 border-t border-slate-700">
                    <p className="text-[10px] uppercase tracking-wider text-teal-200 font-bold">
                      Skills
                    </p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {['Figma', 'UI Systems', 'React'].map((s) => (
                        <span key={s} className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-1">
                    Summary
                  </p>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    Product designer with 5+ years crafting accessible B2B SaaS interfaces and design systems.
                  </p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-1 mt-5">
                    Experience
                  </p>
                  <p className="text-xs font-semibold text-slate-900 mt-2">Senior Designer · FinStack</p>
                  <p className="text-[11px] text-slate-500">2022 – Present</p>
                  <p className="text-xs text-slate-600 mt-1">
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
                          ? 'bg-slate-50 border border-slate-200 rounded p-4'
                          : 'border-b border-slate-200 text-center'
                  }`}
                >
                  <h3 className="text-lg font-bold">Arjun Kapoor</h3>
                  <p
                    className={`text-xs font-medium mt-0.5 ${
                      selected.id === 'modern'
                        ? 'text-teal-300'
                        : selected.id === 'executive'
                          ? 'text-amber-700 uppercase tracking-wider'
                          : selected.id === 'technical'
                            ? 'font-mono text-teal-700'
                            : 'text-slate-600'
                    }`}
                  >
                    Senior Software Engineer
                  </p>
                  <p
                    className={`text-[11px] mt-1 ${
                      selected.id === 'modern' ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    arjun@example.com | +91 98765 43210 | Bengaluru, India
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <p
                      className={`text-[11px] font-bold uppercase tracking-wider border-b pb-1 ${
                        selected.id === 'technical'
                          ? 'font-mono text-teal-700 border-teal-200'
                          : selected.id === 'executive'
                            ? 'text-slate-900 border-amber-600'
                            : 'text-slate-900 border-slate-200'
                      }`}
                    >
                      Work Experience
                    </p>
                    <div className="mt-2">
                      <div className="flex justify-between text-xs font-semibold text-slate-900">
                        <span>Staff Frontend Engineer · CloudScale</span>
                        <span className="text-slate-500 font-normal">2023 – Present</span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        Architected micro-frontend workspace serving 120k+ monthly active users.
                      </p>
                    </div>
                  </div>

                  <div>
                    <p
                      className={`text-[11px] font-bold uppercase tracking-wider border-b pb-1 ${
                        selected.id === 'technical'
                          ? 'font-mono text-teal-700 border-teal-200'
                          : selected.id === 'executive'
                            ? 'text-slate-900 border-amber-600'
                            : 'text-slate-900 border-slate-200'
                      }`}
                    >
                      Skills
                    </p>
                    <p className="text-xs text-slate-600 mt-2">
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
