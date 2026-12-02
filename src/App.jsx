import { useEffect } from 'react'
import { ScrollTrigger } from './lib/motion'
import { initSmoothScroll } from './lib/smooth'
import { setStore } from './lib/store'
import { sections } from './data/content'
import Preloader from './components/Preloader'
import Header from './components/Header'
import MenuOverlay from './components/MenuOverlay'
import Cursor from './components/Cursor'
import Hero from './sections/Hero'
import Work from './sections/Work'
import CaseStudies from './sections/CaseStudies'
import Projects from './sections/Projects'
import About from './sections/About'
import Contact from './sections/Contact'

// Smooth scroll must exist before any ScrollTrigger is created.
initSmoothScroll()

export default function App() {
  // Track the chapter crossing the middle of the viewport for every nav widget.
  useEffect(() => {
    const triggers = sections.map((s) =>
      ScrollTrigger.create({
        trigger: `#${s.id}`,
        start: 'top 50%',
        end: 'bottom 50%',
        onToggle: (self) => self.isActive && setStore({ active: s.id }),
      }),
    )
    // Images and fonts change heights after first layout; re-measure once settled.
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    document.fonts?.ready.then(refresh)
    return () => { triggers.forEach((t) => t.kill()); window.removeEventListener('load', refresh) }
  }, [])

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
        <Work />
        <CaseStudies />
        <Projects />
        <About />
        <Contact />
      </main>
    </>
  )
}
