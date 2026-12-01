import { useState } from 'react'
import { getImage } from '../lib/images'

// Responsive, CLS-free image: intrinsic ratio reserved, blurred LQIP underneath,
// srcset so each device downloads only the width it needs — originals stay sharp.
export default function Img({ slug, alt, sizes = '100vw', priority = false, fit = 'cover', className = '', style, imgStyle, ...rest }) {
  const im = getImage(slug)
  const [loaded, setLoaded] = useState(false)
  return (
    <div
      className={`media ${className}`}
      style={{ aspectRatio: `${im.w} / ${im.h}`, backgroundImage: loaded ? 'none' : `url(${im.lqip})`, ...style }}
      {...rest}
    >
      <img
        src={im.src}
        srcSet={im.srcSet}
        sizes={sizes}
        width={im.w}
        height={im.h}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        data-loaded={loaded}
        onLoad={() => setLoaded(true)}
        ref={(n) => { if (n?.complete && n.naturalWidth && !loaded) setLoaded(true) }}
        style={{ objectFit: fit, ...imgStyle }}
        draggable="false"
      />
    </div>
  )
}
