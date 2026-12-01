import manifest from '../data/images.json'

const BASE = import.meta.env.BASE_URL

export function getImage(slug) {
  const m = manifest[slug]
  if (!m) throw new Error(`Unknown image: ${slug}`)
  const url = (w) => `${BASE}img/${slug}-${w}.webp`
  return {
    ...m,
    ratio: m.w / m.h,
    src: url(m.widths.find((w) => w >= 1600) ?? m.w),
    url,
    srcSet: m.widths.map((w) => `${url(w)} ${w}w`).join(', '),
  }
}

export const asset = (path) => `${BASE}${path}`
