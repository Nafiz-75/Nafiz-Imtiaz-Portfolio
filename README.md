# Nafiz Imtiaz — Portfolio (v2)

Concept: **"I look closer."** A cinematic projection room. A film-leader countdown loads the site, then a projector beam (WebGL) burns the portrait in, with a grainy double-exposure echo and a magnifying lens that follows the pointer.

```
npm install
npm run assets   # rebuild responsive images from ../work (Python + Pillow)
npm run dev
npm run build    # static output in dist/, relative base, so it works on any host or subpath
```

- All copy and links: `src/data/content.js`. Image manifest: `src/data/images.json` (generated).
- Chapters: Hero (`gl/stage.js`) → 01 Now shipping (Obaknil, CSS-3D stack of real screens) → 02 Case studies (`gl/dice.js`, 3D die; faces repaint so any number of cases fit) → 03 Projects (`gl/arc.js`, draggable arc gallery) → 04 About → 05 Contact.
- QA: `node scripts/qa.mjs <url> <outDir> <width> <theme>` screenshots the hero and every chapter.
- Motion: GSAP + ScrollTrigger + SplitText (scroll, text), Lenis (smooth scroll, driven by the GSAP ticker), Motion (menu, sheet, tilt, toggle), anime.js (SVG line drawing, counters). React Bits patterns adapted: DecryptedText, Magnet, ScrollVelocity, CircularText.
- Theme tokens: `src/styles/tokens.css`. Light and dark are separate palettes, not inversions.
- QA: `node scripts/shoot.mjs http://localhost:4173/ .shots 1440,820,390 light,dark`
