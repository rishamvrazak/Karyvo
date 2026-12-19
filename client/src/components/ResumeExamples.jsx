import { useState } from 'react'
import { ArrowRight } from 'lucide-react'

const EXAMPLES = [
  {
    id: 'swe-mid',
    category: 'Engineering',
    level: 'Mid-Level',
    template: 'technical',
    title: 'Full-Stack Software Engineer',
    summary: '3+ years building web applications, REST APIs, and scalable frontend architectures.',
    resume: {
      name: 'Rohan Mehta',
      role: 'Full-Stack Software Engineer',
      email: 'rohan.mehta@example.com',
      phone: '+91 98201 44120',
      location: 'Bengaluru, India',
      summary:
        'Full-Stack Engineer with 3+ years of experience building React and Node.js applications. Focused on API performance, clean component architecture, and reliable CI/CD workflows.',
      skills: 'TypeScript, React, Node.js, Express, PostgreSQL, Docker, Tailwind CSS, Git',
      experience: [
        {
          position: 'Software Engineer',
          company: 'FinLedger Technologies',
          duration: 'Jul 2023 – Present',
          description:
            'Built customer-facing analytics dashboards in React and reduced API response times by 32% through PostgreSQL query optimization.',
        },
        {
          position: 'Junior Developer',
          company: 'WebCraft Studio',
          duration: 'Jun 2022 – Jun 2023',
          description:
            'Developed reusable UI components and integrated third-party payment webhooks for e-commerce clients.',
        },
      ],
      education: [
        {
          degree: 'B.Tech in Computer Science',
          school: 'NIT Surathkal',
          year: '2018 – 2022',
        },
      ],
      projects: [
        {
          name: 'OpenTrace Monitor',
          technologies: 'React, Node.js, WebSockets',
          description: 'Lightweight uptime and latency dashboard for microservice endpoints.',
          link: 'https://github.com/example/opentrace',
        },
      ],
      certifications: [],
      languages: [{ name: 'English', level: 'Fluent' }, { name: 'Hindi', level: 'Native' }],
      achievements: [],
      volunteering: [],
      interests: ['Open Source', 'Technical Writing'],
      customSections: [],
    },
  },
  {
    id: 'design-senior',
    category: 'Design',
    level: 'Senior',
    template: 'creative',
    title: 'Senior Product Designer',
    summary: 'Design systems, user research, and end-to-end SaaS product design.',
    resume: {
      name: 'Maya Lin',
      role: 'Senior Product Designer',
      email: 'maya.lin@example.com',
      phone: '+1 415 555 0192',
      location: 'San Francisco, CA',
      summary:
        'Product Designer with 6 years of experience leading B2B SaaS workflows, multi-brand design systems, and accessibility improvements across web and mobile.',
      skills: 'Figma, Design Systems, Prototyping, User Research, Accessibility (WCAG), HTML/CSS',
      experience: [
        {
          position: 'Lead Product Designer',
          company: 'Northstar Systems',
          duration: '2022 – Present',
          description:
            'Redesigned core onboarding and billing flows, improving activation completion by 18% and establishing a shared Figma token library.',
        },
      ],
      education: [
        {
          degree: 'B.F.A. in Interaction Design',
          school: 'California College of the Arts',
          year: '2015 – 2019',
        },
      ],
      projects: [],
      certifications: [],
      languages: [{ name: 'English', level: 'Native' }, { name: 'Mandarin', level: 'Fluent' }],
      achievements: [
        {
          title: 'Design Excellence Award',
          issuer: 'Northstar Systems',
          date: '2024',
          description: 'Recognized for unifying 4 product lines under one accessible component system.',
        },
      ],
      volunteering: [],
      interests: ['Typography', 'Architecture'],
      customSections: [],
    },
  },
  {
    id: 'grad-fresher',
    category: 'Entry-Level',
    level: 'Fresher',
    template: 'modern',
    title: 'Computer Science Graduate',
    summary: 'Internship experience, academic projects, and strong technical fundamentals.',
    resume: {
      name: 'Ananya Verma',
      role: 'Associate Software Developer',
      email: 'ananya.verma@example.com',
      phone: '+91 98112 77340',
      location: 'Pune, India',
      summary:
        'Computer Science graduate with internship experience in frontend development and strong foundations in data structures, REST APIs, and responsive UI.',
      skills: 'JavaScript, React, Python, SQL, HTML5, CSS3, Git',
      experience: [
        {
          position: 'Frontend Engineering Intern',
          company: 'CloudPulse Labs',
          duration: 'Jan 2026 – May 2026',
          description:
            'Implemented responsive form validation and unit tests for internal customer support tools.',
        },
      ],
      education: [
        {
          degree: 'B.E. in Computer Engineering',
          school: 'Pune Institute of Computer Technology',
          year: '2022 – 2026',
        },
      ],
      projects: [
        {
          name: 'CampusStudy Hub',
          technologies: 'React, Express, MongoDB',
          description: 'Peer-to-peer note sharing platform used by 400+ students in the department.',
          link: '',
        },
      ],
      certifications: [
        {
          name: 'AWS Certified Cloud Practitioner',
          issuer: 'Amazon Web Services',
          date: '2026',
          link: '',
        },
      ],
      languages: [{ name: 'English', level: 'Fluent' }],
      achievements: [],
      volunteering: [
        {
          role: 'Student Mentor',
          organization: 'CodeClub PICT',
          duration: '2024 – 2025',
          description: 'Conducted weekly JavaScript workshops for first-year students.',
        },
      ],
      interests: ['Competitive Programming', 'Badminton'],
      customSections: [],
    },
  },
  {
    id: 'exec-lead',
    category: 'Leadership',
    level: 'Executive',
    template: 'executive',
    title: 'VP of Marketing & Growth',
    summary: 'Revenue-focused leadership, brand strategy, and cross-functional team scaling.',
    resume: {
      name: 'David Mercer',
      role: 'VP of Marketing',
      email: 'david.mercer@example.com',
      phone: '+1 212 555 0148',
      location: 'New York, NY',
      summary:
        'Marketing executive with 10+ years scaling B2B SaaS demand generation, product positioning, and global go-to-market teams from Series A through Series C.',
      skills: 'Go-To-Market Strategy, Demand Generation, Product Positioning, Team Leadership, Analytics',
      experience: [
        {
          position: 'VP of Marketing',
          company: 'MetricFlow Inc.',
          duration: '2021 – Present',
          description:
            'Scaled inbound pipeline 2.4x over 3 years while reducing customer acquisition cost by 22% across North America and EMEA.',
        },
      ],
      education: [
        {
          degree: 'M.B.A. in Marketing & Strategy',
          school: 'NYU Stern School of Business',
          year: '2014 – 2016',
        },
      ],
      projects: [],
      certifications: [],
      languages: [{ name: 'English', level: 'Native' }],
      achievements: [],
      volunteering: [],
      interests: ['Mentoring Startups', 'Marathon Running'],
      customSections: [],
    },
  },
]

const CATEGORIES = ['All', 'Engineering', 'Design', 'Entry-Level', 'Leadership']

export default function ResumeExamples({ onUseExample }) {
  const [filter, setFilter] = useState('All')

  const filtered =
    filter === 'All'
      ? EXAMPLES
      : EXAMPLES.filter((ex) => ex.category === filter)

  return (
    <section id="examples" className="bg-white border-t border-[#1f1b16]/10">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-20">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-teal-800">Resume examples</p>
            <h2 className="text-3xl font-medium text-[#1f1b16] mt-2 tracking-tight">
              Start from a proven industry example
            </h2>
            <p className="text-[#5e554a] mt-2">
              Load any example directly into the Karyvo editor and customize it with your own experience.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`h-8 px-3.5 rounded-lg text-xs font-medium border transition-colors ${
                  filter === cat
                    ? 'bg-[#1f1b16] text-[#fdfbf7] border-[#1f1b16]'
                    : 'bg-white text-[#5e554a] border-[#1f1b16]/15 hover:border-[#1f1b16]/30'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filtered.map((ex) => (
            <article
              key={ex.id}
              className="min-w-0 border border-[#1f1b16]/10 rounded-xl p-5 flex flex-col justify-between bg-[#fdfbf7] hover:border-[#1f1b16]/25 transition-colors"
            >
              <div className="min-w-0">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-medium bg-teal-50 text-teal-800 px-2.5 py-0.5 rounded-md">
                    {ex.category}
                  </span>
                  <span className="font-mono-meta text-xs text-[#7b7266]">
                    {ex.level}
                  </span>
                </div>

                <h3 className="font-medium text-[#1f1b16] text-base">
                  {ex.title}
                </h3>
                <p className="text-xs text-[#5e554a] mt-2 leading-relaxed">
                  {ex.summary}
                </p>

                <div className="mt-4 pt-3 border-t border-[#1f1b16]/10 text-xs text-[#7b7266] space-y-1">
                  <p className="font-medium text-[#1f1b16]">{ex.resume.name}</p>
                  <p className="truncate">{ex.resume.skills}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onUseExample(ex)}
                className="mt-5 w-full h-9 bg-white border border-[#1f1b16]/15 text-[#1f1b16] rounded-lg text-xs font-medium hover:bg-[#1f1b16] hover:text-[#fdfbf7] hover:border-[#1f1b16] transition-colors inline-flex items-center justify-center gap-1.5"
              >
                <span>Use example</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
