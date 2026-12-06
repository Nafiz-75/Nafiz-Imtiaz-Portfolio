// Pre-warming: three.js uploads textures and compiles shaders on the first frame that
// draws them, which is the frame where a scene scrolls into view. These helpers do that
// work ahead of time, in idle slots, so arriving at a scene never stalls the scroll.
const idle = (fn) => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 800 }) : setTimeout(fn, 50))

// Decode the image off the main thread, then upload it (with mipmaps) while idle.
export function prewarmTexture(renderer, tex) {
  const img = tex.image
  const decoded = img && typeof img.decode === 'function' ? img.decode().catch(() => {}) : Promise.resolve()
  decoded.then(() => idle(() => { try { renderer.initTexture(tex) } catch { /* uploads on first draw instead */ } }))
}

// Compile every material's program now (in parallel where the GPU driver allows).
export function precompile(renderer, scene, camera) {
  idle(() => {
    try {
      if (renderer.compileAsync) renderer.compileAsync(scene, camera).catch(() => {})
      else renderer.compile(scene, camera)
    } catch { /* compiles on first draw instead */ }
  })
}
