export default function Pricing({ onStart }) {
  return (
    <section id="pricing" className="max-w-5xl mx-auto px-6 sm:px-8 py-20 border-t border-slate-200">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">
          Pricing
        </p>
        <h2 className="text-3xl font-bold text-slate-900 mt-2 tracking-tight">
          Start free, upgrade only if you need more.
        </h2>
        <p className="text-slate-600 mt-2 text-sm sm:text-base">
          All core resume building, templates, ATS checks, and PDF exports are free to use.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 items-stretch">
        {/* Free Plan */}
        <div className="bg-white border-2 border-teal-700 rounded-2xl p-8 flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xl font-bold text-slate-900">Free</h3>
              <span className="text-xs font-semibold bg-teal-50 text-teal-800 px-3 py-1 rounded-full">
                Available Now
              </span>
            </div>

            <div className="mt-4 flex items-baseline gap-1">
              <span className="text-4xl font-bold text-slate-900">$0</span>
              <span className="text-sm text-slate-500">/ forever</span>
            </div>

            <p className="text-sm text-slate-600 mt-3">
              Everything you need to write, customize, and export professional resumes.
            </p>

            <ul className="mt-6 space-y-3 text-sm text-slate-700">
              {[
                'All 8 resume templates',
                'Unlimited A4 PDF downloads',
                'Drag-and-drop section reordering',
                'PDF resume import & review',
                'ATS completeness & keyword checker',
                'Cloud sync & revocable shareable links',
                'AI summary & experience phrasing',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="text-teal-700 font-bold">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={onStart}
            className="mt-8 w-full bg-teal-700 text-white py-3 rounded-xl text-sm font-semibold hover:bg-teal-800 transition"
          >
            Start Building Free
          </button>
        </div>

        {/* Premium Plan (Coming Soon) */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xl font-bold text-slate-900">Premium</h3>
              <span className="text-xs font-semibold bg-slate-200 text-slate-700 px-3 py-1 rounded-full">
                Coming Soon
              </span>
            </div>

            <div className="mt-4 flex items-baseline gap-1">
              <span className="text-4xl font-bold text-slate-900">TBA</span>
            </div>

            <p className="text-sm text-slate-600 mt-3">
              Planned workspace upgrades for active job seekers and career coaches.
            </p>

            <ul className="mt-6 space-y-3 text-sm text-slate-600">
              {[
                'Everything in Free',
                'AI Cover Letter generator matched to your resume',
                'Multiple tailored resume versions per job posting',
                'DOCX & plain-text export formats',
                'Custom domain & analytics on shared links',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="text-slate-400 font-bold">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            disabled
            className="mt-8 w-full bg-white border border-slate-300 text-slate-500 py-3 rounded-xl text-sm font-semibold cursor-not-allowed"
          >
            Coming Soon
          </button>
        </div>
      </div>
    </section>
  )
}
