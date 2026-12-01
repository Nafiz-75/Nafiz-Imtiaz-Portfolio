import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../lib/motion'

const GLYPHS = '#%&*+=<>/\\[]{}0123456789ABCDEFGHJKLMNPQRSTUVWXYZ'

/**
 * Adapted from React Bits <DecryptedText/>: characters resolve left→right.
 * The real word is always in the accessible name; only the visual layer scrambles.
 */
export default function Decrypt({ text, play = true, speed = 38, className = '', onHover = false }) {
  const [out, setOut] = useState(text)
  const timer = useRef(0)

  const run = () => {
    if (prefersReducedMotion()) return setOut(text)
    clearInterval(timer.current)
    let frame = 0
    const total = text.length * 3
    timer.current = setInterval(() => {
      frame++
      const resolved = Math.floor(frame / 3)
      setOut(text.split('').map((c, i) => (i < resolved || c === ' ' ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join(''))
      if (frame >= total) { clearInterval(timer.current); setOut(text) }
    }, speed)
  }

  useEffect(() => { if (play) run(); return () => clearInterval(timer.current) }, [play, text])

  return (
    <span className={className} aria-label={text} onPointerEnter={onHover ? run : undefined}>
      <span aria-hidden="true">{out}</span>
    </span>
  )
}
