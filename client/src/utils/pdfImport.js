import * as pdfjsLib from 'pdfjs-dist'
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { emptyResume } from './resumeHelpers'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker

/**
 * Extracts text lines from a PDF File using pdfjs-dist.
 * Throws a descriptive error for encrypted, corrupted, or scanned/image-only PDFs.
 */
export async function extractTextFromPdf(file) {
  if (!file || file.type !== 'application/pdf') {
    throw new Error('Please select a valid PDF file.')
  }

  const arrayBuffer = await file.arrayBuffer()
  let pdf
  try {
    pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
  } catch (err) {
    throw new Error(
      err?.name === 'PasswordException'
        ? 'This PDF is password-protected and cannot be imported.'
        : 'Could not read this PDF file. It may be corrupted or unsupported.'
    )
  }

  const pageTexts = []
  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum)
    const textContent = await page.getTextContent()
    // Group text items into lines based on Y coordinate proximity
    const lines = []
    let currentLine = []
    let lastY = null

    for (const item of textContent.items) {
      if (!('str' in item)) continue
      const y = item.transform?.[5]
      if (lastY !== null && y !== undefined && Math.abs(y - lastY) > 4) {
        const joined = currentLine.join(' ').trim()
        if (joined) lines.push(joined)
        currentLine = []
      }
      if (item.str.trim()) {
        currentLine.push(item.str.trim())
      }
      if (y !== undefined) lastY = y
    }
    const lastJoined = currentLine.join(' ').trim()
    if (lastJoined) lines.push(lastJoined)
    pageTexts.push(lines.join('\n'))
  }

  const fullText = pageTexts.join('\n').trim()
  if (fullText.length < 30) {
    throw new Error(
      'No selectable text was found in this PDF. It appears to be a scanned image or image-only PDF.'
    )
  }

  return fullText
}

const SECTION_HEADINGS = {
  summary: /^(professional\s+summary|summary|profile|about(\s+me)?|objective)$/i,
  skills: /^(skills|technical\s+skills|core\s+competencies|technologies)$/i,
  experience: /^(work\s+experience|experience|employment(\s+history)?|professional\s+experience)$/i,
  education: /^(education|academic\s+background|qualifications)$/i,
  projects: /^(projects|personal\s+projects|key\s+projects)$/i,
  certifications: /^(certifications|certificates|licenses(\s+&\s+certifications)?)$/i,
  languages: /^(languages)$/i,
  achievements: /^(achievements|awards|honors(\s+&\s+awards)?)$/i,
  volunteering: /^(volunteer(\s+experience)?|volunteering|community\s+service)$/i,
  interests: /^(interests|hobbies)$/i,
}

function detectHeading(line) {
  const cleaned = line.replace(/[:\-–—•|]+$/, '').trim()
  if (cleaned.length > 45) return null
  for (const [key, regex] of Object.entries(SECTION_HEADINGS)) {
    if (regex.test(cleaned)) return key
  }
  return null
}

/**
 * Best-effort heuristic parser to map extracted PDF text into ResumeAI fields.
 * Users always review and edit the result before applying.
 */
export function parseResumeText(rawText) {
  const result = emptyResume()
  const lines = rawText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)

  // Contact info extraction
  const emailMatch = rawText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)
  if (emailMatch) result.email = emailMatch[0]

  const phoneMatch = rawText.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?)?\d{3,5}[\s.-]?\d{4}/)
  if (phoneMatch && phoneMatch[0].replace(/\D/g, '').length >= 7) {
    result.phone = phoneMatch[0].trim()
  }

  // First non-contact line is usually the name; second short line is often role
  const topLines = lines.slice(0, 6)
  for (const line of topLines) {
    if (detectHeading(line)) break
    if (!result.name && !line.includes('@') && !/\d{4,}/.test(line) && line.length <= 50) {
      result.name = line
      continue
    }
    if (result.name && !result.role && !line.includes('@') && !/\d{4,}/.test(line) && line.length <= 60) {
      result.role = line
      break
    }
  }

  // Bucket lines by detected section heading
  const buckets = {}
  let currentSection = null
  for (const line of lines) {
    const heading = detectHeading(line)
    if (heading) {
      currentSection = heading
      if (!buckets[currentSection]) buckets[currentSection] = []
      continue
    }
    if (currentSection) {
      buckets[currentSection].push(line)
    }
  }

  if (buckets.summary?.length) {
    result.summary = buckets.summary.join(' ')
  }

  if (buckets.skills?.length) {
    result.skills = buckets.skills.join(', ').replace(/\s*,\s*/g, ', ')
  }

  if (buckets.experience?.length) {
    result.experience = [
      {
        position: buckets.experience[0] || '',
        company: '',
        duration: '',
        description: buckets.experience.slice(1).join('\n'),
      },
    ]
  }

  if (buckets.education?.length) {
    result.education = [
      {
        degree: buckets.education[0] || '',
        school: buckets.education[1] || '',
        year: buckets.education.slice(2).join(' '),
      },
    ]
  }

  if (buckets.projects?.length) {
    result.projects = [
      {
        name: buckets.projects[0] || '',
        technologies: '',
        description: buckets.projects.slice(1).join('\n'),
        link: '',
      },
    ]
  }

  if (buckets.certifications?.length) {
    result.certifications = buckets.certifications.slice(0, 5).map((line) => ({
      name: line,
      issuer: '',
      date: '',
      link: '',
    }))
  }

  if (buckets.languages?.length) {
    result.languages = buckets.languages
      .join(', ')
      .split(/[,;]/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 8)
      .map((name) => ({ name, level: '' }))
  }

  if (buckets.interests?.length) {
    result.interests = buckets.interests
      .join(', ')
      .split(/[,;•]/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 12)
  }

  const warnings = []
  if (!result.name) warnings.push('Could not reliably detect full name.')
  if (!buckets.experience && !buckets.education) {
    warnings.push('Section headings were not clearly detected; please review the extracted text below.')
  }

  return { extracted: result, warnings }
}
