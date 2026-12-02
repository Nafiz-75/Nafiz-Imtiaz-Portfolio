import './sheet.css'
import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { lockScroll } from '../lib/smooth'
import { BEZIER } from '../lib/motion'
import { LinkRow } from '../components/LinkPill'
import Img from '../components/Img'
import Icon from '../components/Icon'

/** Where a click happened, in viewport px — the mask transition grows from there. */
export function originOf(e) {
  if (e && e.clientX) return { x: e.clientX, y: e.clientY }
  const r = e?.currentTarget?.getBoundingClientRect?.()
  return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null
}

const circle = (o, r) => `circle(${r}px at ${o.x}px ${o.y}px)`

/**
 * Full-size project viewer, opened with a mask transition: a circle grows out of the
 * clicked card until it covers the screen, then the cover wipes up inside it.
 */
export default function ProjectSheet({ project, origin, onClose }) {
  const ref = useRef(null)
  const o = origin ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 }
  const R = Math.hypot(Math.max(o.x, window.innerWidth - o.x), Math.max(o.y, window.innerHeight - o.y)) + 20
  useEffect(() => {
    if (!project) return
    lockScroll(true)
    const prev = document.activeElement
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Tab') {
        const f = ref.current?.querySelectorAll('a,button')
        if (!f?.length) return
        const first = f[0], last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    requestAnimationFrame(() => ref.current?.querySelector('.sheet__close')?.focus())
    return () => { lockScroll(false); document.removeEventListener('keydown', onKey); prev?.focus?.() }
  }, [project, onClose])

  return createPortal(
    <AnimatePresence>
      {project && (
        <motion.div className="sheet" initial={{ clipPath: circle(o, 0) }} animate={{ clipPath: circle(o, R) }}
          exit={{ clipPath: circle(o, 0), transition: { duration: 0.6, ease: BEZIER.inOut } }}
          transition={{ duration: 0.85, ease: BEZIER.inOut }}>
          <button className="sheet__scrim" onClick={onClose} aria-label="Close project" tabIndex={-1} />
          <div ref={ref} className="sheet__panel" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
            <motion.button className="sheet__close" onClick={onClose} aria-label="Close project"
              initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.55, type: 'spring', stiffness: 260, damping: 18 }}>
              <Icon name="close" size={20} />
            </motion.button>
            <motion.div className="sheet__media" initial={{ clipPath: 'inset(100% 0% 0% 0% round 14px)' }} animate={{ clipPath: 'inset(0% 0% 0% 0% round 14px)' }}
              transition={{ delay: 0.35, duration: 0.9, ease: BEZIER.out }}>
              <motion.div initial={{ scale: 1.15 }} animate={{ scale: 1 }} transition={{ delay: 0.35, duration: 1.2, ease: BEZIER.out }}>
                <Img slug={project.image} alt={`${project.title}: ${project.type} cover`} sizes="(min-width: 1024px) 66vw, 100vw" fit="contain" className="sheet__img" />
              </motion.div>
            </motion.div>
            <motion.div className="sheet__info" initial="hide" animate="show"
              variants={{ show: { transition: { staggerChildren: 0.07, delayChildren: 0.5 } } }}>
              {[
                <p className="t-label" key="a">{project.type}</p>,
                <h3 id="sheet-title" className="t-h3" key="b">{project.title}</h3>,
                <p className="t-body" key="c">{project.summary} {project.detail}</p>,
                <LinkRow links={project.links} key="d" />,
              ].map((el) => (
                <div key={el.key} className="sheet__line">
                  <motion.div variants={{ hide: { y: '115%' }, show: { y: 0, transition: { duration: 0.8, ease: BEZIER.out } } }}>{el}</motion.div>
                </div>
              ))}
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
