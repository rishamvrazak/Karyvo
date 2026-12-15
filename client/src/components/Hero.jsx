import { ArrowRight } from 'lucide-react'

export default function Hero({ onStart }) {
  return (
    <section className="border-b border-[#1f1b16]/10">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-16 lg:py-24 grid lg:grid-cols-12 gap-12 items-center">
        {/* Left: Editorial Copy */}
        <div className="lg:col-span-6">
          <p className="text-sm font-medium text-teal-800 mb-4">
            Karyvo — Build your career. Make your mark
          </p>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-[58px] font-normal tracking-[-0.025em] text-[#1f1b16] leading-[1.06]">
            Craft a clear, recruiter-ready resume
          </h1>

          <p className="text-[#5e554a] text-lg mt-6 leading-[1.6] max-w-xl">
            Write in structured sections, reorder with drag-and-drop, import existing PDFs, and export clean A4 documents across 8 layouts.
          </p>

          <div className="flex flex-wrap items-center gap-3 mt-8">
            <button
              type="button"
              onClick={onStart}
              className="h-11 px-5 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 transition-colors inline-flex items-center gap-2"
            >
              <span>Start building</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </button>

            <a
              href="#templates"
              className="h-11 px-5 rounded-lg border border-[#1f1b16]/15 bg-white text-[#1f1b16] text-sm font-medium hover:bg-[#efe9df] transition-colors inline-flex items-center"
            >
              Explore 8 templates
            </a>
          </div>

          <p className="font-mono-meta text-xs text-[#7b7266] mt-8 pt-6 border-t border-[#1f1b16]/10">
            A4 print-ready PDF · Drag-and-drop sections · PDF import &amp; ATS check
          </p>
        </div>

        {/* Right: Realistic A4 Document Preview */}
        <div className="lg:col-span-6">
          <div className="bg-[#efe9df] border border-[#1f1b16]/10 rounded-2xl p-5 sm:p-8">
            <div className="bg-white border border-[#1f1b16]/10 shadow-sm rounded-lg p-6 sm:p-8 text-left">
              <div className="flex items-center justify-between border-b border-[#1f1b16]/10 pb-4">
                <div>
                  <h2 className="text-xl font-medium text-[#1f1b16]">Maya Lin</h2>
                  <p className="text-sm font-medium text-teal-800">Senior Product Designer</p>
                  <p className="font-mono-meta text-xs text-[#7b7266] mt-1">
                    maya.lin@example.com · San Francisco, CA
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full bg-[#1f1b16] text-[#fdfbf7] flex items-center justify-center font-medium text-sm shrink-0">
                  ML
                </div>
              </div>

              <div className="mt-5">
                <p className="text-xs font-medium text-[#1f1b16] border-b border-[#1f1b16]/10 pb-1.5">
                  Work experience
                </p>
                <div className="mt-3">
                  <div className="flex justify-between text-xs font-medium text-[#1f1b16]">
                    <span>Lead Designer, Northstar Systems</span>
                    <span className="font-mono-meta text-[#7b7266] font-normal tabular-nums">
                      2023 – Present
                    </span>
                  </div>
                  <p className="text-xs text-[#5e554a] mt-1.5 leading-relaxed">
                    Redesigned core checkout and onboarding flows across web and mobile, reducing drop-off by 18%.
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <p className="text-xs font-medium text-[#1f1b16] border-b border-[#1f1b16]/10 pb-1.5">
                  Skills
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {['Design Systems', 'Figma', 'Prototyping', 'User Research', 'HTML/CSS'].map((s) => (
                    <span
                      key={s}
                      className="text-xs bg-[#f7f4ee] text-[#5e554a] border border-[#1f1b16]/10 px-2.5 py-0.5 rounded-md font-medium"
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
