import { useEffect, useRef, useState } from 'react'
import { gsap, isFinePointer, prefersReducedMotion } from '../lib/motion'
import './cursor.css'

/** Contextual follower: grows and shows a verb ("View", "Drag", "Open") over targets with data-cursor. */
export default function Cursor() {
  const ref = useRef(null)
  const [label, setLabel] = useState('')
  const [enabled] = useState(() => isFinePointer() && !prefersReducedMotion())

  useEffect(() => {
    if (!enabled) return
    const el = ref.current
    const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' })
    let last = ''
    const move = (e) => {
      xTo(e.clientX); yTo(e.clientY)
      const t = e.target.closest?.('[data-cursor]')
      const next = t ? t.dataset.cursor : ''
      if (next !== last) { last = next; setLabel(next) }
      el.classList.toggle('is-link', !t && !!e.target.closest?.('a,button'))
      el.classList.add('is-on')
    }
    const out = () => el.classList.remove('is-on')
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', out)
    return () => { window.removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', out) }
  }, [enabled])

  if (!enabled) return null
  return (
    <div ref={ref} className={`cursor ${label ? 'has-label' : ''}`} aria-hidden="true">
      <span className="cursor__ring" />
      <span className="cursor__label">{label}</span>
    </div>
  )
}
