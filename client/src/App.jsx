import { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Features from './components/Features'
import TemplatesShowcase from './components/TemplatesShowcase'
import HowItWorks from './components/HowItWorks'
import ATSShowcase from './components/ATSShowcase'
import ResumeExamples from './components/ResumeExamples'
import Pricing from './components/Pricing'
import FAQ from './components/FAQ'
import Footer from './components/Footer'
import ResumeBuilder from './components/ResumeBuilder'
import PublicResumeView from './components/PublicResumeView'
import AuthModal from './components/AuthModal'
import TermsPage from './components/legal/TermsPage'
import PrivacyPage from './components/legal/PrivacyPage'
import CookiesPage from './components/legal/CookiesPage'
import CopyrightPage from './components/legal/CopyrightPage'
import AiDisclaimerPage from './components/legal/AiDisclaimerPage'
import AcceptableUsePage from './components/legal/AcceptableUsePage'
import DataDeletionPage from './components/legal/DataDeletionPage'
import ContactPage from './components/legal/ContactPage'
import { consumeAuthCallback, getCurrentUser } from './utils/authAndStorage'
import { isSupabaseConfigured, supabase } from './utils/supabaseClient'
import { getLegalRoute } from './utils/legalRoutes'

const PENDING_BUILDER_KEY = 'karyvo_pending_builder'

function getShareIdFromPath() {
  const match = window.location.pathname.match(/^\/share\/([a-zA-Z0-9_-]+)\/?$/)
  return match ? match[1] : null
}

function readPendingBuilderIntent() {
  try {
    const raw = sessionStorage.getItem(PENDING_BUILDER_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

function savePendingBuilderIntent(intent) {
  try {
    sessionStorage.setItem(PENDING_BUILDER_KEY, JSON.stringify(intent))
  } catch {
    // ignore
  }
}

function clearPendingBuilderIntent() {
  try {
    sessionStorage.removeItem(PENDING_BUILDER_KEY)
  } catch {
    // ignore
  }
}

function mapSessionUser(sessionUser) {
  if (!sessionUser) return null
  return {
    id: sessionUser.id,
    email: sessionUser.email,
    name:
      sessionUser.user_metadata?.name ||
      sessionUser.email?.split('@')[0] ||
      'User',
  }
}

const LEGAL_PAGE_MAP = {
  terms: TermsPage,
  privacy: PrivacyPage,
  cookies: CookiesPage,
  copyright: CopyrightPage,
  'ai-disclaimer': AiDisclaimerPage,
  'acceptable-use': AcceptableUsePage,
  'data-deletion': DataDeletionPage,
  contact: ContactPage,
}

function App() {
  const [page, setPage] = useState('home')
  const [initialTemplate, setInitialTemplate] = useState('modern')
  const [initialResume, setInitialResume] = useState(null)
  const [shareId, setShareId] = useState(() => getShareIdFromPath())
  const [legalRoute, setLegalRoute] = useState(() => getLegalRoute())
  const [authNotice, setAuthNotice] = useState(null)
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [authModalOpen, setAuthModalOpen] = useState(false)

  useEffect(() => {
    const onPopState = () => {
      setShareId(getShareIdFromPath())
      setLegalRoute(getLegalRoute())
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    let active = true
    consumeAuthCallback()
      .then((result) => {
        if (!active || !result || result.status === 'none') return
        setAuthNotice({
          type: result.status === 'error' ? 'error' : 'success',
          message: result.message,
          status: result.status,
          flow: result.flow,
        })
      })
      .catch((err) => {
        if (!active) return
        setAuthNotice({
          type: 'error',
          message: err?.message || 'Could not complete email verification.',
          status: 'error',
          flow: 'auth_callback',
        })
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true
    getCurrentUser()
      .then((currentUser) => {
        if (!active) return
        setUser(currentUser)
        setAuthReady(true)
      })
      .catch(() => {
        if (!active) return
        setUser(null)
        setAuthReady(true)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = mapSessionUser(session?.user)
      setUser(nextUser)
      setAuthReady(true)
      if (!nextUser) {
        setPage('home')
      }
    })
    return () => {
      data?.subscription?.unsubscribe()
    }
  }, [])

  function openBuilder(templateId = 'modern', exampleResume = null) {
    setInitialTemplate(templateId)
    setInitialResume(exampleResume)
    setPage('builder')
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  function requestBuilder(templateId = 'modern', exampleResume = null) {
    if (user) {
      openBuilder(templateId, exampleResume)
      return
    }
    savePendingBuilderIntent({ templateId, exampleResume })
    setAuthModalOpen(true)
  }

  useEffect(() => {
    if (!authReady || !user) return
    const pending = readPendingBuilderIntent()
    if (!pending) return
    clearPendingBuilderIntent()
    openBuilder(pending.templateId || 'modern', pending.exampleResume || null)
  }, [authReady, user])

  function handleAuthSuccess(loggedInUser) {
    const nextUser = loggedInUser || null
    setUser(nextUser)
    setAuthModalOpen(false)
    if (!nextUser) return
    const pending = readPendingBuilderIntent()
    if (pending) {
      clearPendingBuilderIntent()
      openBuilder(pending.templateId || 'modern', pending.exampleResume || null)
      return
    }
    openBuilder('modern', null)
  }

  if (shareId) {
    return (
      <PublicResumeView
        shareId={shareId}
        onGoHome={() => {
          window.history.pushState({}, '', '/')
          setShareId(null)
          setLegalRoute(null)
          setPage('home')
        }}
      />
    )
  }

  const LegalPage = legalRoute ? LEGAL_PAGE_MAP[legalRoute] : null
  if (LegalPage) {
    return <LegalPage />
  }

  if (page === 'builder') {
    if (!authReady) {
      return (
        <div className="min-h-screen bg-[#fafafa] flex items-center justify-center text-sm text-neutral-500">
          Loading...
        </div>
      )
    }
    if (!user) {
      return (
        <div className="min-h-screen bg-[#f7f4ee] text-[#1f1b16]">
          <Navbar onStart={() => requestBuilder('modern', null)} />
          <main className="max-w-3xl mx-auto px-6 py-24 text-center">
            <p className="text-sm font-medium text-teal-800">Sign in required</p>
            <h1 className="mt-3 text-3xl font-medium tracking-tight">Sign in to create your resume</h1>
            <p className="mt-3 text-[#5e554a]">Create an account or sign in to open the editor.</p>
            <button
              type="button"
              onClick={() => requestBuilder('modern', null)}
              className="mt-8 h-11 px-5 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 transition-colors"
            >
              Sign in to continue
            </button>
          </main>
          <AuthModal
            isOpen={authModalOpen}
            onClose={() => setAuthModalOpen(false)}
            onSuccess={handleAuthSuccess}
          />
        </div>
      )
    }
    return (
      <ResumeBuilder
        initialTemplate={initialTemplate}
        initialResume={initialResume}
        onBack={() => setPage('home')}
        onSignedOut={() => {
          setUser(null)
          setAuthModalOpen(false)
          clearPendingBuilderIntent()
          setPage('home')
        }}
        authNotice={authNotice}
        onClearAuthNotice={() => setAuthNotice(null)}
      />
    )
  }

  return (
    <div className="min-h-screen bg-[#f7f4ee] text-[#1f1b16]">
      <Navbar onStart={() => requestBuilder('modern', null)} />

      <main>
        <Hero onStart={() => requestBuilder('modern', null)} />
        <Features />
        <HowItWorks />
        <ATSShowcase onStart={() => requestBuilder('modern', null)} />
        <TemplatesShowcase onSelectTemplate={(id) => requestBuilder(id, null)} />
        <ResumeExamples
          onUseExample={(ex) => requestBuilder(ex.template || 'modern', ex.resume)}
        />
        <Pricing onStart={() => requestBuilder('modern', null)} />
        <FAQ />
      </main>

      <Footer onStart={() => requestBuilder('modern', null)} />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
      />
    </div>
  )
}

export default App
