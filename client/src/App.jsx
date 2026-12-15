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

function getShareIdFromPath() {
  const match = window.location.pathname.match(/^\/share\/([a-zA-Z0-9_-]+)\/?$/)
  return match ? match[1] : null
}

function App() {
  const [page, setPage] = useState('home')
  const [initialTemplate, setInitialTemplate] = useState('modern')
  const [initialResume, setInitialResume] = useState(null)
  const [shareId, setShareId] = useState(() => getShareIdFromPath())

  useEffect(() => {
    const onPopState = () => setShareId(getShareIdFromPath())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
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
