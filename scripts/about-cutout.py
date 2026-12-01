"""Clean the About portrait cutout: drop stray specks, kill red fringe in the soft edge."""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
a = np.asarray(Image.open(ROOT.parent / "work" / "about-portrait.png").convert("RGBA")).astype(np.float32)
rgb, al = a[..., :3], a[..., 3]
solid = al > 40
lab, n = ndimage.label(solid)
sizes = ndimage.sum(solid, lab, range(1, n + 1))
keep = lab == (1 + int(np.argmax(sizes)))
keep = ndimage.binary_dilation(keep, iterations=2)          # keep the soft edge of the main body
al[~keep] = 0
r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
fringe = (r > 90) & (g < 0.45 * r) & (b < 0.45 * r) & (al < 235) & (r - g > 70)
edge = ndimage.distance_transform_edt(al > 200) <= 4
al[fringe & edge] *= 0.0
al = ndimage.gaussian_filter(al, 0.5)
out = Image.fromarray(np.dstack([rgb, al]).clip(0, 255).astype(np.uint8), "RGBA")
for w in (640, 1085):
    f = out if w == out.width else out.resize((w, round(out.height * w / out.width)), Image.LANCZOS)
    f.save(ROOT / "public" / "img" / f"about-cut-{w}.webp", "WEBP", quality=90, method=6)
print(out.size)
