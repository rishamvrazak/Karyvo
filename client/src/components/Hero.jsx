export default function Hero({ onStart }) {
  return (
    <section className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-16 lg:py-24 grid lg:grid-cols-12 gap-12 items-center">
        {/* Left: Editorial Copy */}
        <div className="lg:col-span-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-700 mb-4">
            Karyvo · Build your career. Make your mark.
          </p>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 leading-[1.1]">
            Craft a sharp, recruiter-ready resume.
          </h1>

          <p className="text-slate-600 text-lg mt-6 leading-relaxed max-w-xl">
            Write, reorder sections with drag-and-drop, import existing PDFs, and export clean A4 documents across 8 structured templates—with optional AI phrasing assistance.
          </p>

          <div className="flex flex-wrap items-center gap-3 mt-8">
            <button
              type="button"
              onClick={onStart}
              className="bg-teal-700 text-white px-6 py-3.5 rounded-lg text-sm font-semibold hover:bg-teal-800 transition"
            >
              Start Building Free
            </button>

            <button
              type="button"
              onClick={onStart}
              className="border border-slate-300 bg-white text-slate-800 px-6 py-3.5 rounded-lg text-sm font-semibold hover:bg-slate-50 transition"
            >
              Browse 8 Templates
            </button>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-500 font-medium">
            <span>A4 Print-Ready PDF</span>
            <span>•</span>
            <span>Drag &amp; Drop Sections</span>
            <span>•</span>
            <span>PDF Import &amp; ATS Check</span>
            <span>•</span>
            <span>Shareable Links</span>
          </div>
        </div>

        {/* Right: Realistic Resume Document Preview */}
        <div className="lg:col-span-6">
          <div className="bg-slate-100 border border-slate-200 rounded-xl p-5 sm:p-8">
            <div className="bg-white border border-slate-200 shadow-sm rounded-sm p-6 sm:p-8 text-left">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Maya Lin</h2>
                  <p className="text-sm font-medium text-teal-700">Senior Product Designer</p>
                  <p className="text-xs text-slate-500 mt-1">
                    maya.lin@example.com · San Francisco, CA
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full bg-slate-900 text-white flex items-center justify-center font-semibold text-sm shrink-0">
                  ML
                </div>
              </div>

              <div className="mt-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1">
                  Experience
                </p>
                <div className="mt-2.5">
                  <div className="flex justify-between text-xs font-semibold text-slate-800">
                    <span>Lead Designer, Northstar Systems</span>
                    <span className="text-slate-500 font-normal">2023 – Present</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Redesigned core checkout and onboarding flows across web and mobile, reducing drop-off by 18%.
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1">
                  Skills
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {['Design Systems', 'Figma', 'Prototyping', 'User Research', 'HTML/CSS'].map((s) => (
                    <span
                      key={s}
                      className="text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
