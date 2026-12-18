
import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Home,
  Sun,
  MoonStar,
  Flower2,
  Heart,
  Infinity,
  Sparkles,
  Menu,
  X,
  Volume2,
  VolumeX,
} from 'lucide-react'

import HomeDashboard from './components/HomeDashboard'
import GratitudeSection from './components/GratitudeSection'
import DreamWorld from './components/DreamWorld'
import UniverseSurprises from './components/UniverseSurprises'
import InnerWorld from './components/InnerWorld'
import BecomingJourney from './components/BecomingJourney'

import './AppPages.css'

const pages = [
  { id: 'home', name: 'Home', icon: Home, subtitle: 'Your little universe' },
  { id: 'present', name: 'The Present', icon: Sun, subtitle: 'Find magic in the ordinary' },
  { id: 'dream', name: 'The Dream World', icon: MoonStar, subtitle: 'Dream it. Believe it. Become it.' },
  { id: 'memories', name: 'The Memory Garden', icon: Flower2, subtitle: 'Little moments, big magic' },
  { id: 'inner', name: 'The Inner World', icon: Heart, subtitle: 'Come home to yourself' },
  { id: 'journey', name: 'The Becoming Journey', icon: Infinity, subtitle: 'Look how far you have come' },
]

const SOUND_KEY = 'as-within-music-preference'
const MUSIC_VOLUME = 0.10

function App() {
  const [activePage, setActivePage] = useState('home')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const [soundEnabled, setSoundEnabled] = useState(() => {
    try {
      return localStorage.getItem(SOUND_KEY) === 'on'
    } catch {
      return false
    }
  })

  const [isPlaying, setIsPlaying] = useState(false)

  const audioRef = useRef<HTMLAudioElement | null>(null)
  const fadeTimerRef = useRef<number | null>(null)

  const currentPage = pages.find((page) => page.id === activePage) ?? pages[0]

  const saveSoundPreference = (enabled: boolean) => {
    try {
      localStorage.setItem(SOUND_KEY, enabled ? 'on' : 'off')
    } catch {
      // Music still works if browser storage is unavailable.
    }
  }

  const clearFadeTimer = () => {
    if (fadeTimerRef.current !== null) {
      window.clearInterval(fadeTimerRef.current)
      fadeTimerRef.current = null
    }
  }

  const fadeVolume = (
    targetVolume: number,
    onComplete?: () => void
  ) => {
    const audio = audioRef.current
    if (!audio) return

    clearFadeTimer()

    const difference = targetVolume - audio.volume
    const steps = 12
    let currentStep = 0
    const startingVolume = audio.volume

    if (Math.abs(difference) < 0.005) {
      audio.volume = targetVolume
      onComplete?.()
      return
    }

    fadeTimerRef.current = window.setInterval(() => {
      currentStep += 1

      const progress = Math.min(currentStep / steps, 1)
      audio.volume = startingVolume + difference * progress

      if (progress >= 1) {
        clearFadeTimer()
        audio.volume = targetVolume
        onComplete?.()
      }
    }, 80)
  }

  const startMusic = async () => {
    const audio = audioRef.current
    if (!audio) return

    try {
      clearFadeTimer()

      audio.volume = 0
      await audio.play()

      setIsPlaying(true)
      fadeVolume(MUSIC_VOLUME)
    } catch (error) {
      setIsPlaying(false)
      console.warn('Music playback needs your interaction:', error)
    }
  }

  const stopMusic = () => {
    const audio = audioRef.current
    if (!audio) return

    clearFadeTimer()

    fadeVolume(0, () => {
      audio.pause()
      audio.currentTime = 0
      setIsPlaying(false)
    })
  }

  const toggleMusic = async () => {
    if (soundEnabled && isPlaying) {
      setSoundEnabled(false)
      saveSoundPreference(false)
      stopMusic()
      return
    }

    setSoundEnabled(true)
    saveSoundPreference(true)
    await startMusic()
  }

  useEffect(() => {
    if (soundEnabled) {
      startMusic()
    }

    return () => {
      clearFadeTimer()
    }
    // Music is initialized once when the app loads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!mobileMenuOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [mobileMenuOpen])

  const navigate = (page: string) => {
    const validPage = pages.some((item) => item.id === page)
    if (!validPage) return

    setActivePage(page)
    setMobileMenuOpen(false)

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  const renderPage = () => {
    switch (activePage) {
      case 'home':
        return <HomeDashboard onNavigate={navigate} />
      case 'present':
        return <GratitudeSection />
      case 'dream':
        return <DreamWorld />
      case 'memories':
        return <UniverseSurprises />
      case 'inner':
        return <InnerWorld />
      case 'journey':
        return <BecomingJourney />
      default:
        return <HomeDashboard onNavigate={navigate} />
    }
  }

  return (
    <div className="app-layout">
      <audio
        ref={audioRef}
        src="/deux-notes.mp3"
        loop
        preload="auto"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      <button
        type="button"
        onClick={toggleMusic}
        aria-label={
          isPlaying
            ? 'Turn background music off'
            : 'Turn background music on'
        }
        title={
          isPlaying
            ? 'Turn background music off'
            : soundEnabled
              ? 'Resume background music'
              : 'Turn background music on'
        }
        style={{
          position: 'fixed',
          right: '22px',
          bottom: '22px',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          gap: '9px',
          padding: '12px 17px',
          border: '1px solid rgba(226, 207, 224, 0.9)',
          borderRadius: '30px',
          background: 'rgba(255, 250, 253, 0.94)',
          color: '#896e91',
          boxShadow: '0 5px 22px rgba(128, 94, 133, 0.13)',
          backdropFilter: 'blur(12px)',
          cursor: 'pointer',
          fontFamily: 'inherit',
          fontSize: '12px',
          fontWeight: 600,
          letterSpacing: '0.3px',
        }}
      >
        {isPlaying ? (
          <Volume2 size={17} strokeWidth={1.8} />
        ) : (
          <VolumeX size={17} strokeWidth={1.8} />
        )}

        <span>
          {isPlaying
            ? 'Sound On'
            : soundEnabled
              ? 'Resume Music'
              : 'Sound Off'}
        </span>
      </button>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.button
            className="mobile-overlay"
            aria-label="Close navigation menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileMenuOpen(false)}
          />
        )}
      </AnimatePresence>

      <aside
        className={`sidebar ${mobileMenuOpen ? 'sidebar-open' : ''}`}
        aria-label="Main sidebar"
      >
        <div className="brand">
          <div className="brand-symbol">✧</div>

          <div>
            <h2>AS WITHIN</h2>
            <p>SO WITHOUT</p>
          </div>

          <button
            className="mobile-close"
            aria-label="Close menu"
            onClick={() => setMobileMenuOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-intro">
          <span>YOUR OWN LITTLE UNIVERSE</span>
          <p>Dream · Align · Become</p>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          <span className="nav-label">EXPLORE</span>

          {pages.map((page) => {
            const Icon = page.icon
            const isActive = activePage === page.id

            return (
              <button
                key={page.id}
                className={`nav-item ${isActive ? 'nav-active' : ''}`}
                onClick={() => navigate(page.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon size={18} strokeWidth={1.7} />
                <span>{page.name}</span>

                {isActive && <span className="active-dot" />}
              </button>
            )
          })}
        </nav>

        <div className="sidebar-bottom">
          <span className="sidebar-bottom-star">✧</span>
          <p>Be gentle with yourself.</p>
          <span>You're a work of art in progress.</span>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button
            className="mobile-menu-button"
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen(true)}
          >
            <Menu size={22} />
          </button>

          <div className="breadcrumb" aria-label="Current page">
            <span>MY UNIVERSE</span>
            <span className="breadcrumb-divider">/</span>
            <strong>{currentPage.name}</strong>
          </div>

          <div className="topbar-note">
            <Sparkles size={15} />
            <span>this space is yours</span>
          </div>
        </header>

        {activePage !== 'home' && (
          <div className="page-heading">
            <div>
              <span className="eyebrow">YOUR PERSONAL SPACE</span>
              <h1>{currentPage.name}</h1>
              <p>{currentPage.subtitle}</p>
            </div>

            <button
              className="back-home"
              onClick={() => navigate('home')}
            >
              <Home size={15} />
              Home
            </button>
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={activePage}
            className="page-content"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>

        <footer className="app-footer">
          <span>MADE WITH LOVE, FOR THE PERSON YOU ARE BECOMING</span>
          <span>✧ AS WITHIN, SO WITHOUT ✧</span>
        </footer>
      </main>
    </div>
  )
}

export default App
