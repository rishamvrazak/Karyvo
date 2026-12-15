import { Check, Minus } from 'lucide-react'

export default function Pricing({ onStart }) {
  return (
    <section id="pricing" className="max-w-5xl mx-auto px-6 sm:px-8 py-20 border-t border-[#1f1b16]/10">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <p className="text-sm font-medium text-teal-800">Pricing</p>
        <h2 className="text-3xl font-medium text-[#1f1b16] mt-2 tracking-tight">
          Start free, upgrade only if you need more
        </h2>
        <p className="text-[#5e554a] mt-2 text-sm sm:text-base">
          All core resume building, templates, ATS checks, and PDF exports are free to use.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 items-stretch">
        {/* Free Plan */}
        <div className="bg-white border-2 border-teal-700 rounded-2xl p-8 flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xl font-medium text-[#1f1b16]">Free</h3>
              <span className="text-xs font-medium bg-teal-50 text-teal-800 px-3 py-1 rounded-md">
                Available now
              </span>
            </div>

            <div className="mt-4 flex items-baseline gap-1 font-mono-meta tabular-nums">
              <span className="text-4xl font-medium text-[#1f1b16]">$0</span>
              <span className="text-sm text-[#7b7266]">/ forever</span>
            </div>

            <p className="text-sm text-[#5e554a] mt-3">
              Everything you need to write, customize, and export professional resumes.
            </p>

            <ul className="mt-6 space-y-3 text-sm text-[#5e554a]">
              {[
                'All 8 resume templates',
                'Unlimited A4 PDF downloads',
                'Drag-and-drop section reordering',
                'PDF resume import & review',
                'ATS completeness & keyword checker',
                'Cloud sync & revocable shareable links',
                'Summary & experience phrasing assistance',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" strokeWidth={1.5} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={onStart}
            className="mt-8 w-full h-11 bg-teal-700 text-white rounded-lg text-sm font-medium hover:bg-teal-800 transition-colors"
          >
            Start building free
          </button>
        </div>

        {/* Premium Plan (Coming Soon) */}
        <div className="bg-[#fdfbf7] border border-[#1f1b16]/10 rounded-2xl p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xl font-medium text-[#1f1b16]">Premium</h3>
              <span className="text-xs font-medium bg-[#efe9df] text-[#5e554a] px-3 py-1 rounded-md">
                Coming soon
              </span>
            </div>

            <div className="mt-4 flex items-baseline gap-1 font-mono-meta">
              <span className="text-4xl font-medium text-[#1f1b16]">TBA</span>
            </div>

            <p className="text-sm text-[#5e554a] mt-3">
              Planned workspace upgrades for active job seekers and career coaches.
            </p>

            <ul className="mt-6 space-y-3 text-sm text-[#7b7266]">
              {[
                'Everything in Free',
                'Cover letter generator matched to your resume',
                'Multiple tailored resume versions per job posting',
                'DOCX & plain-text export formats',
                'Custom domain & analytics on shared links',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Minus className="w-4 h-4 text-[#7b7266] shrink-0 mt-0.5" strokeWidth={1.5} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            disabled
            className="mt-8 w-full h-11 bg-white border border-[#1f1b16]/15 text-[#7b7266] rounded-lg text-sm font-medium cursor-not-allowed"
          >
            Coming soon
          </button>
        </div>
      </div>
    </section>
  )
}
