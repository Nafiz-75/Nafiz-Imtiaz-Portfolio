import { useEffect } from 'react'
import { gsap, ScrollTrigger, prefersReducedMotion } from '../lib/motion'
import { setStore } from '../lib/store'
import { sections } from '../data/content'
import { watchSections } from '../lib/offscreen'
import Work from './Work'
import CaseStudies from './CaseStudies'
import Projects from './Projects'
import About from './About'
import Contact from './Contact'
import '../styles/glass.css' // last, so glass surfaces layer over section styles

/**
 * Everything below the hero. It ships as its own chunk and App mounts it in a React
 * transition, so the first paint only has to build the hero and the loader.
 */
export default function Rest() {
  // Tell the loader the page is fully built, so the reveal never overlaps this work.
  useEffect(() => { setStore({ restReady: true }); return watchSections() }, [])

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
    refresh()
    window.addEventListener('load', refresh)
    document.fonts?.ready.then(refresh)

    // content-visibility (see base.css): switch it on once real sizes are known, and off
    // around every ScrollTrigger refresh so measurements always see the full layout.
    const html = document.documentElement
    const cvOff = () => html.classList.remove('cv-on')
    const cvOn = () => requestAnimationFrame(() => html.classList.add('cv-on'))
    ScrollTrigger.addEventListener('refreshInit', cvOff)
    ScrollTrigger.addEventListener('refresh', cvOn)
    cvOn()
    return () => {
      triggers.forEach((t) => t.kill()); window.removeEventListener('load', refresh)
      ScrollTrigger.removeEventListener('refreshInit', cvOff); ScrollTrigger.removeEventListener('refresh', cvOn); cvOff()
    }
  }, [])

  // 3D chapter entrances: each section's stage swings up out of depth as it scrolls in.
  useEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.ws__stage, .cs__stage, .pj-s__stage, .ab__toolkit, .ct__grid').forEach((el) => {
        gsap.fromTo(el,
          { rotateX: 16, yPercent: 6, z: -120, opacity: 0.25, transformPerspective: 1600, transformOrigin: '50% 100%' },
          { rotateX: 0, yPercent: 0, z: 0, opacity: 1, ease: 'none',
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 62%', scrub: 0.6 } })
      })
    })
    return () => ctx.revert()
  }, [])

  return (
    <>
      <Work />
      <CaseStudies />
      <Projects />
      <About />
      <Contact />
    </>
  )
}
