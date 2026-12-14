export function emptyResume() {
  return {
    name: '',
    role: '',
    email: '',
    phone: '',
    location: '',
    photo: null,
    summary: '',
    skills: '',
    education: [],
    experience: [],
    projects: [],
    certifications: [],
    languages: [],
    achievements: [],
    volunteering: [],
    interests: [],
    customSections: [],
  }
}

const ARRAY_FIELDS = [
  'education',
  'experience',
  'projects',
  'certifications',
  'languages',
  'achievements',
  'volunteering',
  'interests',
  'customSections',
]

/**
 * Ensures a resume object — including ones saved before newer fields existed —
 * always has every field in the shape the UI expects.
 */
export function sanitizeResume(raw) {
  const merged = { ...emptyResume(), ...(raw || {}) }
  ARRAY_FIELDS.forEach((key) => {
    if (!Array.isArray(merged[key])) {
      merged[key] = []
    }
  })
  return merged
}

export const DEFAULT_SECTION_ORDER = [
  'summary',
  'skills',
  'education',
  'experience',
  'projects',
  'certifications',
  'languages',
  'achievements',
  'volunteering',
  'interests',
  'custom',
]

export const SECTION_LABELS = {
  summary: 'Summary',
  skills: 'Skills',
  education: 'Education',
  experience: 'Work Experience',
  projects: 'Projects',
  certifications: 'Certifications',
  languages: 'Languages',
  achievements: 'Achievements',
  volunteering: 'Volunteer Experience',
  interests: 'Interests',
  custom: 'Custom Sections',
}

export function sanitizeSectionOrder(raw) {
  if (!Array.isArray(raw)) return [...DEFAULT_SECTION_ORDER]
  const valid = [...new Set(raw.filter((key) => DEFAULT_SECTION_ORDER.includes(key)))]
  const missing = DEFAULT_SECTION_ORDER.filter((key) => !valid.includes(key))
  return [...valid, ...missing]
}

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024 // 5MB upload limit before compression

/**
 * Compresses and resizes an uploaded image file to a lightweight JPEG data URL
 * (max 400x400px) so it fits safely in localStorage without hitting quota limits.
 */
export function compressImageToDataUrl(file, maxSize = 400, quality = 0.85) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Could not read image file.'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Invalid or corrupted image file.'))
      img.onload = () => {
        let { width, height } = img
        if (width > maxSize || height > maxSize) {
          if (width > height) {
            height = Math.round((height * maxSize) / width)
            width = maxSize
          } else {
            width = Math.round((width * maxSize) / height)
            height = maxSize
          }
        }
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(reader.result)
          return
        }
        ctx.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}
