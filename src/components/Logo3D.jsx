import { useRef } from 'react'
import { siFigma, siBehance, siGithub, siReact, siVite, siTailwindcss, siJavascript, siHtml5, siCss, siGit, siPython } from 'simple-icons'
import './logo3d.css'

// LinkedIn's mark is not in simple-icons; this is the plain "in" monogram, drawn to the same 24-unit grid.
const linkedin = 'M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z'

export const LOGOS = {
  LinkedIn: linkedin, Behance: siBehance.path, GitHub: siGithub.path, Figma: siFigma.path, FigJam: siFigma.path,
  React: siReact.path, Vite: siVite.path, 'Tailwind CSS': siTailwindcss.path, JavaScript: siJavascript.path,
  HTML5: siHtml5.path, CSS3: siCss.path, Git: siGit.path, Python: siPython.path,
}
const brandOf = (name) => LOGOS[name] || LOGOS[name.split(' (')[0]]
export const hasLogo = (name) => Boolean(brandOf(name))

const DEPTH = 7 // extrusion layers

/**
 * A brand mark as a real 3D object: the glyph is extruded through stacked layers in
 * preserve-3d space (forest 700 → 500 sides, cream face). It idles with a slow sway,
 * leans toward the pointer and spins once on hover.
 */
export default function Logo3D({ name, size = 28, className = '' }) {
  const ref = useRef(null)
  const d = brandOf(name)
  if (!d) return null
  const move = (e) => {
    const el = ref.current, r = el.getBoundingClientRect()
    el.style.setProperty('--lx', ((e.clientY - r.top) / r.height - 0.5) * -40 + 'deg')
    el.style.setProperty('--ly', ((e.clientX - r.left) / r.width - 0.5) * 50 + 'deg')
  }
  const leave = () => { ref.current?.style.removeProperty('--lx'); ref.current?.style.removeProperty('--ly') }
  return (
    <span ref={ref} className={`logo3d ${className}`} style={{ '--s': `${size}px` }} onPointerMove={move} onPointerLeave={leave} aria-hidden="true">
      <span className="logo3d__rig">
        {Array.from({ length: DEPTH }, (_, k) => (
          <svg key={k} viewBox="0 0 24 24" className="logo3d__layer" style={{ '--k': k }}>
            <path d={d} />
          </svg>
        ))}
      </span>
    </span>
  )
}
