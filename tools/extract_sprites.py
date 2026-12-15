#!/usr/bin/env python3
"""Cut the Nog Night host and chicken off the flat magenta sheets.

The source JPEGs use a noisy magenta around RGB(228, 18, 123). This keys that
colour to alpha, despills the pink edge, and writes tightly cropped PNGs.
"""
from __future__ import annotations

import math
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "sprites"
KEY = (228.0, 18.0, 123.0)
# Distance (green weighted) from the key colour.
INNER = 36.0   # fully transparent
OUTER = 78.0   # fully opaque
DESPILL = 108.0
HOST_TARGET_H = 460  # idle pose, pixels

HOST_SHEET = ROOT / "tools" / "sources" / "host_poses.jpg"
FLY_SHEET = ROOT / "tools" / "sources" / "flyoff_poses.jpg"


def dist(r: float, g: float, b: float) -> float:
    dr = r - KEY[0]
    dg = (g - KEY[1]) * 1.15
    db = b - KEY[2]
    return math.sqrt(dr * dr + dg * dg + db * db)


def despill(r: int, g: int, b: int) -> tuple[int, int, int]:
    """Pull magenta out of an edge pixel without eating the purple umbrella.

    Only the channel that is actually the backdrop (high R and high B, low G)
    is reduced, and only by the excess over the other channels.
    """
    rf, gf, bf = float(r), float(g), float(b)
    # Magenta excess shared by R and B above green.
    spill = min(rf, bf) - gf
    if spill <= 8:
        return r, g, b
    # Leave pixels whose blue dominates (umbrella) or whose red dominates
    # without blue (shoes, comb, mouth).
    if bf > rf + 25 or rf > bf + 70:
        return r, g, b
    # Split the spill across R and B in proportion, but never below green.
    take = spill * 0.85
    rf = max(gf, rf - take * (rf / (rf + bf + 1)))
    bf = max(gf, bf - take * (bf / (rf + bf + 1)))
    return int(rf + 0.5), int(gf + 0.5), int(bf + 0.5)


def key_sheet(src: Image.Image) -> Image.Image:
    src = src.convert("RGB")
    w, h = src.size
    out = Image.new("RGBA", (w, h))
    sp = src.load()
    dp = out.load()
    for y in range(h):
        for x in range(w):
            r, g, b = sp[x, y]
            d = dist(r, g, b)
            if d <= INNER:
                dp[x, y] = (0, 0, 0, 0)
                continue
            if d >= OUTER:
                a = 255
            else:
                t = (d - INNER) / (OUTER - INNER)
                # Ease so the last pink pixels fall off instead of haloing.
                t = t * t
                a = int(255 * t)
            if d < DESPILL:
                r, g, b = despill(r, g, b)
            dp[x, y] = (r, g, b, a)
    return out


def trim(im: Image.Image, pad: int = 2) -> Image.Image:
    bbox = im.getbbox()
    if not bbox:
        raise SystemExit("empty sprite")
    x0, y0, x1, y1 = bbox
    x0 = max(0, x0 - pad)
    y0 = max(0, y0 - pad)
    x1 = min(im.width, x1 + pad)
    y1 = min(im.height, y1 + pad)
    return im.crop((x0, y0, x1, y1))


def crop_span(sheet: Image.Image, x0: int, x1: int) -> Image.Image:
    return trim(sheet.crop((x0, 0, x1, sheet.height)))


def save_png(im: Image.Image, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, "PNG", optimize=True, compress_level=9)


def uniform_scale(sprites: dict[str, Image.Image], reference: str, target_h: int) -> dict[str, Image.Image]:
    ref_h = sprites[reference].height
    scale = target_h / ref_h
    out = {}
    for name, im in sprites.items():
        nw = max(1, int(round(im.width * scale)))
        nh = max(1, int(round(im.height * scale)))
        out[name] = im.resize((nw, nh), Image.Resampling.LANCZOS)
    return out


def drop_magenta_specks(im: Image.Image) -> Image.Image:
    """Clear leftover magenta specks that sit on the transparent edge."""
    px = im.load()
    w, h = im.size
    kill = []
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a < 8:
                continue
            if r > 190 and b > 90 and g < 55 and (r - g) > 130 and abs(r - 228) < 45 and abs(b - 123) < 45:
                kill.append((x, y))
    for x, y in kill:
        px[x, y] = (0, 0, 0, 0)
    return im


def main() -> None:
    host = drop_magenta_specks(key_sheet(Image.open(HOST_SHEET)))
    fly = drop_magenta_specks(key_sheet(Image.open(FLY_SHEET)))

    # Column spans measured from the sheets. A little overlap is trimmed away
    # because empty magenta becomes transparent.
    poses = {
        "host_idle": crop_span(host, 140, 420),
        "host_walk": crop_span(host, 450, 790),
        "host_cheer": crop_span(host, 810, 1180),
        "host_nochicken": crop_span(fly, 140, 680),
        "chicken_fly": crop_span(fly, 690, 1160),
    }
    poses = uniform_scale(poses, "host_idle", HOST_TARGET_H)
    for name, im in poses.items():
        # Resize blends the edge back toward magenta, so key those specks again.
        im = drop_magenta_specks(im)
        im = trim(im, pad=1)
        path = OUT / f"{name}.png"
        save_png(im, path)
        print(f"{name}: {im.size[0]}x{im.size[1]}  {path.stat().st_size // 1024}KB")


if __name__ == "__main__":
    main()
