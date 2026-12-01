import { useEffect, useState } from 'react'

const KEY = 'ni-theme'

export function initialTheme() {
  const saved = localStorage.getItem(KEY)
  if (saved === 'light' || saved === 'dark') return saved
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function apply(theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0d0e0d' : '#f2efe8')
  window.dispatchEvent(new CustomEvent('themechange', { detail: theme }))
}

export function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light')

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onSys = (e) => { if (!localStorage.getItem(KEY)) { const t = e.matches ? 'dark' : 'light'; apply(t); setTheme(t) } }
    mq.addEventListener('change', onSys)
    return () => mq.removeEventListener('change', onSys)
  }, [])

  // Circular reveal from the toggle's position (View Transitions API), CSS fade fallback.
  const toggle = (origin) => {
    const next = theme === 'dark' ? 'light' : 'dark'
    const commit = () => { apply(next); setTheme(next); localStorage.setItem(KEY, next) }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!document.startViewTransition || reduce) {
      document.documentElement.classList.add('theme-fallback')
      commit()
      setTimeout(() => document.documentElement.classList.remove('theme-fallback'), 600)
      return
    }
    const x = origin?.x ?? window.innerWidth - 60
    const y = origin?.y ?? 36
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    const vt = document.startViewTransition(commit)
    vt.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 780, easing: 'cubic-bezier(0.76, 0, 0.24, 1)', pseudoElement: '::view-transition-new(root)' },
      )
    })
  }

  return { theme, toggle }
}

export const readCssColor = (name) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim()
