"""Процедурные «шёлковые» фоны в средних тонах (без мрака и без слепящих светов).
python silk.py <out_dir>"""
import sys, os
import numpy as np
from PIL import Image, ImageFilter

W, H = 1300, 2300
out = sys.argv[1]
os.makedirs(out, exist_ok=True)

def noise(seed, cells, w=W, h=H):
    r = np.random.default_rng(seed).random((cells[1], cells[0])).astype(np.float32)
    im = Image.fromarray(r, mode="F").resize((w, h), Image.BICUBIC)
    return np.asarray(im, dtype=np.float32)

def fibers(seed, angle):
    """Тонкие нити ткани: шум, вытянутый вдоль направления складок."""
    D = int(np.hypot(W, H)) + 4
    r = np.random.default_rng(seed + 7).random((D // 2, 90)).astype(np.float32)
    im = Image.fromarray(r, mode="F").resize((D, D), Image.BICUBIC).rotate(-angle + 90, resample=Image.BICUBIC)
    a = np.asarray(im, dtype=np.float32)
    oy, ox = (D - H) // 2, (D - W) // 2
    a = a[oy:oy + H, ox:ox + W]
    return (a - a.mean()) / (a.std() + 1e-6)

def gmap(v, stops):
    v = np.clip(v, 0, 1)
    xs = [s[0] for s in stops]
    rgb = np.stack([np.interp(v, xs, [int(s[1][i * 2 + 1:i * 2 + 3], 16) for s in stops]) for i in range(3)], -1)
    return rgb

def silk(seed, angle, freq, stops, sheen, sheen_pos):
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    n1 = noise(seed, (5, 8)); n2 = noise(seed + 1, (9, 15)); n3 = noise(seed + 2, (3, 5))
    a = np.deg2rad(angle)
    u = x * np.cos(a) + y * np.sin(a)
    warp = 260 * (n1 - 0.5) + 90 * (n2 - 0.5)
    h = np.sin((u + warp) * freq) * 0.6 + np.sin((u * 0.55 + warp * 1.7) * freq * 0.8 + 1.3) * 0.4
    h = h * (0.55 + 0.45 * n3)
    gy, gx = np.gradient(h)
    L = np.array([-0.5, -0.7, 0.5]); L /= np.linalg.norm(L)
    nz = 1.0 / np.sqrt(1 + (gx * 40) ** 2 + (gy * 40) ** 2)
    shade = (-(gx * 40) * L[0] - (gy * 40) * L[1] + L[2]) * nz
    shade = (shade - shade.min()) / (shade.max() - shade.min())
    base = 0.22 + 0.5 * (1 - y / H) * 0.55 + 0.35 * shade + 0.006 * fibers(seed, angle)
    rgb = gmap(base, stops)
    # мягкий световой «пятачок»
    cx, cy, rr = sheen_pos
    d = np.sqrt(((x - cx * W) / (W * rr)) ** 2 + ((y - cy * H) / (H * rr * 0.75)) ** 2)
    g = np.exp(-d ** 2)[..., None]
    rgb = rgb * (1 - 0.55 * g) + np.array(sheen, np.float32) * 0.55 * g * (0.7 + 0.3 * shade[..., None])
    rgb = rgb + np.random.default_rng(seed + 9).normal(0, 1.2, rgb.shape)  # дизеринг против ступенек
    im = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8))
    return im

PLATES = {
    # основной: морская дымка
    "teal": dict(seed=3, angle=58, freq=0.011, stops=[(0, "#17303a"), (0.35, "#28505a"), (0.62, "#4a7b7f"), (0.85, "#7fa8a3"), (1, "#a9c6bd")], sheen=(236, 190, 160), sheen_pos=(0.72, 0.18, 0.55)),
    # рассвет: лаванда и абрикос
    "dawn": dict(seed=11, angle=122, freq=0.0095, stops=[(0, "#1f3040"), (0.35, "#3a4c62"), (0.62, "#6d7491"), (0.85, "#b39aa6"), (1, "#e2bfae")], sheen=(246, 196, 160), sheen_pos=(0.3, 0.2, 0.6)),
    # вечер: для слов Аллаха и «сегодня ночью» — спокойнее, без яркого света
    "dusk": dict(seed=21, angle=75, freq=0.010, stops=[(0, "#141f33"), (0.35, "#23344f"), (0.62, "#3e5472"), (0.85, "#6a7f9c"), (1, "#8fa2bb")], sheen=(150, 170, 200), sheen_pos=(0.5, 0.15, 0.6)),
}
for name, kw in PLATES.items():
    im = silk(**kw)
    im.save(os.path.join(out, f"silk_{name}.jpg"), quality=92)
    a = np.asarray(im, dtype=np.float32)
    lum = (0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]) / 255
    print(name, "mean lum", round(float(lum.mean()), 3), "p99", round(float(np.percentile(lum, 99)), 3))
