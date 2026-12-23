"""Clears the nonsense letters from the pink strip in hero.jpg and writes hero-clean.jpg.
Only the letters change: each is filled with the strip's own color beside it, plus grain taken from the strip."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
ROOT = Path(__file__).resolve().parent.parent
picture = Image.open(ROOT / "hero.jpg").convert("RGB")
X, Y, W, H = 850, 236, 470, 160
crop = picture.crop((X, Y, X + W, Y + H)); a = np.asarray(crop).astype(float)
strip = Image.new("L", (W, H)); ImageDraw.Draw(strip).polygon([(x - X, y - Y) for x, y in [(873, 283), (1298, 327), (1298, 352), (873, 309)]], fill=255)
strip = np.asarray(strip) > 0
soft = np.asarray(crop.filter(ImageFilter.GaussianBlur(1.2))).astype(float)
base = np.median(soft[strip], axis=0)
ink = strip & (soft[..., 1] - base[1] > 9)
letters = np.asarray(Image.fromarray((ink * 255).astype("uint8")).filter(ImageFilter.MaxFilter(9))) > 0
letters &= strip
clean = strip & ~letters
def blur(m, r):
    k = np.exp(-0.5 * (np.arange(-3 * r, 3 * r + 1) / r) ** 2); k /= k.sum()
    for axis in (0, 1): m = np.apply_along_axis(np.convolve, axis, m, k, "same")
    return m
weight = blur(clean.astype(float), 24)
level = np.stack([blur(a[..., k] * clean, 24) / np.maximum(weight, 1e-4) for k in range(3)], -1)
rng = np.random.default_rng(3); ys, xs = np.nonzero(clean); grain = a - level
fill = level.copy()
# Grain moves in small patches, so its texture stays the picture's own.
for y in range(0, H, 4):
    for x in range(0, W, 4):
        if not letters[y:y + 4, x:x + 4].any(): continue
        for _ in range(400):
            i = rng.integers(len(ys)); v, u = ys[i], xs[i]
            if v + 4 <= H and u + 4 <= W and clean[v:v + 4, u:u + 4].all(): break
        h, w = fill[y:y + 4, x:x + 4].shape[:2]; fill[y:y + 4, x:x + 4] += grain[v:v + h, u:u + w]
edge = blur(letters.astype(float), 1)[..., None] * strip[..., None]
out = a * (1 - edge) + fill * edge
picture.paste(Image.fromarray(np.clip(out, 0, 255).astype("uint8")), (X, Y))
picture.save(ROOT / "hero-clean.jpg", quality=92, optimize=True)
print("letters", int(letters.sum()), "clean", int(clean.sum()))
