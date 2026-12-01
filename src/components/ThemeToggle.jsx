import { motion } from 'motion/react'
import { useTheme } from '../lib/theme'

// Sun ⇄ moon: one SVG whose mask circle slides in to carve the crescent,
// while rays retract. The page itself re-themes with a circular reveal from here.
export default function ThemeToggle({ className = '' }) {
  const { theme, toggle } = useTheme()
  const dark = theme === 'dark'
  const spring = { type: 'spring', stiffness: 260, damping: 22 }
  return (
    <button
      className={`theme-toggle ${className}`}
      onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); toggle({ x: r.left + r.width / 2, y: r.top + r.height / 2 }) }}
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      aria-pressed={dark}
      data-cursor={dark ? 'Light' : 'Dark'}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <mask id="tt-mask">
          <rect width="24" height="24" fill="white" />
          <motion.circle r="7" fill="black" initial={false} animate={{ cx: dark ? 17 : 30, cy: dark ? 7 : -6 }} transition={spring} />
        </mask>
        <motion.circle cx="12" cy="12" fill="currentColor" mask="url(#tt-mask)" initial={false} animate={{ r: dark ? 8 : 4.5 }} transition={spring} />
        <motion.g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" initial={false}
          animate={{ opacity: dark ? 0 : 1, rotate: dark ? -45 : 0, scale: dark ? 0.6 : 1 }} style={{ originX: '12px', originY: '12px' }} transition={spring}>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <line key={a} x1="12" y1="2.5" x2="12" y2="4.5" transform={`rotate(${a} 12 12)`} />
          ))}
        </motion.g>
      </svg>
    </button>
  )
}
