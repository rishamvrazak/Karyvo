import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react'

const steps = [
  {
    number: '01',
    title: 'Import a PDF or start fresh',
    description:
      'Enter your details in structured fields or upload an existing PDF resume to extract your experience automatically.',
    visual: (
      <div className="bg-[#f7f4ee] border border-[#1f1b16]/10 rounded-lg p-3.5 text-left space-y-2">
        <div className="flex items-center justify-between text-xs font-medium text-[#1f1b16] bg-white border border-[#1f1b16]/10 rounded-md px-2.5 py-1.5">
          <span className="font-mono-meta">resume_2026.pdf</span>
          <span className="text-teal-800">Extracted</span>
        </div>
        <div className="h-2 bg-[#1f1b16]/10 rounded w-3/4" />
        <div className="h-2 bg-[#1f1b16]/10 rounded w-1/2" />
      </div>
    ),
  },
  {
    number: '02',
    title: 'Choose layout & reorder sections',
    description:
      'Switch between 8 templates, refine bullet points, and drag sections into the order that fits your background.',
    visual: (
      <div className="bg-[#f7f4ee] border border-[#1f1b16]/10 rounded-lg p-3.5 text-left space-y-1.5">
        {['Work Experience', 'Projects', 'Skills'].map((label) => (
          <div
            key={label}
            className="flex items-center justify-between bg-white border border-[#1f1b16]/10 rounded-md px-2.5 py-1.5 text-xs font-medium text-[#1f1b16]"
          >
            <span className="inline-flex items-center gap-1.5">
              <GripVertical className="w-3.5 h-3.5 text-[#7b7266]" strokeWidth={1.5} />
              {label}
            </span>
            <span className="inline-flex items-center gap-1 text-[#7b7266]">
              <ArrowUp className="w-3 h-3" strokeWidth={1.5} />
              <ArrowDown className="w-3 h-3" strokeWidth={1.5} />
            </span>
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
      <div className="bg-[#f7f4ee] border border-[#1f1b16]/10 rounded-lg p-3.5 text-left space-y-2">
        <div className="flex items-center justify-between text-xs font-medium text-[#1f1b16]">
          <span>Readiness check</span>
          <span className="font-mono-meta text-teal-800 tabular-nums">88/100</span>
        </div>
        <div className="h-2 bg-[#1f1b16]/10 rounded-full overflow-hidden">
          <div className="h-full bg-teal-700 w-5/6 rounded-full" />
        </div>
        <div className="flex gap-2 pt-1">
          <span className="text-xs bg-[#1f1b16] text-white px-2.5 py-1 rounded-md font-medium">
            Download PDF
          </span>
          <span className="text-xs bg-white border border-[#1f1b16]/15 text-[#1f1b16] px-2.5 py-1 rounded-md font-medium">
            Share link
          </span>
        </div>
      </div>
    ),
  },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-white border-t border-[#1f1b16]/10">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-20">
        <div className="max-w-2xl mb-12">
          <p className="text-sm font-medium text-teal-800">How it works</p>
          <h2 className="text-3xl font-medium text-[#1f1b16] mt-2 tracking-tight">
            From draft to application in three steps
          </h2>
          <p className="text-[#5e554a] mt-2">
            Built to keep your formatting clean and your content focused on what hiring teams look for.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {steps.map((step) => (
            <div
              key={step.number}
              className="border border-[#1f1b16]/10 rounded-xl p-6 bg-white flex flex-col justify-between"
            >
              <div>
                <span className="font-mono-meta text-xs font-medium text-teal-800 block mb-4">
                  Step {step.number}
                </span>
                {step.visual}
                <h3 className="text-lg font-medium text-[#1f1b16] mt-5">
                  {step.title}
                </h3>
                <p className="text-sm text-[#5e554a] mt-2 leading-relaxed">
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
