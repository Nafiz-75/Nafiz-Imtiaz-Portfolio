import { useEffect, useRef } from 'react'
import { useStore } from '../lib/store'
import { scrollToTarget, getLenis } from '../lib/smooth'
import { sections } from '../data/content'

/** Desktop chapter rail: always-visible table of contents with live reading progress. */
export default function IndexRail() {
  const active = useStore((s) => s.active)
  const fill = useRef(null)

  useEffect(() => {
    const on = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      if (fill.current) fill.current.style.transform = `scaleY(${max > 0 ? window.scrollY / max : 0})`
    }
    on()
    const l = getLenis()
    l ? l.on('scroll', on) : window.addEventListener('scroll', on, { passive: true })
    return () => { l ? l.off('scroll', on) : window.removeEventListener('scroll', on) }
  }, [])

  return (
    <nav className="rail" aria-label="Chapters">
      <span className="rail__track" aria-hidden="true"><i ref={fill} /></span>
      <ol className="rail__list">
        {sections.map((s) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              className={`rail__item ${active === s.id ? 'is-active' : ''}`}
              aria-current={active === s.id ? 'true' : undefined}
              onClick={(e) => { e.preventDefault(); scrollToTarget(s.id === 'top' ? 0 : `#${s.id}`) }}
            >
              <span className="rail__num">{s.num}</span>
              <span className="rail__label">{s.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
