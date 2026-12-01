import { useEffect, useRef, useState } from 'react'
import { useStore, setStore } from '../lib/store'
import { useDhakaTime } from '../lib/hooks'
import { scrollToTarget, getLenis } from '../lib/smooth'
import { sections, person } from '../data/content'
import ThemeToggle from './ThemeToggle'
import './nav.css'

export default function Header() {
  const active = useStore((s) => s.active)
  const menuOpen = useStore((s) => s.menuOpen)
  const time = useDhakaTime()
  const [hidden, setHidden] = useState(false)
  const [solid, setSolid] = useState(false)
  const lastY = useRef(0)

  useEffect(() => {
    const on = () => {
      const y = window.scrollY
      setSolid(y > 40)
      // Hide while reading downward, return the moment the visitor scrolls up.
      setHidden(y > window.innerHeight * 0.9 && y > lastY.current + 2)
      if (y < lastY.current - 2 || y < 40) setHidden(false)
      lastY.current = y
    }
    const l = getLenis()
    l ? l.on('scroll', on) : window.addEventListener('scroll', on, { passive: true })
    return () => { l ? l.off('scroll', on) : window.removeEventListener('scroll', on) }
  }, [])

  const cur = sections.find((s) => s.id === active) ?? sections[0]

  return (
    <header className={`hdr ${menuOpen ? "is-over-menu" : ""} ${solid ? 'is-solid' : ''} ${hidden && !menuOpen ? 'is-hidden' : ''}`}>
      <div className="hdr__inner">
        <a href="#top" className="hdr__brand" onClick={(e) => { e.preventDefault(); scrollToTarget(0) }} aria-label={`${person.name}, back to top`}>
          <span className="hdr__mark" aria-hidden="true">N<i>I</i></span>
          <span className="hdr__brand-text">
            <strong>{person.name}</strong>
            <span>{person.role}</span>
          </span>
        </a>

        <p className="hdr__chapter t-label" aria-live="polite">
          <span className="accent">{cur.num}</span> {cur.label}
        </p>

        <div className="hdr__actions">
          <span className="hdr__time t-label" title="Local time in Dhaka">DHK {time}</span>
          <a className="hdr__status" href={`mailto:${person.email}`} data-cursor="Say hi">
            <span className="hdr__dot" aria-hidden="true" /> Open to opportunities
          </a>
          <ThemeToggle className="hdr__btn" />
          <button
            className={`hdr__menu ${menuOpen ? 'is-open' : ''}`}
            onClick={() => setStore({ menuOpen: !menuOpen })}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
          >
            <span className="hdr__menu-label">{menuOpen ? 'Close' : 'Menu'}</span>
            <span className="hdr__burger" aria-hidden="true"><i /><i /></span>
          </button>
        </div>
      </div>
    </header>
  )
}
