"""Prepare responsive project imagery for the portfolio.

Reads the originals in ../work, writes multi-width WebP files to public/img
and a manifest (intrinsic size, available widths, tiny blurred placeholder)
to src/data/images.json. Logo-only projects get a composed 16:10 card so they
sit correctly next to full-bleed covers without being upscaled.

Run:  python scripts/prepare-assets.py
"""
import base64
import io
import json
from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
WORK = ROOT.parent / "work"
OUT = ROOT / "public" / "img"
MANIFEST = ROOT / "src" / "data" / "images.json"
WIDTHS = [640, 1024, 1600, 2400]

SOURCES = {
    "obaknil-engine": "OBaknil OTA Booking Engine.png",
    "obaknil-splash": "Mobile App Splash Screen.jpeg",
    "obaknil-app": "Mobile app Main screen.jpeg",
    "dominos-case": "Ordering Pizza in Dhaka, Without the Friction.png",
    "dominos-site": "Domino’s Pizza Ordering Experience website.png",
    "epassport": "Bangladesh E Passport Poral.png",
    "egp": "e-GP Bangladesh Independent UX Audit & Redesign.png",
    "homeward": "homeward.webp",
    "gozayaan": "gozayaan.webp",
    "walton": "Walton Plaza Showroom Laptop Display website.png",
    "minister": "minister.webp",
    "bombay": "bombay.webp",
    "courier": "courier.webp",
    "ecostay": "ecostay.webp",
    "portrait": "hero-cutout.jpg",
    "obaknil-super": "Super Admin Dashboard.png",
    "obaknil-hotelier": "Hotelier Dashboard Panel.png",
}

# Logo / mark artwork: composed onto a card using the artwork's own edge colour.
LOGO_CARDS = {
    "aurum": ("aurum.webp", 0.62),
    "rithos": ("rithos.webp", 0.62),
    "picknear": ("picknear.webp", 0.78),
}


def lqip(im: Image.Image) -> str:
    small = im.convert("RGB").copy()
    small.thumbnail((24, 24))
    small = small.filter(ImageFilter.GaussianBlur(0.6))
    buf = io.BytesIO()
    small.save(buf, "WEBP", quality=40)
    return "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode()


def export(slug: str, im: Image.Image, quality: int = 88) -> dict:
    im = im.convert("RGB")
    w, h = im.size
    widths = [x for x in WIDTHS if x < w] + ([w] if w <= WIDTHS[-1] else [])
    for tw in widths:
        th = round(h * tw / w)
        frame = im if tw == w else im.resize((tw, th), Image.LANCZOS)
        frame.save(OUT / f"{slug}-{tw}.webp", "WEBP", quality=quality, method=6)
    return {"w": w, "h": h, "widths": widths, "lqip": lqip(im)}


def edge_colour(im: Image.Image):
    rgb = im.convert("RGB")
    w, h = rgb.size
    pts = [(2, 2), (w - 3, 2), (2, h - 3), (w - 3, h - 3)]
    px = [rgb.getpixel(p) for p in pts]
    return tuple(sum(c[i] for c in px) // len(px) for i in range(3))


def logo_card(path: Path, fill: float) -> Image.Image:
    src = Image.open(path).convert("RGB")
    cw, ch = 1600, 1000
    card = Image.new("RGB", (cw, ch), edge_colour(src))
    # Never upscale more than 2x so the mark stays crisp.
    scale = min(ch * fill / src.height, cw * fill / src.width, 2.0)
    mark = src.resize((round(src.width * scale), round(src.height * scale)), Image.LANCZOS)
    card.paste(mark, ((cw - mark.width) // 2, (ch - mark.height) // 2))
    return card


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    manifest = {}
    for slug, name in SOURCES.items():
        manifest[slug] = export(slug, Image.open(WORK / name))
        print(f"{slug:16s} {manifest[slug]['w']}x{manifest[slug]['h']}")
    for slug, (name, fill) in LOGO_CARDS.items():
        manifest[slug] = export(slug, logo_card(WORK / name, fill))
        manifest[slug]["card"] = True
        print(f"{slug:16s} card")
    MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST.write_text(json.dumps(manifest, indent=1))


if __name__ == "__main__":
    main()
