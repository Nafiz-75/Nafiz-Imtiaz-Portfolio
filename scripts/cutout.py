"""Turn the black-backdrop portrait into a real alpha cutout.

Background = near-black pixels connected to the image border (so dark hair,
beard and shadows inside the silhouette stay fully opaque). The edge is
feathered from the pixel's own brightness and un-premultiplied so no dark or
coloured fringe remains. Writes public/img/portrait-cut-<w>.webp.
"""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
src = np.asarray(Image.open(ROOT.parent / "work" / "hero-cutout.jpg").convert("RGB")).astype(np.float32)
m = src.max(axis=2)

dark = m <= 6
lab, _ = ndimage.label(dark)
border = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
bg = np.isin(lab, border[border > 0])
# small enclosed gaps (between arms) that are truly black are background too
bg |= ndimage.binary_opening(dark, iterations=2) & (ndimage.label(dark)[0] > 0) & (m <= 2)

dist = ndimage.distance_transform_edt(~bg)            # px from background
edge = dist <= 3
alpha = np.ones_like(m)
alpha[bg] = 0
ramp = np.clip((m - 4) / 28.0, 0, 1)
alpha[edge & ~bg] = np.maximum(ramp[edge & ~bg], np.clip((dist[edge & ~bg] - 1) / 2.0, 0, 1))
alpha = ndimage.gaussian_filter(alpha, 0.6)
alpha[bg & (ndimage.distance_transform_edt(bg) > 2)] = 0

rgb = src.copy()
k = (alpha > 0.02) & (alpha < 1)
rgb[k] = np.clip(rgb[k] / alpha[k, None], 0, 255)
out = np.dstack([rgb, alpha * 255]).astype(np.uint8)
im = Image.fromarray(out, "RGBA")
for w in (640, 862):
    f = im if w == im.width else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    f.save(ROOT / "public" / "img" / f"portrait-cut-{w}.webp", "WEBP", quality=92, method=6)
# preview on charcoal for QA
prev = Image.new("RGBA", im.size, (30, 28, 27, 255)); prev.alpha_composite(im)
prev.convert("RGB").save(ROOT / ".shots-cut.jpg", quality=90)
print("ok", im.size)
