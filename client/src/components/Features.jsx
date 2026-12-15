const features = [
  {
    num: '01',
    title: '8 distinct layout templates',
    description:
      'Switch instantly between Modern, Minimal, Professional, Executive, Creative Sidebar, Technical, Academic, and Compact layouts.',
  },
  {
    num: '02',
    title: 'Drag-and-drop section order',
    description:
      'Reorder Summary, Experience, Projects, Languages, Achievements, Volunteering, and Custom Sections on desktop or mobile.',
  },
  {
    num: '03',
    title: 'PDF resume import',
    description:
      'Upload an existing PDF resume, extract selectable text into structured fields, and review everything before applying.',
  },
  {
    num: '04',
    title: 'ATS keyword & readiness check',
    description:
      'Compare your resume against any job description to spot missing keywords and incomplete sections.',
  },
  {
    num: '05',
    title: 'Cloud sync & shareable links',
    description:
      'Sign in to sync resumes across sessions and generate revocable public links for recruiters.',
  },
  {
    num: '06',
    title: 'Focused writing assistance',
    description:
      'Refine your professional summary and experience bullet points while keeping your actual facts intact.',
  },
]

export default function Features() {
  return (
    <section id="features" className="max-w-7xl mx-auto px-6 sm:px-8 py-20">
      <div className="max-w-2xl mb-12">
        <p className="text-sm font-medium text-teal-800">Capabilities</p>
        <h2 className="text-3xl font-medium text-[#1f1b16] mt-2 tracking-tight">
          Built like a drafting desk, not a generic form
        </h2>
        <p className="text-[#5e554a] mt-3 leading-relaxed">
          Every control is designed to tailor your resume for specific roles while keeping formatting crisp and print-ready.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {features.map((feature) => (
          <div
            key={feature.title}
            className="bg-white border border-[#1f1b16]/10 rounded-xl p-6 hover:border-[#1f1b16]/20 transition-colors"
          >
            <span className="font-mono-meta text-xs text-teal-800 font-medium">
              {feature.num}
            </span>
            <h3 className="text-base font-medium text-[#1f1b16] mt-3">
              {feature.title}
            </h3>
            <p className="text-sm text-[#5e554a] mt-2 leading-relaxed">
              {feature.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}
