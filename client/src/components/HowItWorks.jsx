const steps = [
  {
    number: '01',
    title: 'Import a PDF or start fresh',
    description:
      'Enter your details in structured fields or upload an existing PDF resume to extract your experience automatically.',
    visual: (
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-left space-y-2">
        <div className="flex items-center justify-between text-[11px] font-medium text-slate-700 bg-white border border-slate-200 rounded px-2.5 py-1.5">
          <span>resume_2026.pdf</span>
          <span className="text-teal-700 font-semibold">Extracted</span>
        </div>
        <div className="h-2 bg-slate-200 rounded w-3/4" />
        <div className="h-2 bg-slate-200 rounded w-1/2" />
      </div>
    ),
  },
  {
    number: '02',
    title: 'Choose layout & reorder sections',
    description:
      'Switch between 8 templates, refine bullet points with AI, and drag sections into the order that fits your background.',
    visual: (
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-left space-y-1.5">
        {['Work Experience', 'Projects', 'Skills'].map((label) => (
          <div
            key={label}
            className="flex items-center justify-between bg-white border border-slate-200 rounded px-2.5 py-1.5 text-[11px] font-medium text-slate-700"
          >
            <span>⋮⋮ {label}</span>
            <span className="text-slate-400">↑ ↓</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    number: '03',
    title: 'Run ATS check, export or share',
    description:
      'Verify keyword coverage against a job description, download a clean A4 PDF, or publish a revocable share link.',
    visual: (
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-left space-y-2">
        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-800">
          <span>Readiness Check</span>
          <span className="text-teal-700">Ready</span>
        </div>
        <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
          <div className="h-full bg-teal-700 w-5/6 rounded-full" />
        </div>
        <div className="flex gap-2 pt-1">
          <span className="text-[10px] bg-slate-900 text-white px-2 py-1 rounded font-medium">
            Download PDF
          </span>
          <span className="text-[10px] bg-white border border-slate-300 text-slate-700 px-2 py-1 rounded font-medium">
            Share Link
          </span>
        </div>
      </div>
    ),
  },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-white border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-20">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">
            How It Works
          </p>
          <h2 className="text-3xl font-bold text-slate-900 mt-2 tracking-tight">
            From draft to application in three steps.
          </h2>
          <p className="text-slate-600 mt-2">
            Built to keep your formatting clean and your content focused on what hiring teams look for.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {steps.map((step) => (
            <div
              key={step.number}
              className="border border-slate-200 rounded-xl p-6 bg-white flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                    Step {step.number}
                  </span>
                </div>
                {step.visual}
                <h3 className="text-lg font-semibold text-slate-900 mt-5">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
