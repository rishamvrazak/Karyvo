const features = [
  {
    title: '8 Distinct Layout Templates',
    description:
      'Switch instantly between Modern, Minimal, Professional, Executive, Creative Sidebar, Technical, Academic, and Compact layouts.',
  },
  {
    title: 'Drag-and-Drop Section Order',
    description:
      'Reorder Summary, Experience, Projects, Languages, Achievements, Volunteering, and Custom Sections on desktop or mobile.',
  },
  {
    title: 'PDF Resume Import',
    description:
      'Upload an existing PDF resume, extract selectable text into structured fields, and review everything before editing.',
  },
  {
    title: 'ATS Keyword & Completeness Check',
    description:
      'Compare your resume against any job description to spot missing keywords and incomplete sections.',
  },
  {
    title: 'Cloud Sync & Shareable Links',
    description:
      'Sign in to sync resumes across sessions and generate revocable public links for recruiters.',
  },
  {
    title: 'AI Writing Assistance',
    description:
      'Refine your professional summary and experience bullet points without inventing fake metrics or skills.',
  },
]

export default function Features() {
  return (
    <section id="features" className="max-w-7xl mx-auto px-6 sm:px-8 py-20">
      <div className="max-w-2xl mb-12">
        <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">
          Capabilities
        </p>
        <h2 className="text-3xl font-bold text-slate-900 mt-2 tracking-tight">
          Designed like a document editor, not a toy form.
        </h2>
        <p className="text-slate-600 mt-3 leading-relaxed">
          Every tool you need to tailor your resume for specific roles while keeping formatting crisp and print-ready.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {features.map((feature, idx) => (
          <div
            key={feature.title}
            className="bg-white border border-slate-200 rounded-xl p-6 hover:border-slate-300 transition"
          >
            <div className="w-8 h-8 rounded-md bg-teal-50 text-teal-700 border border-teal-100 flex items-center justify-center text-xs font-bold mb-4">
              0{idx + 1}
            </div>
            <h3 className="text-base font-semibold text-slate-900">
              {feature.title}
            </h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              {feature.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}
