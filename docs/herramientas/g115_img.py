"""g115 · caja del día (arte de GPT, fondo negro -> transparente por brillo) y fondo épico del ranking"""
import numpy as np, sys
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
# --- caja del día
im = Image.open(src + '/diaria_src.png').convert('RGB'); a = np.asarray(im).astype(np.float32); H, W = a.shape[:2]
lum = a.max(axis=2)
yy, xx = np.mgrid[0:H, 0:W]; r = np.hypot((xx - W * .5) / (W * .5), (yy - H * .52) / (H * .5))
ss = lambda e0, e1, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - e0) / (e1 - e0), 0, 1))
core = 1 - ss(.62, .86, r)                       # el cofre: opaco
la = np.clip((lum - 22) / 90, 0, 1) ** 1.1       # brillos y chispas quedan, el fondo oscuro se va
al = np.maximum(core * np.clip((lum - 8) / 35, 0, 1) ** .5, la * (1 - ss(.9, 1.0, r)))
rgb = np.clip(a / np.maximum(al[..., None], .8), 0, 255)
out = Image.fromarray(np.dstack([rgb, al * 255]).astype(np.uint8), 'RGBA')
bb = out.getbbox(); out = out.crop(bb)
out.thumbnail((520, 520), Image.LANCZOS); out.save(dst + '/img/cofres/diaria.webp', quality=86, method=6)
m = out.copy(); m.thumbnail((180, 180), Image.LANCZOS); m.save(dst + '/img/cofres/diaria_m.webp', quality=84, method=6)
# --- fondo del ranking
f = Image.open(src + '/fondo_src.png').convert('RGB')
g = f.copy(); g.thumbnail((1600, 1600), Image.LANCZOS); g.save(dst + '/img/ranking/fondo.webp', quality=78, method=6)
c = f.crop((int(f.size[0] * .2), 0, int(f.size[0] * .8), f.size[1])); c.thumbnail((760, 760), Image.LANCZOS); c.save(dst + '/img/ranking/fondo_cel.webp', quality=76, method=6)
print(out.size, g.size, c.size)
