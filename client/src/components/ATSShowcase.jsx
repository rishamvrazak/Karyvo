import { ArrowRight, Check } from 'lucide-react'

export default function ATSShowcase({ onStart }) {
  return (
    <section id="ats-checker" className="max-w-7xl mx-auto px-6 sm:px-8 py-20 border-t border-[#1f1b16]/10">
      <div className="grid lg:grid-cols-12 gap-12 items-center">
        {/* Left: Visual ATS Checker Moment */}
        <div className="lg:col-span-6 order-2 lg:order-1">
          <div className="bg-white border border-[#1f1b16]/10 rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-[#1f1b16]/10 pb-4">
              <div>
                <p className="text-sm font-medium text-[#1f1b16]">
                  ATS readiness estimate
                </p>
                <p className="text-xs text-[#7b7266] mt-0.5">
                  Completeness and job keyword check
                </p>
              </div>
              <div className="text-right font-mono-meta tabular-nums">
                <span className="text-3xl font-medium text-teal-800">88</span>
                <span className="text-sm text-[#7b7266]">/100</span>
              </div>
            </div>

            <div className="h-2 bg-[#f7f4ee] rounded-full overflow-hidden mt-4">
              <div className="h-full bg-teal-700 rounded-full w-[88%]" />
            </div>

            <div className="mt-5 space-y-2.5 text-sm">
              {[
                { label: 'Contact & professional title', status: 'Complete', ok: true },
                { label: 'Quantified work experience', status: 'Complete', ok: true },
                { label: 'Skills & projects', status: 'Complete', ok: true },
                { label: 'Job description keywords', status: '2 missing', ok: false },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between py-1.5 border-b border-[#1f1b16]/5 last:border-0"
                >
                  <span className="text-[#5e554a]">{row.label}</span>
                  <span
                    className={`font-mono-meta text-xs font-medium px-2.5 py-0.5 rounded-md ${
                      row.ok
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {row.status}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-5 bg-[#f7f4ee] border border-[#1f1b16]/10 rounded-lg p-3.5 text-xs">
              <p className="font-medium text-[#1f1b16] mb-1.5">Keyword comparison</p>
              <p className="text-[#5e554a]">
                <span className="font-medium text-emerald-700">Matched:</span> React, TypeScript, REST APIs, Tailwind CSS
              </p>
              <p className="text-[#5e554a] mt-1">
                <span className="font-medium text-amber-700">Missing:</span> CI/CD, GraphQL
              </p>
            </div>
          </div>
        </div>

        {/* Right: Benefits Copy */}
        <div className="lg:col-span-6 order-1 lg:order-2">
          <p className="text-sm font-medium text-teal-800">ATS resume checker</p>
          <h2 className="text-3xl font-medium text-[#1f1b16] mt-2 tracking-tight">
            Tailor your resume to every job description
          </h2>
          <p className="text-[#5e554a] mt-4 leading-relaxed">
            Paste any job posting inside the Karyvo editor to see which required skills and keywords already appear on your resume, and which relevant ones are missing.
          </p>

          <ul className="mt-6 space-y-3 text-sm text-[#5e554a]">
            {[
              'Checks all essential sections from contact info to detailed experience',
              'Highlights matched and missing keywords against your target role',
              'Gives actionable, honest readiness suggestions without fake scores',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" strokeWidth={1.5} />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={onStart}
            className="mt-8 h-11 px-5 rounded-lg bg-[#1f1b16] text-[#fdfbf7] text-sm font-medium hover:bg-[#352f28] transition-colors inline-flex items-center gap-2"
          >
            <span>Check your resume</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </section>
  )
}
