"""Builds the AHRMS hero backgrounds from a source photo (path as first argument).
Removes the generator watermark in the bottom-right by cloning nearby grass with a feathered mask,
then writes desktop (3:2), tablet (1:1) and mobile (9:16) crops to public/hrms/hero-*.webp.
Usage: python scripts/hrms-hero-crop.py "C:/path/to/photo.jpg"
"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy.ndimage import gaussian_filter

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'hrms')
im = Image.open(SRC).convert('RGB')
W, H = im.size
a = np.asarray(im, np.float32)

# watermark box (bottom-right), a little generous, cloned from grass 150px to the left and 6px up
x0, x1, y0, y1 = W - 130, W - 4, H - 62, H - 6
dx, dy = 150, 6
patch = a[y0 - dy:y1 - dy, x0 - dx:x1 - dx]
mask = np.zeros((H, W), np.float32)
mask[y0:y1, x0:x1] = 1
mask = gaussian_filter(mask, 5)[..., None]
layer = a.copy()
layer[y0:y1, x0:x1] = patch
# match the cloned patch brightness to its new surroundings
ring = np.zeros((H, W), bool); ring[y0 - 14:y1 + 14, x0 - 14:x1 + 14] = True; ring[y0:y1, x0:x1] = False
gain = a[ring].mean(0) / layer[y0:y1, x0:x1].mean(0)
layer[y0:y1, x0:x1] *= gain
a = a * (1 - mask) + layer * mask
clean = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def make(name, box, size, q):
    c = clean.crop(box).resize(size, Image.LANCZOS)
    c = c.filter(ImageFilter.UnsharpMask(radius=1.6, percent=70, threshold=2))
    arr = np.asarray(c, np.float32) + np.random.default_rng(3).normal(0, 2.2, (size[1], size[0], 1))  # fine grain hides upscaling softness
    out = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    p = os.path.join(OUT, f'hero-{name}.webp')
    out.save(p, 'WEBP', quality=q, method=6)
    print(name, size, os.path.getsize(p) // 1024, 'KB')


make('desktop', (0, 0, W, H), (2496, 1664), 80)
cx = int(W * .42)
make('tablet', (cx - H // 2, 0, cx + H // 2, H), (1664, 1664), 80)
mw = int(H * 9 / 16)
make('mobile', (int(W * .36) - mw // 2, 0, int(W * .36) + mw // 2, H), (1080, 1920), 78)
