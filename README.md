# Nafiz Imtiaz — Portfolio (v2)

Concept: **"I design the friction out."** A WebGL flow field starts out turbulent (friction) and smooths into a calm current (flow) wherever the pointer goes and as you scroll.

```
npm install
npm run assets   # rebuild responsive images from ../work (Python + Pillow)
npm run dev
npm run build    # static output in dist/, relative base, so it works on any host or subpath
```

- All copy and links: `src/data/content.js`. Image manifest: `src/data/images.json` (generated).
- Chapters: Hero (`gl/flowField.js`) → 01 In production (pinned Obaknil stage) → 02 Case studies (4 layouts) → 03 Independent work (`gl/ring.js`, 3D ring) → 04 Profile → 05 Contact.
- Motion: GSAP + ScrollTrigger + SplitText (scroll, text), Lenis (smooth scroll, driven by the GSAP ticker), Motion (menu, sheet, tilt, toggle), anime.js (SVG line drawing, counters). React Bits patterns adapted: DecryptedText, Magnet, ScrollVelocity, CircularText.
- Theme tokens: `src/styles/tokens.css`. Light and dark are separate palettes, not inversions.
- QA: `node scripts/shoot.mjs http://localhost:4173/ .shots 1440,820,390 light,dark`
