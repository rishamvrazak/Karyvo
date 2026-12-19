import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Download,
  FolderOpen,
  Plus,
  Save,
  Share2,
  Trash2,
  Upload,
  Wand2,
  X,
} from 'lucide-react'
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
  API_BASE,
  getCurrentUser,
  logout as authLogout,
  deleteOwnAccount,
  fetchCloudResumes,
  upsertCloudResume,
  deleteCloudResume,
  toggleResumeShare,
} from '../utils/authAndStorage'
import { supabase, isSupabaseConfigured, isSupabaseRequired, SUPABASE_MISCONFIG_MESSAGE } from '../utils/supabaseClient'

function EditorSection({ id, title, count, isOpen, onToggle, children }) {
  return (
    <div className="border border-neutral-200 rounded-xl bg-white overflow-hidden">
      <button
        type="button"
        onClick={() => onToggle(id)}
        aria-expanded={isOpen}
        className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-neutral-50 transition-colors"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {isOpen ? (
            <ChevronDown className="w-4 h-4 text-neutral-500 shrink-0" strokeWidth={1.5} />
          ) : (
            <ChevronRight className="w-4 h-4 text-neutral-500 shrink-0" strokeWidth={1.5} />
          )}
          <span className="text-sm font-medium text-neutral-900 truncate">{title}</span>
        </div>
        {count !== undefined && (
          <span className="font-mono-meta text-xs text-neutral-500 tabular-nums shrink-0">
            {count}
          </span>
        )}
      </button>
      {isOpen && (
        <div className="px-4 pb-4 pt-2 border-t border-neutral-100 space-y-3">
          {children}
        </div>
      )}
    </div>
  )
}

export default function ResumeBuilder({
  onBack,
  onSignedOut = null,
  initialTemplate = 'modern',
  initialResume = null,
  authNotice = null,
  onClearAuthNotice = null,
}) {
  const canUseLocalResumeCache = !isSupabaseRequired
  const configError = isSupabaseRequired && !isSupabaseConfigured ? SUPABASE_MISCONFIG_MESSAGE : ''
  const [template, setTemplate] = useState(initialTemplate)
  const [resume, setResume] = useState(() =>
    initialResume ? sanitizeResume(initialResume) : emptyResume()
  )
  const [sectionOrder, setSectionOrder] = useState(() => [...DEFAULT_SECTION_ORDER])

  const [savedResumes, setSavedResumes] = useState(() => {
    if (!canUseLocalResumeCache) return []
    try {
      return JSON.parse(localStorage.getItem('resumeai_saved_resumes') || '[]')
    } catch {
      return []
    }
  })
  const savedResumesRef = useRef(savedResumes)
  useEffect(() => {
    savedResumesRef.current = savedResumes
  }, [savedResumes])
  const [resumeId, setResumeId] = useState(null)
  const [view, setView] = useState('editor')
  const [mobileTab, setMobileTab] = useState('editor')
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

  const [openSections, setOpenSections] = useState({
    personal: true,
    summary: true,
    skills: true,
    experience: true,
    education: false,
    projects: false,
    certifications: false,
    languages: false,
    achievements: false,
    volunteering: false,
    interests: false,
    custom: false,
    order: false,
    ats: false,
  })

  // Auth, Cloud Sync, Sharing & Toast state
  const [user, setUser] = useState(null)
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [shareTarget, setShareTarget] = useState(null)
  const [syncing, setSyncing] = useState(false)
  const [toast, setToast] = useState(null)

  const photoInputRef = useRef(null)
  const pdfInputRef = useRef(null)
  const autosaveErrorNotifiedRef = useRef(false)
  const cloudSyncRef = useRef({ userId: null, promise: null })

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type })
  }, [])

  useEffect(() => {
    if (!authNotice?.message) return
    notify(authNotice.message, authNotice.type || 'info')
    const shouldOpenAuthModal =
      authNotice.flow === 'email_verification' ||
      (authNotice.status === 'verified' && authNotice.flow !== 'oauth')
    if (shouldOpenAuthModal) {
      setAuthModalOpen(true)
    }
    if (onClearAuthNotice) onClearAuthNotice()
  }, [authNotice, notify, onClearAuthNotice])

  function toggleSection(id) {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const loadCloudResumesForUser = useCallback((targetUser, { mergeLocal = false } = {}) => {
    if (!targetUser?.id) return Promise.resolve()
    if (cloudSyncRef.current.userId === targetUser.id && cloudSyncRef.current.promise) {
      return cloudSyncRef.current.promise
    }

    setSyncing(true)
    const promise = (async () => {
      const cloudList = await fetchCloudResumes(targetUser.id)
      if (isSupabaseRequired) {
        setSavedResumes(Array.isArray(cloudList) ? cloudList : [])
        return
      }

      const cloudItems = Array.isArray(cloudList) ? cloudList : []
      const localOnly = mergeLocal
        ? (savedResumesRef.current || []).filter((r) => !cloudItems.some((c) => c.id === r.id))
        : []
      const merged = mergeLocal ? [...localOnly, ...cloudItems] : cloudItems
      setSavedResumes(merged.sort((a, b) => b.updatedAt - a.updatedAt))

      if (mergeLocal && localOnly.length > 0) {
        await Promise.all(
          localOnly.map((item) => upsertCloudResume(targetUser.id, item).catch(() => {}))
        )
      }
    })()
      .catch((err) => {
        notify(err?.message || 'Could not sync cloud resumes', 'error')
      })
      .finally(() => {
        if (cloudSyncRef.current.userId === targetUser.id) {
          cloudSyncRef.current.promise = null
        }
        setSyncing(false)
      })

    cloudSyncRef.current = { userId: targetUser.id, promise }
    return promise
  }, [notify])

  // Check current auth session on mount & load cloud resumes if signed in
  useEffect(() => {
    if (configError) return
    let active = true
    getCurrentUser()
      .then((currentUser) => {
        if (!active || !currentUser) return
        setUser(currentUser)
        loadCloudResumesForUser(currentUser)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [configError, loadCloudResumesForUser])

  // Keep auth state in sync for Supabase sessions (OAuth callback, refresh, sign-out in other tabs).
  useEffect(() => {
    if (configError || !isSupabaseConfigured || !supabase) return
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user
        ? {
            id: session.user.id,
            email: session.user.email,
            name:
              session.user.user_metadata?.name ||
              session.user.email?.split('@')[0] ||
              'User',
          }
        : null
      setUser(nextUser)
      if (!nextUser) {
        cloudSyncRef.current = { userId: null, promise: null }
        if (isSupabaseRequired) {
          setSavedResumes([])
          setResumeId(null)
        }
        setSyncing(false)
        return
      }
      if (cloudSyncRef.current.userId !== nextUser.id) {
        // Defer async work to avoid awaited Supabase calls inside the auth callback.
        void Promise.resolve().then(() => loadCloudResumesForUser(nextUser))
      }
    })
    return () => {
      data?.subscription?.unsubscribe()
    }
  }, [configError, loadCloudResumesForUser])

  // Persist the saved-resume collection in this browser (offline/guest support).
  useEffect(() => {
    if (!canUseLocalResumeCache) return
    try {
      localStorage.setItem('resumeai_saved_resumes', JSON.stringify(savedResumes))
    } catch {
      // Storage quota exceeded; ignore silently
    }
  }, [savedResumes, canUseLocalResumeCache])

  // Auto-update a resume after it has been saved once.
  useEffect(() => {
    if (!resumeId) return
    if (isSupabaseRequired && !user) return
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
      let cancelled = false
      const timer = setTimeout(() => {
        upsertCloudResume(user.id, updatedItem)
          .then(() => {
            if (cancelled) return
            autosaveErrorNotifiedRef.current = false
            setSaveMessage('Saved to cloud')
          })
          .catch((err) => {
            if (cancelled) return
            setSaveMessage('Cloud sync failed')
            if (!autosaveErrorNotifiedRef.current) {
              notify(err?.message || 'Cloud autosave failed', 'error')
              autosaveErrorNotifiedRef.current = true
            }
          })
      }, 800)
      return () => {
        cancelled = true
        clearTimeout(timer)
      }
    }
  }, [resume, template, sectionOrder, resumeId, user, notify])

  async function handleAuthSuccess(loggedInUser) {
    setUser(loggedInUser)
    notify(`Signed in as ${loggedInUser.name}`)
    try {
      await loadCloudResumesForUser(loggedInUser, { mergeLocal: !isSupabaseRequired })
    } catch {
      // loadCloudResumesForUser already reports sync errors
    }
  }

  async function handleLogout() {
    try {
      await authLogout()
    } catch (err) {
      notify(err.message || 'Could not sign out', 'error')
      return
    }
    setUser(null)
    if (isSupabaseRequired) {
      setSavedResumes([])
      setResumeId(null)
    }
    notify('Signed out', 'info')
    ;(onSignedOut || onBack)?.()
  }

  async function handleDeleteAllCloudData() {
    if (!user) {
      notify('Sign in to manage account data', 'info')
      setAuthModalOpen(true)
      return
    }
    const ok = window.confirm(
      'Delete all cloud resumes saved in your Karyvo account? This removes your saved resumes and disables public share links. It does not delete your Supabase Auth account record. Continue?'
    )
    if (!ok) return
    try {
      const items = await fetchCloudResumes(user.id)
      await Promise.all((items || []).map((item) => deleteCloudResume(item.id)))
      setSavedResumes([])
      setResumeId(null)
      notify('All cloud resumes deleted')
    } catch (err) {
      notify(err?.message || 'Could not delete all cloud resumes', 'error')
    }
  }

  async function handleDeleteAccount() {
    if (!user) {
      notify('Sign in to manage your account', 'info')
      setAuthModalOpen(true)
      return
    }
    const typed = window.prompt(
      'Delete your Karyvo account and cloud resume data? This cannot be undone.\n\nType DELETE to continue.'
    )
    if (typed !== 'DELETE') return
    try {
      await deleteOwnAccount()
      setUser(null)
      setSavedResumes([])
      setResumeId(null)
      notify('Account deleted')
      ;(onSignedOut || onBack)?.()
    } catch (err) {
      notify(err?.message || 'Account deletion is not available right now. See Data Deletion page.', 'error')
    }
  }

  async function saveResume() {
    if (isSupabaseRequired && !user) {
      notify('Sign in to save resumes to your account', 'info')
      setAuthModalOpen(true)
      return null
    }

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
        notify('Resume saved to cloud')
      } catch (err) {
        notify(err.message || 'Saved locally, cloud sync failed', 'error')
      }
    } else {
      notify('Resume saved in this browser')
    }
    return savedItem
  }

  function openSavedResume(item) {
    setResume(sanitizeResume(item.resume))
    setSectionOrder(sanitizeSectionOrder(item.sectionOrder))
    setTemplate(item.template || 'modern')
    setResumeId(item.id)
    setSaveMessage(user ? 'Auto-save on' : (isSupabaseRequired ? '' : 'Auto-save on'))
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

    if (user) {
      try {
        await deleteCloudResume(id)
      } catch (err) {
        notify(err?.message || 'Could not delete resume from cloud', 'error')
        return
      }
    }

    setSavedResumes((previous) => previous.filter((item) => item.id !== id))
    if (resumeId === id) {
      setResumeId(null)
      setSaveMessage('')
    }
    notify('Resume deleted', 'info')
  }

  async function duplicateSavedResume(item) {
    if (isSupabaseRequired && !user) {
      notify('Sign in to save resumes to your account', 'info')
      setAuthModalOpen(true)
      return
    }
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

    if (user) {
      try {
        await upsertCloudResume(user.id, copiedResume)
      } catch (err) {
        notify(err?.message || 'Could not duplicate resume in cloud', 'error')
        return
      }
    }

    setSavedResumes((previous) => [copiedResume, ...previous])
    notify(user ? 'Resume duplicated' : 'Resume duplicated in this browser')
  }

  async function renameSavedResume(item) {
    if (isSupabaseRequired && !user) {
      notify('Sign in to manage saved resumes', 'info')
      setAuthModalOpen(true)
      return
    }
    const newName = window.prompt('Enter a new resume name:', item.name)
    if (!newName || !newName.trim()) return

    const updated = { ...item, name: newName.trim(), updatedAt: Date.now() }

    if (user) {
      try {
        await upsertCloudResume(user.id, updated)
      } catch (err) {
        notify(err?.message || 'Could not rename resume in cloud', 'error')
        return
      }
    }

    setSavedResumes((previous) =>
      previous.map((r) => (r.id === item.id ? updated : r))
    )
    notify('Resume renamed')
  }

  async function handleOpenShare(item = null) {
    if (!user) {
      notify('Sign in to create a shareable link', 'info')
      setAuthModalOpen(true)
      return
    }
    let target = item
    if (!target) {
      target = savedResumes.find((r) => r.id === resumeId) || (await saveResume())
    }
    if (!target) return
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
          ? 'Public share link enabled'
          : 'Public share link revoked',
        result.isShared ? 'success' : 'info'
      )
    } catch (err) {
      notify(err.message || 'Could not update share settings', 'error')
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
      { label: 'Additional sections', passed: additionalSectionsComplete, weight: 3, advice: 'Consider adding achievements, volunteer work, interests, or a custom section.' },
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
      setPhotoError('Please upload a valid image file (PNG, JPG, WebP).')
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
      notify('Profile photo updated')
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
    notify('PDF resume imported into editor')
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
      const response = await fetch(`${API_BASE}/api/enhance`, {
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
    notify('Improvement applied')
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

  const inputClass =
    'w-full border border-neutral-200 rounded-lg px-3.5 py-2.5 text-sm text-neutral-900 bg-white outline-none focus:border-teal-700 placeholder:text-neutral-400 transition-colors'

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

  if (configError) {
    return (
      <div className="min-h-screen bg-[#fafafa] text-neutral-900 flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-white border border-neutral-200 rounded-2xl p-8 text-center shadow-sm">
          <h1 className="text-xl font-semibold text-neutral-900 mb-2">Configuration required</h1>
          <p className="text-sm text-neutral-600">{configError}</p>
          <button
            type="button"
            onClick={onBack}
            className="mt-6 h-10 px-4 rounded-lg border border-neutral-200 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
          >
            Back to home
          </button>
        </div>
      </div>
    )
  }

  // -------------------------------------------------------------------------
  // LIBRARY / DASHBOARD VIEW
  // -------------------------------------------------------------------------
  if (view === 'library') {
    return (
      <div className="min-h-screen bg-[#fafafa] text-neutral-900">
        <header className="bg-white border-b border-neutral-200 px-6 h-14 flex flex-wrap justify-between items-center gap-4 sticky top-0 z-20">
          <button
            type="button"
            onClick={() => setView('editor')}
            className="text-sm font-medium text-neutral-600 hover:text-neutral-900 transition-colors inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            <span>Editor</span>
          </button>

          <BrandLogo size="sm" />

          <div className="flex items-center gap-2.5">
            {user ? (
              <div className="flex items-center gap-2 text-xs">
                <span className="hidden sm:inline text-neutral-500">
                  {user.name}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="h-9 px-3 rounded-lg border border-neutral-200 text-neutral-700 hover:bg-neutral-50 transition-colors"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="h-9 px-3.5 rounded-lg border border-neutral-200 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
              >
                Sign in
              </button>
            )}
            <button
              type="button"
              onClick={createNewResume}
              className="h-9 px-4 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 transition-colors inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" strokeWidth={1.5} />
              <span>New resume</span>
            </button>
          </div>
        </header>

        <main className="max-w-5xl mx-auto p-6">
          <div className="flex flex-wrap justify-between items-end gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-medium text-neutral-900 tracking-tight">
                My resumes
              </h2>
              <p className="text-sm text-neutral-500 mt-1">
                {user
                  ? syncing
                    ? 'Syncing with cloud'
                    : 'Synced to your account'
                  : isSupabaseRequired
                    ? 'Sign in to save, sync, and share resumes.'
                    : 'Saved locally in this browser. Sign in to sync and share links.'}
              </p>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <input
                type="search"
                value={librarySearch}
                onChange={(e) => setLibrarySearch(e.target.value)}
                placeholder="Search"
                className="flex-1 sm:w-56 h-9 bg-white border border-neutral-200 rounded-lg px-3 text-sm outline-none focus:border-teal-700"
              />
              <span className="font-mono-meta text-xs text-neutral-500 tabular-nums shrink-0">
                {filteredResumes.length} saved
              </span>
            </div>
          </div>

          <div className="mb-6 bg-white border border-neutral-200 rounded-xl p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-medium text-neutral-900">Account & data controls</h3>
                <p className="text-xs text-neutral-500 mt-1 leading-relaxed">
                  Manage your saved resumes and public links. For account deletion or privacy requests, use the Data Deletion page.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <a href="/data-deletion" className="h-9 px-3 rounded-lg border border-neutral-200 text-sm text-neutral-700 hover:bg-neutral-50 inline-flex items-center">Data deletion</a>
                <a href="/privacy" className="h-9 px-3 rounded-lg border border-neutral-200 text-sm text-neutral-700 hover:bg-neutral-50 inline-flex items-center">Privacy</a>
                {user && (
                  <>
                    <button type="button" onClick={handleDeleteAllCloudData} className="h-9 px-3 rounded-lg border border-red-200 text-sm text-red-700 hover:bg-red-50">Delete cloud resumes</button>
                    <button type="button" onClick={handleDeleteAccount} className="h-9 px-3 rounded-lg bg-red-700 text-white text-sm font-medium hover:bg-red-800">Delete account</button>
                  </>
                )}
              </div>
            </div>
          </div>

          {filteredResumes.length === 0 ? (
            <div className="bg-white border border-neutral-200 rounded-xl p-12 text-center">
              <h3 className="text-base font-medium text-neutral-900">
                {librarySearch ? 'No matching resumes' : 'No saved resumes yet'}
              </h3>
              <p className="text-sm text-neutral-500 mt-2 mb-6">
                {librarySearch
                  ? 'Try a different search term.'
                  : 'Create a resume and save it to see it here.'}
              </p>
              {!librarySearch && (
                <button
                  type="button"
                  onClick={createNewResume}
                  className="h-10 px-4 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 transition-colors"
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
                  className="bg-white border border-neutral-200 rounded-xl p-5 hover:border-neutral-300 transition-colors"
                >
                  <div className="flex justify-between items-start gap-3">
                    <div className="min-w-0 flex items-center gap-3">
                      {item.resume?.photo && (
                        <img
                          src={item.resume.photo}
                          alt=""
                          className="w-10 h-10 rounded-full object-cover border border-neutral-200 shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <h3 className="font-medium text-neutral-900 break-words">
                          {item.name || 'Untitled Resume'}
                        </h3>
                        <p className="text-sm text-neutral-500 mt-0.5 truncate">
                          {item.resume?.role || 'No professional title'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {item.isShared && (
                        <span className="text-xs rounded-md bg-emerald-50 text-emerald-700 px-2 py-0.5 font-medium">
                          Shared
                        </span>
                      )}
                      <span className="font-mono-meta text-xs rounded-md bg-neutral-100 text-neutral-600 px-2 py-0.5 capitalize">
                        {item.template || 'modern'}
                      </span>
                    </div>
                  </div>
                  <p className="font-mono-meta text-xs text-neutral-400 mt-4">
                    Updated {new Date(item.updatedAt).toLocaleString()}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-4">
                    <button
                      type="button"
                      onClick={() => openSavedResume(item)}
                      className="flex-1 h-9 bg-neutral-900 text-white rounded-lg px-3.5 text-sm font-medium hover:bg-neutral-800 transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenShare(item)}
                      className="h-9 border border-neutral-200 text-neutral-700 rounded-lg px-3 text-sm hover:bg-neutral-50 transition-colors"
                    >
                      Share
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateSavedResume(item)}
                      className="h-9 border border-neutral-200 text-neutral-700 rounded-lg px-3 text-sm hover:bg-neutral-50 transition-colors"
                    >
                      Duplicate
                    </button>
                    <button
                      type="button"
                      onClick={() => renameSavedResume(item)}
                      className="h-9 border border-neutral-200 text-neutral-700 rounded-lg px-3 text-sm hover:bg-neutral-50 transition-colors"
                    >
                      Rename
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSavedResume(item.id)}
                      className="h-9 border border-red-200 text-red-600 rounded-lg px-3 text-sm hover:bg-red-50 transition-colors"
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
  // EDITOR + LIVE PREVIEW WORKSPACE
  // -------------------------------------------------------------------------
  return (
    <div className="min-h-screen bg-[#fafafa] text-neutral-900">
      {/* HEADER */}
      <header className="bg-white border-b border-neutral-200 px-4 sm:px-6 py-2.5 sm:py-0 sm:h-14 flex flex-wrap justify-between items-center gap-2.5 sticky top-0 z-20 print:hidden">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="h-9 px-2.5 rounded-lg text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 text-sm font-medium transition-colors inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            <span className="hidden sm:inline">Home</span>
          </button>
          <button
            type="button"
            onClick={() => setView('library')}
            className="h-9 px-2.5 sm:px-3 rounded-lg border border-neutral-200 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors inline-flex items-center gap-2"
          >
            <FolderOpen className="w-4 h-4 text-neutral-500" strokeWidth={1.5} />
            <span className="hidden sm:inline">My resumes</span>
            <span className="font-mono-meta text-xs text-neutral-500 tabular-nums">
              {savedResumes.length}
            </span>
          </button>
        </div>

        <div className="hidden md:block">
          <BrandLogo size="sm" />
        </div>

        <div className="flex items-center gap-2 flex-wrap justify-end w-full sm:w-auto">
          {saveMessage && (
            <span className="hidden xl:inline font-mono-meta text-xs text-neutral-500 mr-1">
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
            aria-label={pdfImporting ? 'Importing PDF' : 'Import PDF'}
            className="h-9 px-2.5 sm:px-3 rounded-lg border border-neutral-200 text-neutral-700 text-sm font-medium hover:bg-neutral-50 disabled:opacity-50 transition-colors inline-flex items-center gap-1.5"
          >
            <Upload className="w-4 h-4 text-neutral-500" strokeWidth={1.5} />
            <span className="hidden sm:inline">
              {pdfImporting ? 'Importing' : 'Import PDF'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenShare(null)}
            aria-label="Share"
            className="h-9 px-2.5 sm:px-3 rounded-lg border border-neutral-200 text-neutral-700 text-sm font-medium hover:bg-neutral-50 transition-colors inline-flex items-center gap-1.5"
          >
            <Share2 className="w-4 h-4 text-neutral-500" strokeWidth={1.5} />
            <span className="hidden sm:inline">Share</span>
          </button>

          <button
            type="button"
            onClick={saveResume}
            className="h-9 px-2.5 sm:px-3 rounded-lg border border-neutral-200 text-neutral-800 text-sm font-medium hover:bg-neutral-50 transition-colors inline-flex items-center gap-1.5"
          >
            <Save className="w-4 h-4 text-neutral-500" strokeWidth={1.5} />
            <span className="hidden sm:inline">Save</span>
          </button>

          <button
            type="button"
            onClick={downloadPDF}
            aria-label="Download PDF"
            className="h-9 px-2.5 sm:px-3.5 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 transition-colors inline-flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" strokeWidth={1.5} />
            <span className="hidden sm:inline">PDF</span>
          </button>

          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              title={`Signed in as ${user.email}`}
              className="h-9 px-2.5 sm:px-3 rounded-lg border border-neutral-200 text-neutral-600 text-xs font-medium hover:bg-neutral-50 transition-colors"
            >
              <span className="hidden sm:inline">Sign out</span>
              <span className="sm:hidden">Out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="h-9 px-3 sm:px-3.5 rounded-lg bg-neutral-900 text-white text-sm font-medium hover:bg-neutral-800 transition-colors"
            >
              Sign in
            </button>
          )}
        </div>
      </header>

      {/* MOBILE EDITOR / PREVIEW SWITCHER */}
      <div className="lg:hidden bg-white border-b border-neutral-200 px-4 py-2 flex gap-2 print:hidden">
        <button
          type="button"
          onClick={() => setMobileTab('editor')}
          className={`flex-1 h-9 rounded-lg text-sm font-medium transition-colors ${
            mobileTab === 'editor'
              ? 'bg-neutral-900 text-white'
              : 'bg-neutral-100 text-neutral-700'
          }`}
        >
          Editor
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('preview')}
          className={`flex-1 h-9 rounded-lg text-sm font-medium transition-colors ${
            mobileTab === 'preview'
              ? 'bg-neutral-900 text-white'
              : 'bg-neutral-100 text-neutral-700'
          }`}
        >
          Live preview
        </button>
      </div>

      {pdfError && (
        <div className="max-w-[1440px] mx-auto px-6 pt-4 print:hidden">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-center justify-between">
            <span>{pdfError}</span>
            <button
              type="button"
              onClick={() => setPdfError('')}
              className="text-red-500 hover:text-red-800 p-1"
              aria-label="Dismiss PDF error"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      )}

      <main className="max-w-[1440px] mx-auto p-4 sm:p-6 grid lg:grid-cols-12 gap-6 print:block print:p-0 print:m-0">
        {/* EDITOR COLUMN */}
        <section
          className={`lg:col-span-5 space-y-3 min-w-0 print:hidden ${
            mobileTab === 'preview' ? 'hidden lg:block' : 'block'
          }`}
        >
          {/* PERSONAL INFO */}
          <EditorSection
            id="personal"
            title="Personal information"
            isOpen={openSections.personal}
            onToggle={toggleSection}
          >
            <div className="flex items-center gap-4 pb-2">
              {resume.photo ? (
                <img
                  src={resume.photo}
                  alt="Profile preview"
                  className="w-14 h-14 rounded-full object-cover border border-neutral-200 shrink-0"
                />
              ) : (
                <div className="w-14 h-14 rounded-full bg-neutral-100 border border-neutral-200 flex items-center justify-center text-neutral-400 text-xs shrink-0">
                  Photo
                </div>
              )}

              <div className="flex flex-col gap-1.5 min-w-0">
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="text-xs text-neutral-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border file:border-neutral-200 file:text-xs file:font-medium file:bg-white file:text-neutral-700 hover:file:bg-neutral-50"
                />
                {resume.photo && (
                  <button
                    type="button"
                    onClick={removePhoto}
                    className="text-xs text-red-600 hover:text-red-800 font-medium inline-flex items-center gap-1 w-fit"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>Remove photo</span>
                  </button>
                )}
              </div>
            </div>

            {photoError && (
              <p className="text-xs text-red-600">{photoError}</p>
            )}

            <div className="grid sm:grid-cols-2 gap-3">
              {[
                { label: 'Full name', name: 'name', placeholder: 'Jane Doe' },
                { label: 'Professional title', name: 'role', placeholder: 'Frontend Developer' },
                { label: 'Email', name: 'email', placeholder: 'you@example.com' },
                { label: 'Phone', name: 'phone', placeholder: '+91 00000 00000' },
                { label: 'Location', name: 'location', placeholder: 'City, Country', span: true },
              ].map((field) => (
                <div key={field.name} className={field.span ? 'sm:col-span-2' : ''}>
                  <label className="block text-xs font-medium text-neutral-600 mb-1">
                    {field.label}
                  </label>
                  <input
                    name={field.name}
                    value={resume[field.name]}
                    onChange={handleChange}
                    placeholder={field.placeholder}
                    className={inputClass}
                  />
                </div>
              ))}
            </div>
          </EditorSection>

          {/* SUMMARY */}
          <EditorSection
            id="summary"
            title="Professional summary"
            isOpen={openSections.summary}
            onToggle={toggleSection}
          >
            <textarea
              name="summary"
              value={resume.summary}
              onChange={handleChange}
              placeholder="Write a concise professional summary"
              rows={4}
              className={inputClass}
            />
            <button
              type="button"
              onClick={() => enhanceText(resume.summary, 'summary')}
              disabled={enhancing}
              className="h-9 px-3.5 rounded-lg bg-neutral-900 text-white text-xs font-medium hover:bg-neutral-800 disabled:opacity-50 transition-colors inline-flex items-center gap-1.5"
            >
              <Wand2 className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>
                {enhancing && enhanceTarget?.type === 'summary'
                  ? 'Improving'
                  : 'Improve with AI'}
              </span>
            </button>

            {enhanceError && enhanceTarget?.type === 'summary' && (
              <p className="text-xs text-red-600">{enhanceError}</p>
            )}

            {enhancedText && enhanceTarget?.type === 'summary' && (
              <div className="border border-teal-200 bg-teal-50/50 rounded-lg p-3.5 space-y-2.5">
                <p className="text-xs font-medium text-teal-900">Suggested summary</p>
                <p className="text-sm text-neutral-700 whitespace-pre-wrap">{enhancedText}</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={applyEnhancedText}
                    className="h-8 px-3 rounded-md bg-teal-700 text-white text-xs font-medium hover:bg-teal-800 transition-colors"
                  >
                    Apply
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEnhancedText('')
                      setEnhanceTarget(null)
                      setEnhanceError('')
                    }}
                    className="h-8 px-3 rounded-md border border-neutral-200 bg-white text-neutral-700 text-xs font-medium hover:bg-neutral-50 transition-colors"
                  >
                    Discard
                  </button>
                </div>
              </div>
            )}
          </EditorSection>

          {/* SKILLS */}
          <EditorSection
            id="skills"
            title="Skills"
            isOpen={openSections.skills}
            onToggle={toggleSection}
          >
            <textarea
              name="skills"
              value={resume.skills}
              onChange={handleChange}
              placeholder="React, JavaScript, TypeScript, Node.js"
              rows={3}
              className={inputClass}
            />
          </EditorSection>

          {/* WORK EXPERIENCE */}
          <EditorSection
            id="experience"
            title="Work experience"
            count={resume.experience.length}
            isOpen={openSections.experience}
            onToggle={toggleSection}
          >
            {resume.experience.map((item, index) => (
              <div key={index} className="border border-neutral-200 rounded-lg p-3.5 space-y-2.5 bg-neutral-50/50">
                <input
                  placeholder="Job title"
                  value={item.position}
                  onChange={(e) => updateExperience(index, 'position', e.target.value)}
                  className={inputClass}
                />
                <div className="grid sm:grid-cols-2 gap-2.5">
                  <input
                    placeholder="Company"
                    value={item.company}
                    onChange={(e) => updateExperience(index, 'company', e.target.value)}
                    className={inputClass}
                  />
                  <input
                    placeholder="Duration (Jan 2025 – Present)"
                    value={item.duration}
                    onChange={(e) => updateExperience(index, 'duration', e.target.value)}
                    className={inputClass}
                  />
                </div>
                <textarea
                  placeholder="Responsibilities and measurable outcomes"
                  value={item.description}
                  onChange={(e) => updateExperience(index, 'description', e.target.value)}
                  className={inputClass}
                  rows={3}
                />
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => enhanceText(item.description, 'experience', index)}
                    disabled={enhancing}
                    className="h-8 px-3 rounded-md bg-neutral-900 text-white text-xs font-medium hover:bg-neutral-800 disabled:opacity-50 transition-colors inline-flex items-center gap-1.5"
                  >
                    <Wand2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>
                      {enhancing &&
                      enhanceTarget?.type === 'experience' &&
                      enhanceTarget?.index === index
                        ? 'Improving'
                        : 'Improve with AI'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeExperience(index)}
                    className="text-xs text-red-600 hover:text-red-800 font-medium inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>Remove</span>
                  </button>
                </div>

                {enhanceError &&
                  enhanceTarget?.type === 'experience' &&
                  enhanceTarget?.index === index && (
                    <p className="text-xs text-red-600">{enhanceError}</p>
                  )}

                {enhancedText &&
                  enhanceTarget?.type === 'experience' &&
                  enhanceTarget?.index === index && (
                    <div className="border border-teal-200 bg-teal-50/50 rounded-lg p-3 space-y-2">
                      <p className="text-xs font-medium text-teal-900">Suggested description</p>
                      <p className="text-sm text-neutral-700 whitespace-pre-wrap">{enhancedText}</p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={applyEnhancedText}
                          className="h-8 px-3 rounded-md bg-teal-700 text-white text-xs font-medium hover:bg-teal-800"
                        >
                          Apply
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEnhancedText('')
                            setEnhanceTarget(null)
                            setEnhanceError('')
                          }}
                          className="h-8 px-3 rounded-md border border-neutral-200 bg-white text-neutral-700 text-xs font-medium"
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
              className="text-xs font-medium text-teal-700 hover:text-teal-800 inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Add experience</span>
            </button>
          </EditorSection>

          {/* EDUCATION */}
          <EditorSection
            id="education"
            title="Education"
            count={resume.education.length}
            isOpen={openSections.education}
            onToggle={toggleSection}
          >
            {resume.education.map((item, index) => (
              <div key={index} className="border border-neutral-200 rounded-lg p-3.5 space-y-2.5 bg-neutral-50/50">
                <input
                  placeholder="Degree / Qualification"
                  value={item.degree}
                  onChange={(e) => updateEducation(index, 'degree', e.target.value)}
                  className={inputClass}
                />
                <div className="grid sm:grid-cols-2 gap-2.5">
                  <input
                    placeholder="School / University"
                    value={item.school}
                    onChange={(e) => updateEducation(index, 'school', e.target.value)}
                    className={inputClass}
                  />
                  <input
                    placeholder="Year (2022–2026)"
                    value={item.year}
                    onChange={(e) => updateEducation(index, 'year', e.target.value)}
                    className={inputClass}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeEducation(index)}
                  className="text-xs text-red-600 hover:text-red-800 font-medium inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Remove</span>
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={addEducation}
              className="text-xs font-medium text-teal-700 hover:text-teal-800 inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Add education</span>
            </button>
          </EditorSection>

          {/* PROJECTS */}
          <EditorSection
            id="projects"
            title="Projects"
            count={resume.projects.length}
            isOpen={openSections.projects}
            onToggle={toggleSection}
          >
            {resume.projects.map((item, index) => (
              <div key={index} className="border border-neutral-200 rounded-lg p-3.5 space-y-2.5 bg-neutral-50/50">
                <input
                  placeholder="Project name"
                  value={item.name}
                  onChange={(e) => updateProject(index, 'name', e.target.value)}
                  className={inputClass}
                />
                <input
                  placeholder="Technologies used"
                  value={item.technologies}
                  onChange={(e) => updateProject(index, 'technologies', e.target.value)}
                  className={inputClass}
                />
                <textarea
                  placeholder="Project description"
                  value={item.description}
                  onChange={(e) => updateProject(index, 'description', e.target.value)}
                  className={inputClass}
                  rows={3}
                />
                <input
                  placeholder="GitHub / Live URL"
                  value={item.link}
                  onChange={(e) => updateProject(index, 'link', e.target.value)}
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={() => removeProject(index)}
                  className="text-xs text-red-600 hover:text-red-800 font-medium inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Remove</span>
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={addProject}
              className="text-xs font-medium text-teal-700 hover:text-teal-800 inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Add project</span>
            </button>
          </EditorSection>

          {/* CERTIFICATIONS */}
          <EditorSection
            id="certifications"
            title="Certifications"
            count={resume.certifications.length}
            isOpen={openSections.certifications}
            onToggle={toggleSection}
          >
            {resume.certifications.map((item, index) => (
              <div key={index} className="border border-neutral-200 rounded-lg p-3.5 space-y-2.5 bg-neutral-50/50">
                <input
                  placeholder="Certificate name"
                  value={item.name}
                  onChange={(e) => updateCertification(index, 'name', e.target.value)}
                  className={inputClass}
                />
                <div className="grid sm:grid-cols-2 gap-2.5">
                  <input
                    placeholder="Issuing organization"
                    value={item.issuer}
                    onChange={(e) => updateCertification(index, 'issuer', e.target.value)}
                    className={inputClass}
                  />
                  <input
                    placeholder="Issue date"
                    value={item.date}
                    onChange={(e) => updateCertification(index, 'date', e.target.value)}
                    className={inputClass}
                  />
                </div>
                <input
                  placeholder="Credential URL (optional)"
                  value={item.link}
                  onChange={(e) => updateCertification(index, 'link', e.target.value)}
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={() => removeCertification(index)}
                  className="text-xs text-red-600 hover:text-red-800 font-medium inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Remove</span>
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={addCertification}
              className="text-xs font-medium text-teal-700 hover:text-teal-800 inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Add certification</span>
            </button>
          </EditorSection>

          {/* LANGUAGES */}
          <EditorSection
            id="languages"
            title="Languages"
            count={resume.languages.length}
            isOpen={openSections.languages}
            onToggle={toggleSection}
          >
            {resume.languages.map((item, index) => (
              <div key={index} className="border border-neutral-200 rounded-lg p-3.5 space-y-2.5 bg-neutral-50/50">
                <div className="grid sm:grid-cols-2 gap-2.5">
                  <input
                    placeholder="Language (e.g. Spanish)"
                    value={item.name}
                    onChange={(e) => updateLanguage(index, 'name', e.target.value)}
                    className={inputClass}
                  />
                  <select
                    value={item.level}
                    onChange={(e) => updateLanguage(index, 'level', e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Select proficiency</option>
                    <option value="Native">Native</option>
                    <option value="Fluent">Fluent</option>
                    <option value="Advanced">Advanced</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Beginner">Beginner</option>
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() => removeLanguage(index)}
                  className="text-xs text-red-600 hover:text-red-800 font-medium inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Remove</span>
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={addLanguage}
              className="text-xs font-medium text-teal-700 hover:text-teal-800 inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Add language</span>
            </button>
          </EditorSection>

          {/* ACHIEVEMENTS */}
          <EditorSection
            id="achievements"
            title="Achievements"
            count={resume.achievements.length}
            isOpen={openSections.achievements}
            onToggle={toggleSection}
          >
            {resume.achievements.map((item, index) => (
              <div key={index} className="border border-neutral-200 rounded-lg p-3.5 space-y-2.5 bg-neutral-50/50">
                <input
                  placeholder="Achievement title"
                  value={item.title}
                  onChange={(e) => updateAchievement(index, 'title', e.target.value)}
                  className={inputClass}
                />
                <div className="grid sm:grid-cols-2 gap-2.5">
                  <input
                    placeholder="Issuer / Organization"
                    value={item.issuer}
                    onChange={(e) => updateAchievement(index, 'issuer', e.target.value)}
                    className={inputClass}
                  />
                  <input
                    placeholder="Date"
                    value={item.date}
                    onChange={(e) => updateAchievement(index, 'date', e.target.value)}
                    className={inputClass}
                  />
                </div>
                <textarea
                  placeholder="Description"
                  value={item.description}
                  onChange={(e) => updateAchievement(index, 'description', e.target.value)}
                  className={inputClass}
                  rows={2}
                />
                <button
                  type="button"
                  onClick={() => removeAchievement(index)}
                  className="text-xs text-red-600 hover:text-red-800 font-medium inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Remove</span>
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={addAchievement}
              className="text-xs font-medium text-teal-700 hover:text-teal-800 inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Add achievement</span>
            </button>
          </EditorSection>

          {/* VOLUNTEER EXPERIENCE */}
          <EditorSection
            id="volunteering"
            title="Volunteer experience"
            count={resume.volunteering.length}
            isOpen={openSections.volunteering}
            onToggle={toggleSection}
          >
            {resume.volunteering.map((item, index) => (
              <div key={index} className="border border-neutral-200 rounded-lg p-3.5 space-y-2.5 bg-neutral-50/50">
                <input
                  placeholder="Role"
                  value={item.role}
                  onChange={(e) => updateVolunteer(index, 'role', e.target.value)}
                  className={inputClass}
                />
                <div className="grid sm:grid-cols-2 gap-2.5">
                  <input
                    placeholder="Organization"
                    value={item.organization}
                    onChange={(e) => updateVolunteer(index, 'organization', e.target.value)}
                    className={inputClass}
                  />
                  <input
                    placeholder="Duration"
                    value={item.duration}
                    onChange={(e) => updateVolunteer(index, 'duration', e.target.value)}
                    className={inputClass}
                  />
                </div>
                <textarea
                  placeholder="Describe your volunteer work"
                  value={item.description}
                  onChange={(e) => updateVolunteer(index, 'description', e.target.value)}
                  className={inputClass}
                  rows={2}
                />
                <button
                  type="button"
                  onClick={() => removeVolunteer(index)}
                  className="text-xs text-red-600 hover:text-red-800 font-medium inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Remove</span>
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={addVolunteer}
              className="text-xs font-medium text-teal-700 hover:text-teal-800 inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Add volunteer experience</span>
            </button>
          </EditorSection>

          {/* INTERESTS */}
          <EditorSection
            id="interests"
            title="Interests"
            count={resume.interests.length}
            isOpen={openSections.interests}
            onToggle={toggleSection}
          >
            <div className="flex gap-2">
              <input
                placeholder="Photography"
                value={interestDraft}
                onChange={(e) => setInterestDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addInterest()
                  }
                }}
                className={inputClass}
              />
              <button
                type="button"
                onClick={addInterest}
                className="h-10 px-4 rounded-lg bg-neutral-900 text-white text-xs font-medium hover:bg-neutral-800 transition-colors shrink-0"
              >
                Add
              </button>
            </div>
            {resume.interests.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {resume.interests.map((interest, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1.5 bg-neutral-100 text-neutral-800 px-2.5 py-1 rounded-md text-xs font-medium"
                  >
                    {interest}
                    <button
                      type="button"
                      onClick={() => removeInterest(index)}
                      aria-label={`Remove ${interest}`}
                      className="text-neutral-400 hover:text-neutral-800"
                    >
                      <X className="w-3 h-3" strokeWidth={1.5} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </EditorSection>

          {/* CUSTOM SECTIONS */}
          <EditorSection
            id="custom"
            title="Custom sections"
            count={resume.customSections.length}
            isOpen={openSections.custom}
            onToggle={toggleSection}
          >
            {resume.customSections.map((item) => (
              <div key={item.id} className="border border-neutral-200 rounded-lg p-3.5 space-y-2.5 bg-neutral-50/50">
                <input
                  placeholder="Section title (e.g. Publications)"
                  value={item.title}
                  onChange={(e) =>
                    updateCustomSection(item.id, 'title', e.target.value)
                  }
                  className={inputClass}
                />
                <textarea
                  placeholder="Content"
                  value={item.content}
                  onChange={(e) =>
                    updateCustomSection(item.id, 'content', e.target.value)
                  }
                  className={inputClass}
                  rows={3}
                />
                <button
                  type="button"
                  onClick={() => removeCustomSection(item.id)}
                  className="text-xs text-red-600 hover:text-red-800 font-medium inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Remove</span>
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={addCustomSection}
              className="text-xs font-medium text-teal-700 hover:text-teal-800 inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Add custom section</span>
            </button>
          </EditorSection>

          {/* SECTION ORDER */}
          <EditorSection
            id="order"
            title="Section order"
            isOpen={openSections.order}
            onToggle={toggleSection}
          >
            <p className="text-xs text-neutral-500">
              Drag handles or use arrows to reorder sections in the live preview and PDF.
            </p>
            <SortableSectionList
              sectionOrder={sectionOrder}
              setSectionOrder={setSectionOrder}
              onMove={moveSection}
            />
          </EditorSection>

          {/* ATS CHECKER */}
          <EditorSection
            id="ats"
            title="ATS resume checker"
            count={atsResult ? `${atsResult.score}/100` : undefined}
            isOpen={openSections.ats}
            onToggle={toggleSection}
          >
            <p className="text-xs text-neutral-500 leading-relaxed">
              Check resume completeness and compare keywords with a job description. This is an estimate, not a real ATS prediction.
            </p>
            <textarea
              id="job-description"
              value={jobDescription}
              onChange={(event) => setJobDescription(event.target.value)}
              placeholder="Paste a job description to find matching and missing keywords"
              rows={4}
              className={inputClass}
            />
            <button
              type="button"
              onClick={analyzeResume}
              className="h-9 px-4 rounded-lg bg-neutral-900 text-white text-xs font-medium hover:bg-neutral-800 transition-colors"
            >
              Analyze resume
            </button>

            {atsResult && (
              <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-neutral-800">
                      Estimated ATS readiness
                    </p>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      Based on completeness and keyword overlap
                    </p>
                  </div>
                  <div className="font-mono-meta text-2xl font-medium text-teal-800 tabular-nums">
                    {atsResult.score}
                    <span className="text-sm text-neutral-400">/100</span>
                  </div>
                </div>

                <div className="h-1.5 bg-neutral-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-teal-700 rounded-full"
                    style={{ width: `${atsResult.score}%` }}
                  />
                </div>

                <div className="space-y-1.5">
                  {atsResult.checks.map((check) => (
                    <div
                      key={check.label}
                      className="flex items-center justify-between gap-3 text-xs"
                    >
                      <span className="text-neutral-700">{check.label}</span>
                      <span
                        className={
                          check.passed
                            ? 'text-emerald-700 font-medium'
                            : 'text-amber-700 font-medium'
                        }
                      >
                        {check.passed ? 'Complete' : 'Needs attention'}
                      </span>
                    </div>
                  ))}
                </div>

                {atsResult.hasJobDescription && (
                  <div className="border-t border-neutral-200 pt-3 text-xs space-y-1.5">
                    <p className="font-medium text-neutral-800">
                      Matched {atsResult.matchedKeywords.length} of{' '}
                      {atsResult.matchedKeywords.length + atsResult.missingKeywords.length}{' '}
                      keywords
                    </p>
                    {atsResult.matchedKeywords.length > 0 && (
                      <p className="text-neutral-600">
                        <span className="font-medium text-emerald-700">Found: </span>
                        {atsResult.matchedKeywords.join(', ')}
                      </p>
                    )}
                    {atsResult.missingKeywords.length > 0 && (
                      <p className="text-neutral-600">
                        <span className="font-medium text-amber-700">Missing: </span>
                        {atsResult.missingKeywords.slice(0, 15).join(', ')}
                      </p>
                    )}
                  </div>
                )}

                {atsResult.suggestions.length > 0 && (
                  <div className="border-t border-neutral-200 pt-3">
                    <p className="font-medium text-xs text-neutral-800 mb-1.5">Suggestions</p>
                    <ul className="list-disc pl-4 space-y-1 text-xs text-neutral-600">
                      {atsResult.suggestions.map((suggestion, index) => (
                        <li key={index}>{suggestion}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </EditorSection>
        </section>

        {/* LIVE PREVIEW COLUMN */}
        <section
          className={`lg:col-span-7 min-w-0 w-full print:block ${
            mobileTab === 'editor' ? 'hidden lg:block' : 'block'
          }`}
        >
          {/* TEMPLATE BAR */}
          <div className="bg-white border border-neutral-200 rounded-xl p-3 mb-4 flex flex-wrap items-center justify-between gap-2 print:hidden">
            <span className="text-xs font-medium text-neutral-500 px-1">Template</span>
            <div className="flex flex-wrap gap-1.5" aria-label="Resume templates">
              {TEMPLATES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTemplate(item.id)}
                  aria-pressed={template === item.id}
                  className={`h-8 px-3 rounded-md text-xs font-medium transition-colors ${
                    template === item.id
                      ? 'bg-neutral-900 text-white'
                      : 'bg-neutral-100 text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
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
