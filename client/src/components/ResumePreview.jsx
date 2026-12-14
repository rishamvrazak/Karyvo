export const TEMPLATES = [
  { id: 'modern', label: 'Modern' },
  { id: 'minimal', label: 'Minimal' },
  { id: 'professional', label: 'Professional' },
  { id: 'executive', label: 'Executive' },
  { id: 'creative', label: 'Creative' },
  { id: 'technical', label: 'Technical' },
  { id: 'academic', label: 'Academic' },
  { id: 'compact', label: 'Compact' },
]

export default function ResumePreview({ resume, template, sectionOrder }) {
  const isCompact = template === 'compact'
  const isCreative = template === 'creative'
  const isTechnical = template === 'technical'
  const isAcademic = template === 'academic'
  const isExecutive = template === 'executive'

  const sectionMargin = isCompact ? 'mt-4' : 'mt-7'
  const itemMargin = isCompact ? 'mt-2.5' : 'mt-4'

  const headingPlain = `font-bold uppercase tracking-wider ${
    isCompact ? 'text-xs' : 'text-sm'
  } ${
    template === 'modern'
      ? 'text-teal-700'
      : template === 'professional'
        ? 'text-slate-800 border-b border-slate-300 pb-1.5'
        : isExecutive
          ? 'text-slate-900 border-b-2 border-amber-600 pb-1'
          : isTechnical
            ? 'font-mono text-emerald-700 border-b border-emerald-200 pb-1'
            : isAcademic
              ? 'font-serif text-gray-900 border-b border-gray-800 pb-1'
              : isCompact
                ? 'text-slate-800 border-b border-gray-300 pb-1'
                : 'text-gray-800'
  }`

  const headingBordered = `font-bold uppercase tracking-wider border-b pb-1.5 ${
    isCompact ? 'text-xs' : 'text-sm'
  } ${
    template === 'modern'
      ? 'border-teal-200 text-teal-700'
      : template === 'professional'
        ? 'border-slate-500 text-slate-800'
        : isExecutive
          ? 'border-amber-600 text-slate-900'
          : isTechnical
            ? 'font-mono border-emerald-200 text-emerald-700'
            : isAcademic
              ? 'font-serif border-gray-800 text-gray-900'
              : isCompact
                ? 'border-gray-300 text-slate-800'
                : 'border-gray-200 text-gray-800'
  }`

  const skillsList = resume.skills
    ? resume.skills.split(/[,;\n]/).map((s) => s.trim()).filter(Boolean)
    : []

  const sectionRenderers = {
    summary: resume.summary ? (
      <div key="summary" className={isCreative ? 'mb-6' : ''}>
        <h3 className={headingPlain}>Professional Summary</h3>
        <p className={`text-gray-700 ${isCompact ? 'text-xs mt-1.5' : 'text-sm mt-3'} leading-relaxed break-words [overflow-wrap:anywhere] whitespace-pre-wrap`}>
          {resume.summary}
        </p>
      </div>
    ) : null,

    skills: resume.skills ? (
      <div key="skills" className={sectionMargin}>
        <h3 className={headingPlain}>Skills</h3>
        {isTechnical && skillsList.length > 0 ? (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {skillsList.map((skill, idx) => (
              <span
                key={idx}
                className="font-mono text-xs bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded"
              >
                {skill}
              </span>
            ))}
          </div>
        ) : (
          <p className={`text-gray-700 ${isCompact ? 'text-xs mt-1.5' : 'text-sm mt-3'} leading-relaxed break-words [overflow-wrap:anywhere] whitespace-pre-wrap`}>
            {resume.skills}
          </p>
        )}
      </div>
    ) : null,

    education: resume.education.some((item) => item.degree || item.school || item.year) ? (
      <div key="education" className={sectionMargin}>
        <h3 className={headingBordered}>Education</h3>
        {resume.education.map(
          (item, index) =>
            (item.degree || item.school || item.year) && (
              <div key={index} className={itemMargin}>
                <div className="flex flex-wrap justify-between items-baseline gap-2">
                  <h4 className={`font-semibold break-words ${isCompact ? 'text-sm' : ''}`}>
                    {item.degree}
                  </h4>
                  {item.year && (
                    <span className="text-xs text-gray-500 shrink-0">{item.year}</span>
                  )}
                </div>
                {item.school && (
                  <p className={`${isCompact ? 'text-xs' : 'text-sm'} text-gray-600 break-words`}>
                    {item.school}
                  </p>
                )}
              </div>
            )
        )}
      </div>
    ) : null,

    experience: resume.experience.some(
      (item) => item.position || item.company || item.duration || item.description
    ) ? (
      <div key="experience" className={sectionMargin}>
        <h3 className={headingBordered}>Work Experience</h3>
        {resume.experience.map(
          (item, index) =>
            (item.position || item.company || item.duration || item.description) && (
              <div key={index} className={itemMargin}>
                <div className="flex flex-wrap justify-between items-baseline gap-2">
                  <h4 className={`font-semibold break-words ${isCompact ? 'text-sm' : ''}`}>
                    {item.position}
                  </h4>
                  {item.duration && (
                    <span className="text-xs text-gray-500 shrink-0">{item.duration}</span>
                  )}
                </div>
                {item.company && (
                  <p className={`${isCompact ? 'text-xs' : 'text-sm'} text-gray-600 break-words`}>
                    {item.company}
                  </p>
                )}
                {item.description && (
                  <p className={`${isCompact ? 'text-xs mt-1' : 'text-sm mt-2'} text-gray-700 leading-relaxed break-words [overflow-wrap:anywhere] whitespace-pre-wrap`}>
                    {item.description}
                  </p>
                )}
              </div>
            )
        )}
      </div>
    ) : null,

    projects: resume.projects.some(
      (item) => item.name || item.technologies || item.description || item.link
    ) ? (
      <div key="projects" className={sectionMargin}>
        <h3 className={headingBordered}>Projects</h3>
        {resume.projects.map(
          (item, index) =>
            (item.name || item.technologies || item.description || item.link) && (
              <div key={index} className={itemMargin}>
                <h4 className={`font-semibold break-words ${isCompact ? 'text-sm' : ''}`}>
                  {item.name}
                </h4>
                {item.technologies && (
                  <p className={`${isCompact ? 'text-xs' : 'text-sm'} ${isTechnical ? 'font-mono text-emerald-700' : 'text-gray-600'} break-words`}>
                    {item.technologies}
                  </p>
                )}
                {item.description && (
                  <p className={`${isCompact ? 'text-xs mt-1' : 'text-sm mt-2'} text-gray-700 leading-relaxed break-words [overflow-wrap:anywhere] whitespace-pre-wrap`}>
                    {item.description}
                  </p>
                )}
                {item.link && (
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-teal-600 break-all"
                  >
                    {item.link}
                  </a>
                )}
              </div>
            )
        )}
      </div>
    ) : null,

    certifications: resume.certifications.some(
      (item) => item.name || item.issuer || item.date || item.link
    ) ? (
      <div key="certifications" className={sectionMargin}>
        <h3 className={headingBordered}>Certifications</h3>
        {resume.certifications.map(
          (item, index) =>
            (item.name || item.issuer || item.date || item.link) && (
              <div key={index} className={itemMargin}>
                <div className="flex flex-wrap justify-between items-baseline gap-2">
                  <h4 className={`font-semibold break-words ${isCompact ? 'text-sm' : ''}`}>
                    {item.name}
                  </h4>
                  {item.date && (
                    <span className="text-xs text-gray-500 shrink-0">{item.date}</span>
                  )}
                </div>
                {item.issuer && (
                  <p className={`${isCompact ? 'text-xs' : 'text-sm'} text-gray-600 break-words`}>
                    {item.issuer}
                  </p>
                )}
                {item.link && (
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-teal-600 break-all"
                  >
                    View Credential
                  </a>
                )}
              </div>
            )
        )}
      </div>
    ) : null,

    languages: resume.languages.some((item) => item.name || item.level) ? (
      <div key="languages" className={sectionMargin}>
        <h3 className={headingBordered}>Languages</h3>
        <div className={`${isCompact ? 'mt-2' : 'mt-3'} flex flex-wrap gap-x-6 gap-y-1.5`}>
          {resume.languages.map(
            (item, index) =>
              (item.name || item.level) && (
                <div key={index} className={isCompact ? 'text-xs' : 'text-sm'}>
                  <span className="font-semibold text-gray-800 break-words">{item.name}</span>
                  {item.level && <span className="text-gray-500"> — {item.level}</span>}
                </div>
              )
          )}
        </div>
      </div>
    ) : null,

    achievements: resume.achievements.some(
      (item) => item.title || item.issuer || item.date || item.description
    ) ? (
      <div key="achievements" className={sectionMargin}>
        <h3 className={headingBordered}>Achievements</h3>
        {resume.achievements.map(
          (item, index) =>
            (item.title || item.issuer || item.date || item.description) && (
              <div key={index} className={itemMargin}>
                <h4 className={`font-semibold break-words ${isCompact ? 'text-sm' : ''}`}>
                  {item.title}
                </h4>
                {(item.issuer || item.date) && (
                  <p className={`${isCompact ? 'text-xs' : 'text-sm'} text-gray-600 break-words`}>
                    {[item.issuer, item.date].filter(Boolean).join(' • ')}
                  </p>
                )}
                {item.description && (
                  <p className={`${isCompact ? 'text-xs mt-1' : 'text-sm mt-2'} text-gray-700 leading-relaxed break-words [overflow-wrap:anywhere] whitespace-pre-wrap`}>
                    {item.description}
                  </p>
                )}
              </div>
            )
        )}
      </div>
    ) : null,

    volunteering: resume.volunteering.some(
      (item) => item.role || item.organization || item.duration || item.description
    ) ? (
      <div key="volunteering" className={sectionMargin}>
        <h3 className={headingBordered}>Volunteer Experience</h3>
        {resume.volunteering.map(
          (item, index) =>
            (item.role || item.organization || item.duration || item.description) && (
              <div key={index} className={itemMargin}>
                <div className="flex flex-wrap justify-between items-baseline gap-2">
                  <h4 className={`font-semibold break-words ${isCompact ? 'text-sm' : ''}`}>
                    {item.role}
                  </h4>
                  {item.duration && (
                    <span className="text-xs text-gray-500 shrink-0">{item.duration}</span>
                  )}
                </div>
                {item.organization && (
                  <p className={`${isCompact ? 'text-xs' : 'text-sm'} text-gray-600 break-words`}>
                    {item.organization}
                  </p>
                )}
                {item.description && (
                  <p className={`${isCompact ? 'text-xs mt-1' : 'text-sm mt-2'} text-gray-700 leading-relaxed break-words [overflow-wrap:anywhere] whitespace-pre-wrap`}>
                    {item.description}
                  </p>
                )}
              </div>
            )
        )}
      </div>
    ) : null,

    interests: resume.interests.length > 0 ? (
      <div key="interests" className={sectionMargin}>
        <h3 className={headingBordered}>Interests</h3>
        <p className={`text-gray-700 ${isCompact ? 'text-xs mt-1.5' : 'text-sm mt-3'} leading-relaxed break-words [overflow-wrap:anywhere]`}>
          {resume.interests.join(' • ')}
        </p>
      </div>
    ) : null,

    custom: resume.customSections.some((item) => item.title || item.content) ? (
      <div key="custom">
        {resume.customSections.map(
          (item) =>
            (item.title || item.content) && (
              <div key={item.id} className={sectionMargin}>
                <h3 className={headingBordered}>{item.title || 'Additional Information'}</h3>
                <p className={`text-gray-700 ${isCompact ? 'text-xs mt-1.5' : 'text-sm mt-3'} leading-relaxed break-words [overflow-wrap:anywhere] whitespace-pre-wrap`}>
                  {item.content}
                </p>
              </div>
            )
        )}
      </div>
    ) : null,
  }

  // CREATIVE TEMPLATE: Distinct 2-column sidebar layout
  if (isCreative) {
    const sidebarKeys = ['skills', 'languages', 'interests']
    const sidebarSections = sectionOrder
      .filter((k) => sidebarKeys.includes(k))
      .map((k) => {
        if (k === 'skills' && resume.skills) {
          return (
            <div key="skills" className="mt-6">
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-200 border-b border-slate-700 pb-1.5">
                Skills
              </h3>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {skillsList.map((skill, idx) => (
                  <span
                    key={idx}
                    className="text-xs bg-slate-800/80 text-slate-100 px-2 py-0.5 rounded"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )
        }
        if (k === 'languages' && resume.languages.some((l) => l.name || l.level)) {
          return (
            <div key="languages" className="mt-6">
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-200 border-b border-slate-700 pb-1.5">
                Languages
              </h3>
              <ul className="mt-2.5 space-y-1 text-xs text-slate-100">
                {resume.languages.map(
                  (l, idx) =>
                    (l.name || l.level) && (
                      <li key={idx}>
                        <span className="font-semibold">{l.name}</span>
                        {l.level ? ` (${l.level})` : ''}
                      </li>
                    )
                )}
              </ul>
            </div>
          )
        }
        if (k === 'interests' && resume.interests.length > 0) {
          return (
            <div key="interests" className="mt-6">
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-200 border-b border-slate-700 pb-1.5">
                Interests
              </h3>
              <p className="mt-2.5 text-xs text-slate-100 leading-relaxed">
                {resume.interests.join(' • ')}
              </p>
            </div>
          )
        }
        return null
      })
      .filter(Boolean)

    const mainSections = sectionOrder
      .filter((k) => !sidebarKeys.includes(k))
      .map((k) => sectionRenderers[k])
      .filter(Boolean)

    return (
      <div
        id="resume-preview"
        className="w-full max-w-[794px] mx-auto min-w-0 bg-white shadow-lg border border-gray-200 grid grid-cols-1 md:grid-cols-[240px_1fr] print:grid-cols-[240px_1fr]"
      >
        <aside className="bg-slate-950 text-white p-6 flex flex-col">
          {resume.photo && (
            <img
              src={resume.photo}
              alt="Profile"
              className="w-24 h-24 rounded-full object-cover border-4 border-slate-400 mx-auto mb-4"
            />
          )}
          <div className="text-center md:text-left">
            <h1 className="text-2xl font-bold break-words leading-tight">
              {resume.name || 'Your Name'}
            </h1>
            {resume.role && (
              <p className="text-slate-300 text-sm font-medium mt-1.5 break-words">
                {resume.role}
              </p>
            )}
          </div>

          {(resume.email || resume.phone || resume.location) && (
            <div className="mt-6 space-y-1.5 text-xs text-slate-100 border-t border-slate-800 pt-4 break-all">
              {resume.email && <p>{resume.email}</p>}
              {resume.phone && <p>{resume.phone}</p>}
              {resume.location && <p>{resume.location}</p>}
            </div>
          )}

          {sidebarSections}
        </aside>

        <div className="p-8 min-w-0">
          {mainSections}
        </div>
      </div>
    )
  }

  // CONTAINER CLASSES FOR REMAINING 7 TEMPLATES
  const containerClass =
    template === 'modern'
      ? 'p-10 border-t-8 border-t-teal-600'
      : template === 'minimal'
        ? 'p-12 border-gray-100'
        : template === 'professional'
          ? 'p-10 border-gray-300'
          : isExecutive
            ? 'p-10 border-t-4 border-t-amber-600 border-gray-300'
            : isTechnical
              ? 'p-9 border-l-4 border-l-emerald-600 border-gray-200'
              : isAcademic
                ? 'p-11 border-gray-300 font-serif'
                : 'p-7 border-gray-300' // compact

  return (
    <div
      id="resume-preview"
      className={`w-full max-w-[794px] min-h-0 mx-auto min-w-0 bg-white shadow-lg border ${containerClass}`}
    >
      {/* PERSONAL DETAILS HEADER */}
      <div
        className={
          template === 'modern'
            ? '-mx-10 -mt-10 mb-8 bg-slate-900 px-10 py-8 text-white'
            : template === 'minimal'
              ? 'mb-8 border-b border-gray-200 pb-6'
              : template === 'professional'
                ? 'mb-8 text-center border-b-2 border-slate-700 pb-6'
                : isExecutive
                  ? 'mb-6 border-b-2 border-slate-900 pb-5'
                  : isTechnical
                    ? 'mb-6 bg-slate-50 border border-slate-200 rounded-lg p-5'
                    : isAcademic
                      ? 'mb-6 text-center border-b border-gray-800 pb-5'
                      : 'mb-4 border-b border-gray-300 pb-3'
        }
      >
        <div
          className={`flex ${
            template === 'professional' || isAcademic
              ? 'flex-col items-center text-center'
              : 'items-center gap-5'
          }`}
        >
          {resume.photo && (
            <img
              src={resume.photo}
              alt="Profile"
              className={`rounded-full object-cover border-4 shrink-0 ${
                template === 'modern'
                  ? 'border-teal-400'
                  : isExecutive
                    ? 'border-amber-600'
                    : isTechnical
                      ? 'border-emerald-500'
                      : 'border-gray-200'
              } ${
                template === 'professional' || isAcademic
                  ? 'w-24 h-24 mb-3'
                  : isCompact
                    ? 'w-14 h-14'
                    : 'w-20 h-20'
              }`}
            />
          )}
          <div className="min-w-0 flex-1">
            <h1
              className={`font-bold break-words ${
                isCompact ? 'text-2xl' : 'text-3xl'
              } ${
                template === 'modern'
                  ? 'text-white'
                  : isExecutive
                    ? 'text-slate-900 tracking-tight'
                    : 'text-gray-900'
              }`}
            >
              {resume.name}
            </h1>

            {resume.role && (
              <h2
                className={`font-medium mt-1.5 break-words ${
                  isCompact ? 'text-sm' : 'text-base'
                } ${
                  template === 'modern'
                    ? 'text-teal-300'
                    : isExecutive
                      ? 'text-amber-700 uppercase tracking-wider text-xs mt-2'
                      : isTechnical
                        ? 'font-mono text-emerald-700 text-sm'
                        : template === 'minimal'
                          ? 'text-gray-600'
                          : 'text-slate-700'
                }`}
              >
                {resume.role}
              </h2>
            )}

            <p
              className={`${isCompact ? 'text-xs mt-1.5' : 'text-sm mt-2.5'} break-words ${
                template === 'modern' ? 'text-slate-300' : 'text-gray-500'
              }`}
            >
              {[resume.email, resume.phone, resume.location]
                .filter(Boolean)
                .join(' | ')}
            </p>
          </div>
        </div>
      </div>

      {/* REORDERABLE SECTIONS */}
      {sectionOrder.map((key) => sectionRenderers[key]).filter(Boolean)}
    </div>
  )
}
