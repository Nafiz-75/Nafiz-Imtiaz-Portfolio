import { lazy, startTransition, Suspense, useEffect, useState } from 'react'
import { initSmoothScroll } from './lib/smooth'
import Preloader from './components/Preloader'
import Header from './components/Header'
import MenuOverlay from './components/MenuOverlay'
import Cursor from './components/Cursor'
import Hero from './sections/Hero'

const Rest = lazy(() => import('./sections/Rest'))

// Smooth scroll must exist before any ScrollTrigger is created.
initSmoothScroll()

export default function App() {
  // Below-the-fold chapters render in a transition: React builds them in small slices
  // between frames (while the loader is up) instead of one long blocking task.
  const [rest, setRest] = useState(false)
  useEffect(() => { startTransition(() => setRest(true)) }, [])

  // Squash & stretch: a CTA released after a press springs back with a bounce.
  useEffect(() => {
    const SEL = '.squash, .hero__cta, .ct__mail, .link-pill--case'
    const up = (e) => {
      const el = e.target.closest?.(SEL)
      if (!el) return
      el.classList.remove('is-released'); void el.offsetWidth; el.classList.add('is-released')
    }
    const end = (e) => { if (e.animationName === 'squash-release') e.target.classList.remove('is-released') }
    document.addEventListener('pointerup', up)
    document.addEventListener('animationend', end)
    return () => { document.removeEventListener('pointerup', up); document.removeEventListener('animationend', end) }
  }, [])

  return (
    <>
      <a className="skip-link" href="#work">Skip to work</a>
      <Preloader />
      <Header />
      <MenuOverlay />
      <Cursor />
      <main>
        <Hero />
        {rest && <Suspense fallback={null}><Rest /></Suspense>}
      </main>
    </>
  )
}
