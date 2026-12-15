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
import { consumeAuthCallback } from './utils/authAndStorage'

function getShareIdFromPath() {
  const match = window.location.pathname.match(/^\/share\/([a-zA-Z0-9_-]+)\/?$/)
  return match ? match[1] : null
}

function App() {
  const [page, setPage] = useState('home')
  const [initialTemplate, setInitialTemplate] = useState('modern')
  const [initialResume, setInitialResume] = useState(null)
  const [shareId, setShareId] = useState(() => getShareIdFromPath())
  const [authNotice, setAuthNotice] = useState(null)

  useEffect(() => {
    const onPopState = () => setShareId(getShareIdFromPath())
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
        })
      })
      .catch((err) => {
        if (!active) return
        setAuthNotice({
          type: 'error',
          message: err?.message || 'Could not complete email verification.',
        })
      })
    return () => {
      active = false
    }
  }, [])

  function openBuilder(templateId = 'modern', exampleResume = null) {
    setInitialTemplate(templateId)
    setInitialResume(exampleResume)
    setPage('builder')
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  if (shareId) {
    return (
      <PublicResumeView
        shareId={shareId}
        onGoHome={() => {
          window.history.pushState({}, '', '/')
          setShareId(null)
          setPage('home')
        }}
      />
    )
  }

  if (page === 'builder') {
    return (
      <ResumeBuilder
        initialTemplate={initialTemplate}
        initialResume={initialResume}
        onBack={() => setPage('home')}
        authNotice={authNotice}
        onClearAuthNotice={() => setAuthNotice(null)}
      />
    )
  }

  return (
    <div className="min-h-screen bg-[#f7f4ee] text-[#1f1b16]">
      <Navbar onStart={() => openBuilder('modern', null)} />

      <main>
        <Hero onStart={() => openBuilder('modern', null)} />
        <Features />
        <HowItWorks />
        <ATSShowcase onStart={() => openBuilder('modern', null)} />
        <TemplatesShowcase onSelectTemplate={(id) => openBuilder(id, null)} />
        <ResumeExamples
          onUseExample={(ex) => openBuilder(ex.template || 'modern', ex.resume)}
        />
        <Pricing onStart={() => openBuilder('modern', null)} />
        <FAQ />
      </main>

      <Footer onStart={() => openBuilder('modern', null)} />
    </div>
  )
}

export default App
