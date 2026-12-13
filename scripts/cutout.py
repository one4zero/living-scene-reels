"""Вырезает героя с ровного серого фона: ключ по цвету + связность с краем кадра, мягкий край, очистка серой каймы.
python -E -X utf8 tools/cutout.py img/man_dua.png public/people/man_dua.png
Печатает: размер после обрезки, верх головы (x, y), самую широкую строку внизу.
"""
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

src, dst = sys.argv[1], sys.argv[2]
im = np.asarray(Image.open(src).convert("RGB")).astype(np.float32)
h, w, _ = im.shape
edge = np.concatenate([im[:12].reshape(-1, 3), im[-12:].reshape(-1, 3), im[:, :12].reshape(-1, 3), im[:, -12:].reshape(-1, 3)])
bg = np.median(edge, axis=0)
d = np.sqrt(((im - bg) ** 2).sum(-1))
# фон: близко к серому и связан с краем кадра
near = d < 22
lab, n = ndimage.label(near)
border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
sizes0 = ndimage.sum(near, lab, range(1, n + 1))
big = {i + 1 for i, sz in enumerate(sizes0) if sz > 400}
if "--multi" in sys.argv:
    # объекты: фон — серое, связанное с краем; замкнутые «окна» — только почти точно цвета фона и крупные
    strict = d < 7
    lab_s, n_s = ndimage.label(strict)
    sz_s = ndimage.sum(strict, lab_s, range(1, n_s + 1))
    holes = np.isin(lab_s, [i + 1 for i, sz in enumerate(sz_s) if sz > 1500]) & ("--noholes" not in sys.argv)
    bgmask = np.isin(lab, list(border)) | holes
else:
    bgmask = np.isin(lab, list(border | big))
# фигура — всё, что не фон; закрытые серые «окна» (между рукой и телом) тоже фон
fg = ~bgmask
lab2, n2 = ndimage.label(fg)
if n2 > 1:
    sizes = ndimage.sum(fg, lab2, range(1, n2 + 1))
    if "--multi" in sys.argv:
        # пары (обувь, две руки): оставить все крупные части
        keep = [i + 1 for i, sz in enumerate(sizes) if sz > 0.08 * sizes.max()]
        fg = np.isin(lab2, keep)
    else:
        keep = 1 + int(np.argmax(sizes))
        fg = lab2 == keep
# мягкий край: альфа по расстоянию от серого в полосе у границы
alpha = fg.astype(np.float32)
band = ndimage.binary_dilation(fg, iterations=2) & ~ndimage.binary_erosion(fg, iterations=2)
soft = np.clip((d - 10) / 34, 0, 1)
alpha = np.where(band, np.minimum(alpha + 0.0, soft) * ndimage.binary_dilation(fg, iterations=1), alpha)
alpha = ndimage.gaussian_filter(alpha, 0.7)
alpha = np.clip(alpha, 0, 1)
# убрать серую кайму: C = (C - (1-a)*bg) / a
a3 = alpha[..., None]
rgb = np.where(a3 > 0.02, (im - (1 - a3) * bg) / np.maximum(a3, 0.02), im)
rgb = np.clip(rgb, 0, 255)
out = np.dstack([rgb, alpha * 255]).astype(np.uint8)
ys, xs = np.where(alpha > 0.5)
y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
pad = 4
y0, x0 = max(0, y0 - pad), max(0, x0 - pad)
y1, x1 = min(h - 1, y1 + pad), min(w - 1, x1 + pad)
crop = out[y0 : y1 + 1, x0 : x1 + 1]
Image.fromarray(crop, "RGBA").save(dst, optimize=True)
A = crop[..., 3] > 128
ty = int(np.argmax(A.any(1)))
tx = int(np.mean(np.where(A[ty])[0]))
rows = A.sum(1)
print(f"{dst}: size {crop.shape[1]}x{crop.shape[0]} top ({tx},{ty}) bg {bg.round(1)} maxrow {int(rows.max())}")
