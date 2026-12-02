import { forwardRef } from 'react'

/**
 * The light source of the hero beam. The projector body is gone; only its glowing lens
 * remains, and the WebGL beam is thrown from the `.pj__lens` point.
 */
const Projector = forwardRef(function Projector({ className = '' }, lensRef) {
  return (
    <div className={`pj ${className}`} aria-hidden="true">
      <span className="pj__glow" />
      <span ref={lensRef} className="pj__lens" />
    </div>
  )
})

export default Projector
