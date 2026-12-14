import { useCallback, useEffect, useRef, useState } from 'react'
import {
  emptyResume,
  sanitizeResume,
  DEFAULT_SECTION_ORDER,
  sanitizeSectionOrder,
  MAX_PHOTO_BYTES,
  compressImageToDataUrl,
} from '../utils/resumeHelpers'
import SortableSectionList from './SortableSectionList'
import ResumePreview, { TEMPLATES } from './ResumePreview'
import { extractTextFromPdf, parseResumeText } from '../utils/pdfImport'
import PdfImportModal from './PdfImportModal'
import AuthModal from './AuthModal'
import ShareModal from './ShareModal'
import Toast from './Toast'
import BrandLogo from './BrandLogo'
import {
  getCurrentUser,
  logout as authLogout,
  fetchCloudResumes,
  upsertCloudResume,
  deleteCloudResume,
  toggleResumeShare,
} from '../utils/authAndStorage'

export default function ResumeBuilder({
  onBack,
  initialTemplate = 'modern',
  initialResume = null,
}) {
  const [template, setTemplate] = useState(initialTemplate)
  const [resume, setResume] = useState(() =>
    initialResume ? sanitizeResume(initialResume) : emptyResume()
  )
  const [sectionOrder, setSectionOrder] = useState(() => [...DEFAULT_SECTION_ORDER])

  const [savedResumes, setSavedResumes] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('resumeai_saved_resumes') || '[]')
    } catch {
      return []
    }
  })
  const [resumeId, setResumeId] = useState(null)
  const [view, setView] = useState('editor')
  const [mobileTab, setMobileTab] = useState('editor') // 'editor' | 'preview'
  const [librarySearch, setLibrarySearch] = useState('')
  const [saveMessage, setSaveMessage] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [atsResult, setAtsResult] = useState(null)
  const [enhancing, setEnhancing] = useState(false)
  const [enhancedText, setEnhancedText] = useState('')
  const [enhanceError, setEnhanceError] = useState('')
  const [enhanceTarget, setEnhanceTarget] = useState(null)
  const [photoError, setPhotoError] = useState('')
  const [interestDraft, setInterestDraft] = useState('')
  const [pdfImporting, setPdfImporting] = useState(false)
  const [pdfError, setPdfError] = useState('')
  const [pdfModalData, setPdfModalData] = useState(null)

  // Auth, Cloud Sync, Sharing & Toast state
  const [user, setUser] = useState(null)
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [shareTarget, setShareTarget] = useState(null)
  const [syncing, setSyncing] = useState(false)
  const [toast, setToast] = useState(null)

  const photoInputRef = useRef(null)
  const pdfInputRef = useRef(null)

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type })
  }, [])

  // Check current auth session on mount & load cloud resumes if signed in
  useEffect(() => {
    let active = true
    getCurrentUser().then((currentUser) => {
      if (!active || !currentUser) return
      setUser(currentUser)
      setSyncing(true)
      fetchCloudResumes(currentUser.id)
        .then((cloudList) => {
          if (active && Array.isArray(cloudList)) {
            setSavedResumes(cloudList)
          }
        })
        .catch(() => {})
        .finally(() => {
          if (active) setSyncing(false)
        })
    })
    return () => {
      active = false
    }
  }, [])

  // Persist the saved-resume collection in this browser (offline/guest support).
  useEffect(() => {
    try {
      localStorage.setItem('resumeai_saved_resumes', JSON.stringify(savedResumes))
    } catch {
      // Storage quota exceeded; ignore silently to avoid render loops
    }
  }, [savedResumes])

  // Auto-update a resume after it has been saved once.
  useEffect(() => {
    if (!resumeId) return
    const updatedItem = {
      id: resumeId,
      name: resume.name.trim() || 'Untitled Resume',
      resume,
      template,
      sectionOrder,
      updatedAt: Date.now(),
    }

    setSavedResumes((previous) =>
      previous.map((item) =>
        item.id === resumeId ? { ...item, ...updatedItem } : item
      )
    )

    if (user) {
      const timer = setTimeout(() => {
        upsertCloudResume(user.id, updatedItem).catch(() => {})
      }, 800)
      return () => clearTimeout(timer)
    }
  }, [resume, template, sectionOrder, resumeId, user])

  async function handleAuthSuccess(loggedInUser) {
    setUser(loggedInUser)
    notify(`Welcome, ${loggedInUser.name}!`)
    setSyncing(true)
    try {
      const cloudList = await fetchCloudResumes(loggedInUser.id)
      // Merge any local guest resumes that aren't in cloud yet
      const cloudIds = new Set(cloudList.map((r) => r.id))
      const localOnly = savedResumes.filter((r) => !cloudIds.has(r.id))
      for (const item of localOnly) {
        await upsertCloudResume(loggedInUser.id, item).catch(() => {})
      }
      const merged = [...localOnly, ...cloudList].sort(
        (a, b) => b.updatedAt - a.updatedAt
      )
      setSavedResumes(merged)
    } catch {
      notify('Signed in, but could not sync cloud resumes.', 'error')
    } finally {
      setSyncing(false)
    }
  }

  async function handleLogout() {
    await authLogout()
    setUser(null)
    notify('Signed out.', 'info')
  }

  async function saveResume() {
    const id = resumeId || `resume-${Date.now()}`
    const now = Date.now()
    const existing = savedResumes.find((item) => item.id === id)
    const savedItem = {
      id,
      name: resume.name.trim() || 'Untitled Resume',
      resume,
      template,
      sectionOrder,
      isShared: existing?.isShared || false,
      shareId: existing?.shareId || null,
      updatedAt: now,
      createdAt: existing?.createdAt || now,
    }

    setSavedResumes((previous) =>
      resumeId
        ? previous.map((item) => (item.id === id ? savedItem : item))
        : [savedItem, ...previous]
    )
    setResumeId(id)
    setSaveMessage(user ? 'Saved to cloud' : 'Saved locally')

    if (user) {
      try {
        await upsertCloudResume(user.id, savedItem)
        notify('Resume saved to cloud!')
      } catch (err) {
        notify(err.message || 'Saved locally, cloud sync failed.', 'error')
      }
    } else {
      notify('Resume saved in this browser!')
    }
    return savedItem
  }

  function openSavedResume(item) {
    setResume(sanitizeResume(item.resume))
    setSectionOrder(sanitizeSectionOrder(item.sectionOrder))
    setTemplate(item.template || 'modern')
    setResumeId(item.id)
    setSaveMessage('Changes auto-save')
    setView('editor')
    setMobileTab('editor')
    setAtsResult(null)
    setPhotoError('')
    setPdfError('')
    setInterestDraft('')
  }

  function createNewResume() {
    setResume(emptyResume())
    setSectionOrder([...DEFAULT_SECTION_ORDER])
    setTemplate('modern')
    setResumeId(null)
    setSaveMessage('')
    setView('editor')
    setMobileTab('editor')
    setAtsResult(null)
    setPhotoError('')
    setPdfError('')
    setInterestDraft('')
  }

  async function deleteSavedResume(id) {
    if (!window.confirm('Delete this saved resume? This cannot be undone.')) {
      return
    }

    setSavedResumes((previous) => previous.filter((item) => item.id !== id))
    if (resumeId === id) {
      setResumeId(null)
      setSaveMessage('')
    }

    if (user) {
      try {
        await deleteCloudResume(id)
      } catch {
        notify('Deleted locally, but cloud delete failed.', 'error')
        return
      }
    }
    notify('Resume deleted.', 'info')
  }

  async function duplicateSavedResume(item) {
    const now = Date.now()
    const copiedResume = {
      ...item,
      id: `resume-${now}`,
      name: `${item.name || 'Untitled Resume'} (Copy)`,
      resume: JSON.parse(JSON.stringify(item.resume)),
      isShared: false,
      shareId: null,
      updatedAt: now,
      createdAt: now,
    }

    setSavedResumes((previous) => [copiedResume, ...previous])
    if (user) {
      await upsertCloudResume(user.id, copiedResume).catch(() => {})
    }
    notify('Resume duplicated!')
  }

  async function renameSavedResume(item) {
    const newName = window.prompt('Enter a new resume name:', item.name)
    if (!newName || !newName.trim()) return

    const updated = { ...item, name: newName.trim(), updatedAt: Date.now() }
    setSavedResumes((previous) =>
      previous.map((r) => (r.id === item.id ? updated : r))
    )
    if (user) {
      await upsertCloudResume(user.id, updated).catch(() => {})
    }
    notify('Resume renamed!')
  }

  async function handleOpenShare(item = null) {
    if (!user) {
      notify('Please sign in to create a shareable link.', 'info')
      setAuthModalOpen(true)
      return
    }
    let target = item
    if (!target) {
      target = savedResumes.find((r) => r.id === resumeId) || (await saveResume())
    }
    setShareTarget(target)
  }

  async function handleToggleShare(id, enabled) {
    try {
      const result = await toggleResumeShare(id, enabled)
      setSavedResumes((previous) =>
        previous.map((item) =>
          item.id === id
            ? { ...item, isShared: result.isShared, shareId: result.shareId }
            : item
        )
      )
      setShareTarget((prev) =>
        prev && prev.id === id
          ? { ...prev, isShared: result.isShared, shareId: result.shareId }
          : prev
      )
      notify(
        result.isShared
          ? 'Public share link enabled!'
          : 'Public share link revoked.',
        result.isShared ? 'success' : 'info'
      )
    } catch (err) {
      notify(err.message || 'Could not update share settings.', 'error')
    }
  }

  // BASIC ATS-STYLE CHECKER (heuristic only; not a real ATS prediction).
  function analyzeResume() {
    const educationComplete = resume.education.some(
      (item) => item.degree.trim() || item.school.trim()
    )
    const experienceComplete = resume.experience.some(
      (item) =>
        item.position.trim() || item.company.trim() || item.description.trim()
    )
    const projectsComplete = resume.projects.some(
      (item) => item.name.trim() || item.description.trim()
    )
    const hasDetailedExperience = resume.experience.some(
      (item) => item.description.trim().length >= 40
    )
    const certificationsComplete = resume.certifications.some(
      (item) => item.name.trim() || item.issuer.trim()
    )
    const languagesComplete = resume.languages.some((item) => item.name.trim())
    const additionalSectionsComplete =
      resume.achievements.length > 0 ||
      resume.volunteering.length > 0 ||
      resume.interests.length > 0 ||
      resume.customSections.length > 0

    const checks = [
      { label: 'Full name', passed: Boolean(resume.name.trim()), weight: 8, advice: 'Add your full name.' },
      { label: 'Professional title', passed: Boolean(resume.role.trim()), weight: 8, advice: 'Add a target role, such as Frontend Developer.' },
      { label: 'Valid email', passed: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resume.email.trim()), weight: 8, advice: 'Add a valid email address.' },
      { label: 'Phone number', passed: resume.phone.replace(/\D/g, '').length >= 7, weight: 5, advice: 'Add a reachable phone number.' },
      { label: 'Location', passed: Boolean(resume.location.trim()), weight: 4, advice: 'Add your city and country.' },
      { label: 'Professional summary', passed: resume.summary.trim().length >= 40, weight: 14, advice: 'Write a focused summary of at least a few sentences.' },
      { label: 'Skills section', passed: resume.skills.split(/[,;\n]/).filter((skill) => skill.trim()).length >= 3, weight: 12, advice: 'List at least three relevant skills.' },
      { label: 'Education section', passed: educationComplete, weight: 12, advice: 'Add your qualification and institution.' },
      { label: 'Work experience', passed: experienceComplete, weight: 12, advice: 'Add relevant work, internship, project or volunteer experience.' },
      { label: 'Projects', passed: projectsComplete, weight: 8, advice: 'Add at least one relevant project with its name and description.' },
      { label: 'Certifications', passed: certificationsComplete, weight: 5, advice: 'Add relevant certifications to strengthen your resume.' },
      { label: 'Detailed achievements', passed: hasDetailedExperience, weight: 5, advice: 'Expand an experience description with responsibilities and results.' },
      { label: 'Languages', passed: languagesComplete, weight: 4, advice: 'Add at least one language you speak and your proficiency.' },
      { label: 'Additional sections', passed: additionalSectionsComplete, weight: 3, advice: 'Consider adding achievements, volunteer work, interests, or a custom section to stand out.' },
    ]

    const basePossible = checks.reduce((total, check) => total + check.weight, 0)
    const baseEarned = checks.reduce(
      (total, check) => total + (check.passed ? check.weight : 0),
      0
    )

    const stopWords = new Set([
      'about', 'after', 'also', 'and', 'are', 'for', 'from', 'have', 'into',
      'its', 'our', 'out', 'the', 'their', 'this', 'that', 'then', 'they',
      'with', 'will', 'you', 'your', 'years', 'year', 'work', 'role', 'team',
      'using', 'use', 'must', 'who', 'what', 'where', 'when', 'which',
    ])
    const jobWords =
      jobDescription.toLowerCase().match(/[a-z][a-z0-9+#.-]{2,}/g) || []
    const keywords = [...new Set(jobWords)]
      .filter((word) => !stopWords.has(word))
      .slice(0, 40)

    const resumeText = [
      resume.name,
      resume.role,
      resume.summary,
      resume.skills,
      ...resume.education.flatMap((item) => [item.degree, item.school, item.year]),
      ...resume.experience.flatMap((item) => [
        item.position, item.company, item.duration, item.description,
      ]),
      ...resume.projects.flatMap((item) => [
        item.name, item.technologies, item.description,
      ]),
      ...resume.certifications.flatMap((item) => [item.name, item.issuer, item.date]),
      ...resume.languages.flatMap((item) => [item.name, item.level]),
      ...resume.achievements.flatMap((item) => [
        item.title, item.issuer, item.date, item.description,
      ]),
      ...resume.volunteering.flatMap((item) => [
        item.role, item.organization, item.duration, item.description,
      ]),
      ...resume.interests,
      ...resume.customSections.flatMap((item) => [item.title, item.content]),
    ]
      .join(' ')
      .toLowerCase()

    const matchedKeywords = keywords.filter((word) => resumeText.includes(word))
    const missingKeywords = keywords.filter((word) => !resumeText.includes(word))
    const hasJobDescription = jobDescription.trim().length > 0
    const keywordRatio = keywords.length ? matchedKeywords.length / keywords.length : 0

    const rawScore = hasJobDescription
      ? baseEarned + Math.round(keywordRatio * 12)
      : baseEarned
    const possibleScore = hasJobDescription ? basePossible + 12 : basePossible
    const score = Math.round((rawScore / possibleScore) * 100)

    const suggestions = checks
      .filter((check) => !check.passed)
      .map((check) => check.advice)

    if (hasJobDescription && missingKeywords.length) {
      suggestions.push(
        `If accurate, include relevant job-description keywords such as: ${missingKeywords.slice(0, 8).join(', ')}.`
      )
    }

    if (!hasJobDescription) {
      suggestions.push('Paste a job description to check keyword overlap for a specific role.')
    }

    setAtsResult({
      score,
      checks,
      matchedKeywords,
      missingKeywords,
      hasJobDescription,
      suggestions,
    })
  }

  function handleChange(event) {
    const { name, value } = event.target
    setResume((previous) => ({ ...previous, [name]: value }))
  }

  // EDUCATION
  function addEducation() {
    setResume((previous) => ({
      ...previous,
      education: [...previous.education, { degree: '', school: '', year: '' }],
    }))
  }
  function updateEducation(index, field, value) {
    setResume((previous) => ({
      ...previous,
      education: previous.education.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }))
  }
  function removeEducation(index) {
    setResume((previous) => ({
      ...previous,
      education: previous.education.filter((_, i) => i !== index),
    }))
  }

  // EXPERIENCE
  function addExperience() {
    setResume((previous) => ({
      ...previous,
      experience: [
        ...previous.experience,
        { position: '', company: '', duration: '', description: '' },
      ],
    }))
  }
  function updateExperience(index, field, value) {
    setResume((previous) => ({
      ...previous,
      experience: previous.experience.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }))
  }
  function removeExperience(index) {
    setResume((previous) => ({
      ...previous,
      experience: previous.experience.filter((_, i) => i !== index),
    }))
  }

  // PROJECTS
  function addProject() {
    setResume((previous) => ({
      ...previous,
      projects: [
        ...previous.projects,
        { name: '', technologies: '', description: '', link: '' },
      ],
    }))
  }
  function updateProject(index, field, value) {
    setResume((previous) => ({
      ...previous,
      projects: previous.projects.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }))
  }
  function removeProject(index) {
    setResume((previous) => ({
      ...previous,
      projects: previous.projects.filter((_, i) => i !== index),
    }))
  }

  // CERTIFICATIONS
  function addCertification() {
    setResume((previous) => ({
      ...previous,
      certifications: [
        ...previous.certifications,
        { name: '', issuer: '', date: '', link: '' },
      ],
    }))
  }
  function updateCertification(index, field, value) {
    setResume((previous) => ({
      ...previous,
      certifications: previous.certifications.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }))
  }
  function removeCertification(index) {
    setResume((previous) => ({
      ...previous,
      certifications: previous.certifications.filter((_, i) => i !== index),
    }))
  }

  // LANGUAGES
  function addLanguage() {
    setResume((previous) => ({
      ...previous,
      languages: [...previous.languages, { name: '', level: '' }],
    }))
  }
  function updateLanguage(index, field, value) {
    setResume((previous) => ({
      ...previous,
      languages: previous.languages.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }))
  }
  function removeLanguage(index) {
    setResume((previous) => ({
      ...previous,
      languages: previous.languages.filter((_, i) => i !== index),
    }))
  }

  // ACHIEVEMENTS
  function addAchievement() {
    setResume((previous) => ({
      ...previous,
      achievements: [
        ...previous.achievements,
        { title: '', issuer: '', date: '', description: '' },
      ],
    }))
  }
  function updateAchievement(index, field, value) {
    setResume((previous) => ({
      ...previous,
      achievements: previous.achievements.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }))
  }
  function removeAchievement(index) {
    setResume((previous) => ({
      ...previous,
      achievements: previous.achievements.filter((_, i) => i !== index),
    }))
  }

  // VOLUNTEER EXPERIENCE
  function addVolunteer() {
    setResume((previous) => ({
      ...previous,
      volunteering: [
        ...previous.volunteering,
        { role: '', organization: '', duration: '', description: '' },
      ],
    }))
  }
  function updateVolunteer(index, field, value) {
    setResume((previous) => ({
      ...previous,
      volunteering: previous.volunteering.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }))
  }
  function removeVolunteer(index) {
    setResume((previous) => ({
      ...previous,
      volunteering: previous.volunteering.filter((_, i) => i !== index),
    }))
  }

  // INTERESTS
  function addInterest() {
    const value = interestDraft.trim()
    if (!value) return
    setResume((previous) => ({
      ...previous,
      interests: [...previous.interests, value],
    }))
    setInterestDraft('')
  }
  function removeInterest(index) {
    setResume((previous) => ({
      ...previous,
      interests: previous.interests.filter((_, i) => i !== index),
    }))
  }

  // CUSTOM SECTIONS
  function addCustomSection() {
    setResume((previous) => ({
      ...previous,
      customSections: [
        ...previous.customSections,
        {
          id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          title: '',
          content: '',
        },
      ],
    }))
  }
  function updateCustomSection(id, field, value) {
    setResume((previous) => ({
      ...previous,
      customSections: previous.customSections.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }))
  }
  function removeCustomSection(id) {
    setResume((previous) => ({
      ...previous,
      customSections: previous.customSections.filter((item) => item.id !== id),
    }))
  }

  // PROFILE PHOTO
  async function handlePhotoChange(event) {
    const file = event.target.files && event.target.files[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setPhotoError('Please upload a valid image file (PNG, JPG, WebP, etc).')
      event.target.value = ''
      return
    }

    if (file.size > MAX_PHOTO_BYTES) {
      setPhotoError('That image is too large. Please use an image under 5MB.')
      event.target.value = ''
      return
    }

    setPhotoError('')
    try {
      const compressed = await compressImageToDataUrl(file)
      setResume((previous) => ({ ...previous, photo: compressed }))
      notify('Profile photo updated!')
    } catch (err) {
      setPhotoError(err.message || 'Could not process that image.')
    }
  }

  function removePhoto() {
    setResume((previous) => ({ ...previous, photo: null }))
    setPhotoError('')
    if (photoInputRef.current) {
      photoInputRef.current.value = ''
    }
  }

  // PDF RESUME IMPORT
  async function handlePdfImport(event) {
    const file = event.target.files && event.target.files[0]
    if (!file) return
    event.target.value = ''

    setPdfError('')
    setPdfImporting(true)
    try {
      const rawText = await extractTextFromPdf(file)
      const { extracted, warnings } = parseResumeText(rawText)
      setPdfModalData({ extracted, rawText, warnings })
    } catch (err) {
      setPdfError(err.message || 'Failed to import PDF.')
    } finally {
      setPdfImporting(false)
    }
  }

  function applyImportedPdf(editedDraft) {
    setResume(sanitizeResume(editedDraft))
    setPdfModalData(null)
    setPdfError('')
    notify('PDF resume imported into editor!')
  }

  // SECTION REORDERING
  function moveSection(key, direction) {
    setSectionOrder((previous) => {
      const index = previous.indexOf(key)
      const target = index + direction
      if (index === -1 || target < 0 || target >= previous.length) return previous
      const next = [...previous]
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }

  async function enhanceText(text, type, index = null) {
    if (!text.trim()) {
      setEnhanceError('Please enter some text first.')
      return
    }

    setEnhancing(true)
    setEnhanceError('')
    setEnhancedText('')
    setEnhanceTarget({ type, index })

    try {
      const response = await fetch('http://localhost:5000/api/enhance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, type }),
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Unable to enhance text.')
      }

      setEnhancedText(data.improvedText)
    } catch (error) {
      setEnhanceError(error.message || 'Could not connect to the AI server.')
    } finally {
      setEnhancing(false)
    }
  }

  function applyEnhancedText() {
    if (!enhanceTarget || !enhancedText) return

    if (enhanceTarget.type === 'summary') {
      setResume((previous) => ({ ...previous, summary: enhancedText }))
    } else if (enhanceTarget.type === 'experience') {
      updateExperience(enhanceTarget.index, 'description', enhancedText)
    }

    setEnhancedText('')
    setEnhanceTarget(null)
    setEnhanceError('')
    notify('AI enhancement applied!')
  }

  function downloadPDF() {
    const originalTitle = document.title
    const fileName = resume.name.trim()
      ? `${resume.name.trim().replace(/[^a-z0-9]+/gi, '_')}_Resume`
      : 'My_Resume'

    document.title = fileName
    window.print()
    document.title = originalTitle
  }

  const placeholders = {
    name: 'Enter your full name',
    role: 'e.g. Frontend Developer',
    email: 'you@example.com',
    phone: '+91 00000 00000',
    location: 'City, Country',
  }

  const filteredResumes = savedResumes
    .slice()
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .filter((item) => {
      if (!librarySearch.trim()) return true
      const q = librarySearch.toLowerCase()
      return (
        (item.name || '').toLowerCase().includes(q) ||
        (item.resume?.role || '').toLowerCase().includes(q)
      )
    })

  // -------------------------------------------------------------------------
  // LIBRARY / DASHBOARD VIEW
  // -------------------------------------------------------------------------
  if (view === 'library') {
    return (
      <div className="min-h-screen bg-slate-50">
        <header className="bg-white border-b px-6 py-4 flex flex-wrap justify-between items-center gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setView('editor')}
              className="text-sm font-medium text-gray-600 hover:text-teal-600 transition"
            >
              ← Back to editor
            </button>
          </div>

          <BrandLogo size="sm" />

          <div className="flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-2 text-xs">
                <span className="hidden sm:inline text-gray-600">
                  Signed in as <strong className="text-gray-900">{user.name}</strong>
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="border border-gray-200 px-3 py-1.5 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="border border-gray-200 px-3.5 py-2 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Sign In
              </button>
            )}
            <button
              type="button"
              onClick={createNewResume}
              className="bg-teal-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-teal-700 transition"
            >
              + New Resume
            </button>
          </div>
        </header>

        <main className="max-w-5xl mx-auto p-6">
          <div className="flex flex-wrap justify-between items-end gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">My Resumes</h2>
              <p className="text-sm text-gray-500 mt-1">
                {user
                  ? syncing
                    ? 'Syncing with cloud...'
                    : 'Synced to your account.'
                  : 'Saved locally in this browser. Sign in to sync & share links.'}
              </p>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <input
                type="search"
                value={librarySearch}
                onChange={(e) => setLibrarySearch(e.target.value)}
                placeholder="Search resumes..."
                className="flex-1 sm:w-60 bg-white border border-gray-200 rounded-xl px-3.5 py-2 text-sm outline-none focus:border-teal-500"
              />
              <span className="text-sm text-gray-500 shrink-0">
                {filteredResumes.length} saved
              </span>
            </div>
          </div>

          {filteredResumes.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900">
                {librarySearch ? 'No matching resumes' : 'No saved resumes yet'}
              </h3>
              <p className="text-sm text-gray-500 mt-2 mb-6">
                {librarySearch
                  ? 'Try a different search term.'
                  : 'Create a resume and save it to see it here.'}
              </p>
              {!librarySearch && (
                <button
                  type="button"
                  onClick={createNewResume}
                  className="bg-teal-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-teal-700"
                >
                  Create your first resume
                </button>
              )}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {filteredResumes.map((item) => (
                <article
                  key={item.id}
                  className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:border-teal-200 transition"
                >
                  <div className="flex justify-between items-start gap-3">
                    <div className="min-w-0 flex items-center gap-3">
                      {item.resume?.photo && (
                        <img
                          src={item.resume.photo}
                          alt=""
                          className="w-10 h-10 rounded-full object-cover border shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <h3 className="font-semibold text-gray-900 break-words">
                          {item.name || 'Untitled Resume'}
                        </h3>
                        <p className="text-sm text-gray-500 mt-0.5 truncate">
                          {item.resume?.role || 'No professional title'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {item.isShared && (
                        <span className="text-xs rounded-full bg-emerald-50 text-emerald-700 px-2.5 py-0.5 font-medium">
                          Shared
                        </span>
                      )}
                      <span className="text-xs rounded-full bg-teal-50 text-teal-700 px-2.5 py-0.5 capitalize font-medium">
                        {item.template || 'modern'}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 mt-4">
                    Updated {new Date(item.updatedAt).toLocaleString()}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-4">
                    <button
                      type="button"
                      onClick={() => openSavedResume(item)}
                      className="flex-1 bg-teal-600 text-white rounded-lg px-3.5 py-2 text-sm font-medium hover:bg-teal-700"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenShare(item)}
                      className="border border-gray-200 text-gray-700 rounded-lg px-3 py-2 text-sm hover:bg-gray-50"
                    >
                      Share
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateSavedResume(item)}
                      className="border border-teal-200 text-teal-600 rounded-lg px-3 py-2 text-sm hover:bg-teal-50"
                    >
                      Duplicate
                    </button>
                    <button
                      type="button"
                      onClick={() => renameSavedResume(item)}
                      className="border border-gray-200 text-gray-700 rounded-lg px-3 py-2 text-sm hover:bg-gray-50"
                    >
                      Rename
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSavedResume(item.id)}
                      className="border border-red-200 text-red-600 rounded-lg px-3 py-2 text-sm hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </main>

        <AuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          onSuccess={handleAuthSuccess}
        />
        <ShareModal
          isOpen={Boolean(shareTarget)}
          onClose={() => setShareTarget(null)}
          resumeItem={shareTarget}
          onToggleShare={handleToggleShare}
          onNotify={notify}
        />
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </div>
    )
  }

  // -------------------------------------------------------------------------
  // EDITOR + LIVE PREVIEW
  // -------------------------------------------------------------------------
  return (
    <div className="min-h-screen bg-slate-50">
      {/* HEADER */}
      <header className="bg-white border-b px-4 sm:px-8 py-3.5 flex flex-wrap justify-between items-center gap-3 sticky top-0 z-20 print:hidden">
        <div className="flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={onBack}
            className="text-gray-500 hover:text-teal-600 text-sm font-medium"
          >
            ← Back
          </button>
          <button
            type="button"
            onClick={() => setView('library')}
            className="text-sm font-medium text-teal-600 hover:text-teal-800"
          >
            My Resumes ({savedResumes.length})
          </button>
        </div>

        <div className="hidden sm:block">
          <BrandLogo size="sm" />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {saveMessage && (
            <span className="hidden xl:inline text-xs text-emerald-600 font-medium mr-1">
              {saveMessage}
            </span>
          )}

          <input
            ref={pdfInputRef}
            type="file"
            accept="application/pdf"
            onChange={handlePdfImport}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => pdfInputRef.current?.click()}
            disabled={pdfImporting}
            className="border border-gray-200 text-gray-700 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium hover:bg-gray-50 disabled:opacity-50 transition"
          >
            {pdfImporting ? 'Importing...' : '↑ Import PDF'}
          </button>

          <button
            type="button"
            onClick={() => handleOpenShare(null)}
            className="border border-gray-200 text-gray-700 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium hover:bg-gray-50 transition"
          >
            Share
          </button>

          <button
            type="button"
            onClick={saveResume}
            className="border border-teal-200 text-teal-700 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium hover:bg-teal-50 transition"
          >
            {resumeId ? 'Save' : 'Save Resume'}
          </button>

          <button
            type="button"
            onClick={downloadPDF}
            className="bg-teal-600 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-medium hover:bg-teal-700 transition"
          >
            ↓ PDF
          </button>

          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              title={`Signed in as ${user.email}`}
              className="border border-gray-200 text-gray-600 px-3 py-2 rounded-xl text-xs font-medium hover:bg-gray-50"
            >
              Sign Out
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="bg-slate-900 text-white px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium hover:bg-slate-700 transition"
            >
              Sign In
            </button>
          )}
        </div>
      </header>

      {/* MOBILE EDITOR / PREVIEW SWITCHER */}
      <div className="lg:hidden bg-white border-b px-4 py-2 flex gap-2 print:hidden">
        <button
          type="button"
          onClick={() => setMobileTab('editor')}
          className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${
            mobileTab === 'editor'
              ? 'bg-teal-600 text-white'
              : 'bg-gray-100 text-gray-700'
          }`}
        >
          Editor
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('preview')}
          className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${
            mobileTab === 'preview'
              ? 'bg-teal-600 text-white'
              : 'bg-gray-100 text-gray-700'
          }`}
        >
          Live Preview
        </button>
      </div>

      {pdfError && (
        <div className="max-w-7xl mx-auto px-6 pt-4 print:hidden">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-center justify-between">
            <span>{pdfError}</span>
            <button
              type="button"
              onClick={() => setPdfError('')}
              className="text-red-500 hover:text-red-800 font-bold ml-4"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto p-4 sm:p-6 grid lg:grid-cols-2 gap-8 print:block print:p-0 print:m-0">
        {/* EDITOR */}
        <section
          className={`bg-white rounded-2xl border border-gray-200 shadow-sm p-6 min-w-0 print:hidden ${
            mobileTab === 'preview' ? 'hidden lg:block' : 'block'
          }`}
        >
          <h2 className="text-2xl font-bold text-gray-900">Personal Information</h2>
          <p className="text-sm text-gray-500 mt-1 mb-6">
            Start by entering your basic details.
          </p>

          <div className="space-y-4">
            {/* PROFILE PHOTO */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Profile Photo
              </label>

              <div className="flex items-center gap-4">
                {resume.photo ? (
                  <img
                    src={resume.photo}
                    alt="Profile preview"
                    className="w-16 h-16 rounded-full object-cover border"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-gray-100 border flex items-center justify-center text-gray-400 text-xs text-center px-1">
                    No photo
                  </div>
                )}

                <div className="flex flex-col gap-2">
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="text-sm"
                  />
                  {resume.photo && (
                    <button
                      type="button"
                      onClick={removePhoto}
                      className="text-sm text-red-600 hover:text-red-800 font-medium text-left"
                    >
                      Remove Photo
                    </button>
                  )}
                </div>
              </div>

              <p className="text-xs text-gray-500 mt-2">
                PNG, JPG, or WebP up to 5MB (automatically optimized).
              </p>

              {photoError && (
                <p className="text-sm text-red-600 mt-2">{photoError}</p>
              )}
            </div>

            {/* PERSONAL DETAILS */}
            {[
              { label: 'Full Name', name: 'name' },
              { label: 'Professional Title', name: 'role' },
              { label: 'Email', name: 'email' },
              { label: 'Phone', name: 'phone' },
              { label: 'Location', name: 'location' },
            ].map((field) => (
              <div key={field.name}>
                <label className="block text-sm font-medium mb-2">
                  {field.label}
                </label>
                <input
                  name={field.name}
                  value={resume[field.name]}
                  onChange={handleChange}
                  placeholder={placeholders[field.name]}
                  className="w-full border rounded-lg px-4 py-3 outline-none focus:border-teal-500 placeholder:text-gray-400"
                />
              </div>
            ))}

            {/* SUMMARY */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Professional Summary
              </label>
              <textarea
                name="summary"
                value={resume.summary}
                onChange={handleChange}
                placeholder="Write a short professional summary..."
                rows="4"
                className="w-full border rounded-lg px-4 py-3 outline-none focus:border-teal-500 placeholder:text-gray-400"
              />
              <button
                type="button"
                onClick={() => enhanceText(resume.summary, 'summary')}
                disabled={enhancing}
                className="mt-2 bg-teal-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-teal-700 disabled:opacity-50"
              >
                {enhancing && enhanceTarget?.type === 'summary'
                  ? 'Enhancing...'
                  : 'Enhance with AI'}
              </button>

              {enhanceError && enhanceTarget?.type === 'summary' && (
                <p className="text-sm text-red-600 mt-2">{enhanceError}</p>
              )}

              {enhancedText && enhanceTarget?.type === 'summary' && (
                <div className="mt-4 border border-teal-200 bg-teal-50 rounded-xl p-4">
                  <h3 className="font-semibold text-teal-800 mb-2">
                    AI Improved Summary
                  </h3>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">
                    {enhancedText}
                  </p>
                  <div className="flex gap-2 mt-4">
                    <button
                      type="button"
                      onClick={applyEnhancedText}
                      className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-teal-700"
                    >
                      Apply Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEnhancedText('')
                        setEnhanceTarget(null)
                        setEnhanceError('')
                      }}
                      className="border px-4 py-2 rounded-lg text-sm"
                    >
                      Discard
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* SKILLS */}
            <div>
              <label className="block text-sm font-medium mb-2">Skills</label>
              <textarea
                name="skills"
                value={resume.skills}
                onChange={handleChange}
                placeholder="e.g. React, JavaScript, HTML, CSS..."
                rows="3"
                className="w-full border rounded-lg px-4 py-3 outline-none focus:border-teal-500 placeholder:text-gray-400"
              />
            </div>

            {/* SECTION ORDER */}
            <div className="border-t pt-6">
              <h2 className="text-xl font-bold mb-1">Section Order</h2>
              <p className="text-sm text-gray-500 mb-4">
                Drag handles (⋮⋮) or use arrows to reorder sections in the live preview and PDF.
              </p>
              <SortableSectionList
                sectionOrder={sectionOrder}
                setSectionOrder={setSectionOrder}
                onMove={moveSection}
              />
            </div>

            {/* EDUCATION EDITOR */}
            <div className="border-t pt-6">
              <h2 className="text-xl font-bold mb-4">Education</h2>
              {resume.education.map((item, index) => (
                <div key={index} className="border rounded-xl p-4 mb-4 space-y-3">
                  <input
                    placeholder="Degree / Qualification"
                    value={item.degree}
                    onChange={(e) => updateEducation(index, 'degree', e.target.value)}
                    className="w-full border rounded-lg px-4 py-3"
                  />
                  <input
                    placeholder="School / University"
                    value={item.school}
                    onChange={(e) => updateEducation(index, 'school', e.target.value)}
                    className="w-full border rounded-lg px-4 py-3"
                  />
                  <input
                    placeholder="Year (e.g. 2024–2027)"
                    value={item.year}
                    onChange={(e) => updateEducation(index, 'year', e.target.value)}
                    className="w-full border rounded-lg px-4 py-3"
                  />
                  <button
                    type="button"
                    onClick={() => removeEducation(index)}
                    className="text-sm text-red-600 hover:text-red-800 font-medium"
                  >
                    Remove Education
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={addEducation}
                className="text-teal-600 font-medium hover:text-teal-800"
              >
                + Add Education
              </button>
            </div>

            {/* EXPERIENCE EDITOR */}
            <div className="border-t pt-6">
              <h2 className="text-xl font-bold mb-4">Work Experience</h2>
              {resume.experience.map((item, index) => (
                <div key={index} className="border rounded-xl p-4 mb-4 space-y-3">
                  <input
                    placeholder="Job Title"
                    value={item.position}
                    onChange={(e) => updateExperience(index, 'position', e.target.value)}
                    className="w-full border rounded-lg px-4 py-3"
                  />
                  <input
                    placeholder="Company"
                    value={item.company}
                    onChange={(e) => updateExperience(index, 'company', e.target.value)}
                    className="w-full border rounded-lg px-4 py-3"
                  />
                  <input
                    placeholder="Duration (e.g. Jan 2025 – Present)"
                    value={item.duration}
                    onChange={(e) => updateExperience(index, 'duration', e.target.value)}
                    className="w-full border rounded-lg px-4 py-3"
                  />
                  <textarea
                    placeholder="Describe your responsibilities and achievements..."
                    value={item.description}
                    onChange={(e) => updateExperience(index, 'description', e.target.value)}
                    className="w-full border rounded-lg px-4 py-3"
                    rows="3"
                  />
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => removeExperience(index)}
                      className="text-sm text-red-600 hover:text-red-800 font-medium"
                    >
                      Remove Experience
                    </button>
                    <button
                      type="button"
                      onClick={() => enhanceText(item.description, 'experience', index)}
                      disabled={enhancing}
                      className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-teal-700 disabled:opacity-50"
                    >
                      {enhancing &&
                      enhanceTarget?.type === 'experience' &&
                      enhanceTarget?.index === index
                        ? 'Enhancing...'
                        : 'Enhance with AI'}
                    </button>
                  </div>

                  {enhanceError &&
                    enhanceTarget?.type === 'experience' &&
                    enhanceTarget?.index === index && (
                      <p className="text-sm text-red-600 mt-2">{enhanceError}</p>
                    )}

                  {enhancedText &&
                    enhanceTarget?.type === 'experience' &&
                    enhanceTarget?.index === index && (
                      <div className="mt-4 border border-teal-200 bg-teal-50 rounded-xl p-4">
                        <h3 className="font-semibold text-teal-800 mb-2">
                          AI Improved Description
                        </h3>
                        <p className="text-sm text-gray-700 whitespace-pre-wrap">
                          {enhancedText}
                        </p>
                        <div className="flex gap-2 mt-4">
                          <button
                            type="button"
                            onClick={applyEnhancedText}
                            className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-teal-700"
                          >
                            Apply Changes
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEnhancedText('')
                              setEnhanceTarget(null)
                              setEnhanceError('')
                            }}
                            className="border px-4 py-2 rounded-lg text-sm"
                          >
                            Discard
                          </button>
                        </div>
                      </div>
                    )}
                </div>
              ))}
              <button
                type="button"
                onClick={addExperience}
                className="text-teal-600 font-medium hover:text-teal-800"
              >
                + Add Experience
              </button>
            </div>

            {/* PROJECTS EDITOR */}
            <div className="border-t pt-6 mt-6">
              <h2 className="text-xl font-bold mb-4">Projects</h2>
              {resume.projects.map((item, index) => (
                <div key={index} className="border rounded-xl p-4 mb-4 space-y-3">
                  <input
                    placeholder="Project Name"
                    value={item.name}
                    onChange={(e) => updateProject(index, 'name', e.target.value)}
                    className="w-full border rounded-lg px-4 py-3"
                  />
                  <input
                    placeholder="Technologies Used (React, Node.js...)"
                    value={item.technologies}
                    onChange={(e) => updateProject(index, 'technologies', e.target.value)}
                    className="w-full border rounded-lg px-4 py-3"
                  />
                  <textarea
                    placeholder="Describe your project..."
                    value={item.description}
                    onChange={(e) => updateProject(index, 'description', e.target.value)}
                    className="w-full border rounded-lg px-4 py-3"
                    rows="3"
                  />
                  <input
                    placeholder="GitHub / Live Demo URL"
                    value={item.link}
                    onChange={(e) => updateProject(index, 'link', e.target.value)}
                    className="w-full border rounded-lg px-4 py-3"
                  />
                  <button
                    type="button"
                    onClick={() => removeProject(index)}
                    className="text-sm text-red-600 hover:text-red-800 font-medium"
                  >
                    Remove Project
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={addProject}
                className="text-teal-600 font-medium hover:text-teal-800"
              >
                + Add Project
              </button>
            </div>

            {/* CERTIFICATIONS EDITOR */}
            <div className="border-t pt-6 mt-6">
              <h2 className="text-xl font-bold mb-4">Certifications</h2>
              {resume.certifications.map((item, index) => (
                <div key={index} className="border rounded-xl p-4 mb-4 space-y-3">
                  <input
                    placeholder="Certificate Name"
                    value={item.name}
                    onChange={(e) => updateCertification(index, 'name', e.target.value)}
                    className="w-full border rounded-lg px-4 py-3"
                  />
                  <input
                    placeholder="Issuing Organization"
                    value={item.issuer}
                    onChange={(e) => updateCertification(index, 'issuer', e.target.value)}
                    className="w-full border rounded-lg px-4 py-3"
                  />
                  <input
                    placeholder="Issue Date (e.g. December 2026)"
                    value={item.date}
                    onChange={(e) => updateCertification(index, 'date', e.target.value)}
                    className="w-full border rounded-lg px-4 py-3"
                  />
                  <input
                    placeholder="Credential URL (optional)"
                    value={item.link}
                    onChange={(e) => updateCertification(index, 'link', e.target.value)}
                    className="w-full border rounded-lg px-4 py-3"
                  />
                  <button
                    type="button"
                    onClick={() => removeCertification(index)}
                    className="text-sm text-red-600 hover:text-red-800 font-medium"
                  >
                    Remove Certification
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={addCertification}
                className="text-teal-600 font-medium hover:text-teal-800"
              >
                + Add Certification
              </button>
            </div>

            {/* LANGUAGES EDITOR */}
            <div className="border-t pt-6 mt-6">
              <h2 className="text-xl font-bold mb-4">Languages</h2>
              {resume.languages.map((item, index) => (
                <div key={index} className="border rounded-xl p-4 mb-4 space-y-3">
                  <input
                    placeholder="Language (e.g. Spanish)"
                    value={item.name}
                    onChange={(e) => updateLanguage(index, 'name', e.target.value)}
                    className="w-full border rounded-lg px-4 py-3"
                  />
                  <select
                    value={item.level}
                    onChange={(e) => updateLanguage(index, 'level', e.target.value)}
                    className="w-full border rounded-lg px-4 py-3 bg-white"
                  >
                    <option value="">Select proficiency</option>
                    <option value="Native">Native</option>
                    <option value="Fluent">Fluent</option>
                    <option value="Advanced">Advanced</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Beginner">Beginner</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => removeLanguage(index)}
                    className="text-sm text-red-600 hover:text-red-800 font-medium"
                  >
                    Remove Language
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={addLanguage}
                className="text-teal-600 font-medium hover:text-teal-800"
              >
                + Add Language
              </button>
            </div>

            {/* ACHIEVEMENTS EDITOR */}
            <div className="border-t pt-6 mt-6">
              <h2 className="text-xl font-bold mb-4">Achievements</h2>
              {resume.achievements.map((item, index) => (
                <div key={index} className="border rounded-xl p-4 mb-4 space-y-3">
                  <input
                    placeholder="Achievement Title"
                    value={item.title}
                    onChange={(e) => updateAchievement(index, 'title', e.target.value)}
                    className="w-full border rounded-lg px-4 py-3"
                  />
                  <input
                    placeholder="Issuer / Organization"
                    value={item.issuer}
                    onChange={(e) => updateAchievement(index, 'issuer', e.target.value)}
                    className="w-full border rounded-lg px-4 py-3"
                  />
                  <input
                    placeholder="Date (e.g. March 2026)"
                    value={item.date}
                    onChange={(e) => updateAchievement(index, 'date', e.target.value)}
                    className="w-full border rounded-lg px-4 py-3"
                  />
                  <textarea
                    placeholder="Describe the achievement..."
                    value={item.description}
                    onChange={(e) => updateAchievement(index, 'description', e.target.value)}
                    className="w-full border rounded-lg px-4 py-3"
                    rows="3"
                  />
                  <button
                    type="button"
                    onClick={() => removeAchievement(index)}
                    className="text-sm text-red-600 hover:text-red-800 font-medium"
                  >
                    Remove Achievement
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={addAchievement}
                className="text-teal-600 font-medium hover:text-teal-800"
              >
                + Add Achievement
              </button>
            </div>

            {/* VOLUNTEER EXPERIENCE EDITOR */}
            <div className="border-t pt-6 mt-6">
              <h2 className="text-xl font-bold mb-4">Volunteer Experience</h2>
              {resume.volunteering.map((item, index) => (
                <div key={index} className="border rounded-xl p-4 mb-4 space-y-3">
                  <input
                    placeholder="Role"
                    value={item.role}
                    onChange={(e) => updateVolunteer(index, 'role', e.target.value)}
                    className="w-full border rounded-lg px-4 py-3"
                  />
                  <input
                    placeholder="Organization"
                    value={item.organization}
                    onChange={(e) => updateVolunteer(index, 'organization', e.target.value)}
                    className="w-full border rounded-lg px-4 py-3"
                  />
                  <input
                    placeholder="Duration (e.g. 2023 – 2025)"
                    value={item.duration}
                    onChange={(e) => updateVolunteer(index, 'duration', e.target.value)}
                    className="w-full border rounded-lg px-4 py-3"
                  />
                  <textarea
                    placeholder="Describe your volunteer work..."
                    value={item.description}
                    onChange={(e) => updateVolunteer(index, 'description', e.target.value)}
                    className="w-full border rounded-lg px-4 py-3"
                    rows="3"
                  />
                  <button
                    type="button"
                    onClick={() => removeVolunteer(index)}
                    className="text-sm text-red-600 hover:text-red-800 font-medium"
                  >
                    Remove Volunteer Entry
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={addVolunteer}
                className="text-teal-600 font-medium hover:text-teal-800"
              >
                + Add Volunteer Experience
              </button>
            </div>

            {/* INTERESTS EDITOR */}
            <div className="border-t pt-6 mt-6">
              <h2 className="text-xl font-bold mb-4">Interests</h2>
              <div className="flex gap-2 mb-4">
                <input
                  placeholder="e.g. Photography"
                  value={interestDraft}
                  onChange={(e) => setInterestDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addInterest()
                    }
                  }}
                  className="flex-1 border rounded-lg px-4 py-3"
                />
                <button
                  type="button"
                  onClick={addInterest}
                  className="bg-teal-600 text-white px-5 py-3 rounded-lg text-sm font-medium hover:bg-teal-700"
                >
                  Add
                </button>
              </div>
              {resume.interests.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {resume.interests.map((interest, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center gap-2 bg-teal-50 text-teal-700 px-3 py-1.5 rounded-full text-sm"
                    >
                      {interest}
                      <button
                        type="button"
                        onClick={() => removeInterest(index)}
                        aria-label={`Remove ${interest}`}
                        className="text-teal-500 hover:text-teal-900"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* CUSTOM SECTIONS EDITOR */}
            <div className="border-t pt-6 mt-6">
              <h2 className="text-xl font-bold mb-4">Custom Sections</h2>
              {resume.customSections.map((item) => (
                <div key={item.id} className="border rounded-xl p-4 mb-4 space-y-3">
                  <input
                    placeholder="Section Title (e.g. Publications)"
                    value={item.title}
                    onChange={(e) =>
                      updateCustomSection(item.id, 'title', e.target.value)
                    }
                    className="w-full border rounded-lg px-4 py-3"
                  />
                  <textarea
                    placeholder="Content..."
                    value={item.content}
                    onChange={(e) =>
                      updateCustomSection(item.id, 'content', e.target.value)
                    }
                    className="w-full border rounded-lg px-4 py-3"
                    rows="4"
                  />
                  <button
                    type="button"
                    onClick={() => removeCustomSection(item.id)}
                    className="text-sm text-red-600 hover:text-red-800 font-medium"
                  >
                    Remove Section
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={addCustomSection}
                className="text-teal-600 font-medium hover:text-teal-800"
              >
                + Add Custom Section
              </button>
            </div>

            {/* ATS CHECKER */}
            <div className="border-t pt-6">
              <h2 className="text-xl font-bold mb-2">ATS Resume Checker</h2>
              <p className="text-sm text-gray-500 mb-4">
                Check resume completeness and compare keywords with a job description.
                This is an estimate, not a real ATS score or hiring prediction.
              </p>

              <label className="block text-sm font-medium mb-2" htmlFor="job-description">
                Job Description (optional)
              </label>
              <textarea
                id="job-description"
                value={jobDescription}
                onChange={(event) => setJobDescription(event.target.value)}
                placeholder="Paste the job description here to find matching and missing keywords..."
                rows={5}
                className="w-full border rounded-lg px-4 py-3 outline-none focus:border-teal-500 placeholder:text-gray-400"
              />

              <button
                type="button"
                onClick={analyzeResume}
                className="mt-4 bg-slate-900 text-white px-5 py-3 rounded-xl text-sm font-medium hover:bg-slate-700 transition"
              >
                Analyze My Resume
              </button>

              {atsResult && (
                <div className="mt-5 rounded-xl border bg-gray-50 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-gray-700">
                        Estimated ATS readiness
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Based on the checks below; not an actual ATS system.
                      </p>
                    </div>
                    <div className="text-3xl font-bold text-teal-700 tabular-nums">
                      {atsResult.score}
                      <span className="text-base text-gray-400">/100</span>
                    </div>
                  </div>

                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden mt-3">
                    <div
                      className="h-full bg-teal-600 rounded-full transition-all"
                      style={{ width: `${atsResult.score}%` }}
                    />
                  </div>

                  <div className="mt-5 space-y-2">
                    {atsResult.checks.map((check) => (
                      <div
                        key={check.label}
                        className="flex items-center justify-between gap-3 text-sm"
                      >
                        <span className="text-gray-700">{check.label}</span>
                        <span
                          className={
                            check.passed
                              ? 'text-green-700 font-medium'
                              : 'text-amber-700 font-medium'
                          }
                        >
                          {check.passed ? 'Complete' : 'Needs attention'}
                        </span>
                      </div>
                    ))}
                  </div>

                  {atsResult.hasJobDescription && (
                    <div className="mt-5 border-t pt-4">
                      <h3 className="font-semibold text-sm">Job keyword match</h3>
                      <p className="text-sm text-gray-600 mt-1">
                        Matched {atsResult.matchedKeywords.length} of{' '}
                        {atsResult.matchedKeywords.length +
                          atsResult.missingKeywords.length}{' '}
                        identified keywords.
                      </p>
                      {atsResult.matchedKeywords.length > 0 && (
                        <p className="text-sm mt-3">
                          <span className="font-medium text-green-700">Found: </span>
                          <span className="text-gray-600">
                            {atsResult.matchedKeywords.join(', ')}
                          </span>
                        </p>
                      )}
                      {atsResult.missingKeywords.length > 0 && (
                        <p className="text-sm mt-2">
                          <span className="font-medium text-amber-700">
                            Not found:{' '}
                          </span>
                          <span className="text-gray-600">
                            {atsResult.missingKeywords.slice(0, 15).join(', ')}
                          </span>
                        </p>
                      )}
                    </div>
                  )}

                  {atsResult.suggestions.length > 0 && (
                    <div className="mt-5 border-t pt-4">
                      <h3 className="font-semibold text-sm mb-2">Suggestions</h3>
                      <ul className="list-disc pl-5 space-y-1 text-sm text-gray-600">
                        {atsResult.suggestions.map((suggestion, index) => (
                          <li key={index}>{suggestion}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* LIVE PREVIEW */}
        <section
          className={`min-w-0 w-full ${
            mobileTab === 'editor' ? 'hidden lg:block' : 'block'
          }`}
        >
          <h2 className="text-xl font-bold mb-4 print:hidden">Live Preview</h2>

          {/* TEMPLATE SELECTOR */}
          <div
            className="flex flex-wrap gap-2 mb-5 print:hidden"
            aria-label="Resume templates"
          >
            {TEMPLATES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTemplate(item.id)}
                aria-pressed={template === item.id}
                className={`px-3.5 py-2 rounded-lg border text-sm font-medium transition ${
                  template === item.id
                    ? 'bg-teal-600 text-white border-teal-600'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-teal-400'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <ResumePreview
            resume={resume}
            template={template}
            sectionOrder={sectionOrder}
          />
        </section>
      </main>

      <PdfImportModal
        key={pdfModalData ? 'open' : 'closed'}
        isOpen={Boolean(pdfModalData)}
        onClose={() => setPdfModalData(null)}
        initialData={pdfModalData?.extracted}
        rawText={pdfModalData?.rawText}
        warnings={pdfModalData?.warnings}
        onApply={applyImportedPdf}
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
      />

      <ShareModal
        isOpen={Boolean(shareTarget)}
        onClose={() => setShareTarget(null)}
        resumeItem={shareTarget}
        onToggleShare={handleToggleShare}
        onNotify={notify}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  )
}
