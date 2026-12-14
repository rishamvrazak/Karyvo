export default function ATSShowcase({ onStart }) {
  return (
    <section id="ats-checker" className="max-w-7xl mx-auto px-6 sm:px-8 py-20 border-t border-slate-200">
      <div className="grid lg:grid-cols-12 gap-10 items-center">
        {/* Left: Visual ATS Checker Mockup */}
        <div className="lg:col-span-6 order-2 lg:order-1">
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  ATS Readiness Estimate
                </p>
                <p className="text-sm text-slate-600 mt-0.5">
                  Completeness &amp; job keyword check
                </p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold text-teal-700 tabular-nums">88</span>
                <span className="text-sm text-slate-400">/100</span>
              </div>
            </div>

            <div className="h-2 bg-slate-100 rounded-full overflow-hidden mt-4">
              <div className="h-full bg-teal-700 rounded-full w-[88%]" />
            </div>

            <div className="mt-5 space-y-2.5 text-sm">
              {[
                { label: 'Contact & Professional Title', status: 'Complete', ok: true },
                { label: 'Quantified Work Experience', status: 'Complete', ok: true },
                { label: 'Skills & Projects', status: 'Complete', ok: true },
                { label: 'Job Description Keywords', status: '2 missing', ok: false },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between py-1.5 border-b border-slate-100 last:border-0"
                >
                  <span className="text-slate-700">{row.label}</span>
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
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

            <div className="mt-5 bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-xs">
              <p className="font-semibold text-slate-800 mb-1.5">Keyword Comparison</p>
              <p className="text-slate-600">
                <span className="font-medium text-emerald-700">Matched:</span> React, TypeScript, REST APIs, Tailwind CSS
              </p>
              <p className="text-slate-600 mt-1">
                <span className="font-medium text-amber-700">Missing:</span> CI/CD, GraphQL
              </p>
            </div>
          </div>
        </div>

        {/* Right: Benefits Copy */}
        <div className="lg:col-span-6 order-1 lg:order-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">
            ATS Resume Checker
          </p>
          <h2 className="text-3xl font-bold text-slate-900 mt-2 tracking-tight">
            Tailor your resume to every job description.
          </h2>
          <p className="text-slate-600 mt-4 leading-relaxed">
            Paste any job posting inside the Karyvo editor to see which required skills and keywords already appear on your resume—and which relevant ones are missing.
          </p>

          <ul className="mt-6 space-y-3 text-sm text-slate-700">
            <li className="flex items-start gap-2.5">
              <span className="text-teal-700 font-bold mt-0.5">✓</span>
              <span>Checks all essential sections from contact info to detailed experience.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-teal-700 font-bold mt-0.5">✓</span>
              <span>Highlights matched and missing keywords against your target role.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-teal-700 font-bold mt-0.5">✓</span>
              <span>Gives actionable, honest readiness suggestions—never fake scores.</span>
            </li>
          </ul>

          <button
            type="button"
            onClick={onStart}
            className="mt-8 bg-slate-900 text-white px-5 py-3 rounded-lg text-sm font-semibold hover:bg-slate-800 transition"
          >
            Check Your Resume Now →
          </button>
        </div>
      </div>
    </section>
  )
}
