import './sheet.css'
import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { lockScroll } from '../lib/smooth'
import { BEZIER } from '../lib/motion'
import { LinkRow } from '../components/LinkPill'
import Img from '../components/Img'
import Icon from '../components/Icon'

/** Full-size cover viewer — the image at its own aspect ratio, nothing on top of it. */
export default function ProjectSheet({ project, onClose }) {
  const ref = useRef(null)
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
        <motion.div className="sheet" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.25 } }}>
          <button className="sheet__scrim" onClick={onClose} aria-label="Close project" tabIndex={-1} />
          <motion.div ref={ref} className="sheet__panel" role="dialog" aria-modal="true" aria-labelledby="sheet-title"
            initial={{ y: '8%', opacity: 0, scale: 0.97 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: '4%', opacity: 0, transition: { duration: 0.25 } }}
            transition={{ duration: 0.7, ease: BEZIER.out }}>
            <button className="sheet__close" onClick={onClose} aria-label="Close project"><Icon name="close" size={20} /></button>
            <Img slug={project.image} alt={`${project.title}: ${project.type} cover`} sizes="(min-width: 1024px) 66vw, 100vw" fit="contain" className="sheet__img" />
            <div className="sheet__info">
              <p className="t-label">{project.type}</p>
              <h3 id="sheet-title" className="t-h3">{project.title}</h3>
              <p className="t-body">{project.summary} {project.detail}</p>
              <LinkRow links={project.links} />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
