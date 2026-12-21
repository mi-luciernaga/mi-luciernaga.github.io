"""Empaqueta los cuadros de un personaje 3D en una lámina webp + el JSON de cuadros para campeones.js.
Cada cuadro: [x, y, ancho, alto, anclaX, anclaY] (ancla = pies, como las láminas pintadas). La escala
se fija para que la pose quieta mida 340 px de alto (REF de campeones.js), igual que el arte pintado."""
import json, sys
from PIL import Image, ImageEnhance
src, out_img, out_json = sys.argv[1], sys.argv[2], sys.argv[3]
J = json.load(open(src + '/meta.json'))
fr = []
for it in J:
    im = Image.open(f"{src}/{it['n']}.png").convert('RGBA'); b = im.getbbox()
    fr.append((it['n'].rsplit('_', 1)[0], im, b, it['ox'], it['oy']))
q0 = [f for f in fr if f[0] == 'quieta'][0]
k = 340 / (q0[4] - q0[2][1])     # alto de la quieta (desde la cabeza hasta los pies)
cells = []
for a, im, b, ox, oy in fr:
    b = (max(0, b[0] - 4), max(0, b[1] - 4), min(im.width, b[2] + 4), min(im.height, b[3] + 4))
    c = im.crop(b); w, h = max(1, round(c.width * k)), max(1, round(c.height * k))
    c = c.resize((w, h), Image.LANCZOS)
    # un poco más de color y contraste para que combine con los escenarios pintados
    rgb = c.convert('RGB'); rgb = ImageEnhance.Color(rgb).enhance(1.18); rgb = ImageEnhance.Contrast(rgb).enhance(1.06)
    c = Image.merge('RGBA', (*rgb.split(), c.split()[3]))
    cells.append((a, c, (ox - b[0]) * k, (oy - b[1]) * k))
W = 4096; x = y = rowh = 0; pos = []
for a, c, ax, ay in cells:
    if x + c.width > W: x = 0; y += rowh + 2; rowh = 0
    pos.append((x, y)); x += c.width + 2; rowh = max(rowh, c.height)
H = y + rowh
S = Image.new('RGBA', (W, H), (0, 0, 0, 0))
A = {}
for (a, c, ax, ay), (px, py) in zip(cells, pos):
    S.alpha_composite(c, (px, py)); A.setdefault(a, []).append([px, py, c.width, c.height, round(ax), round(ay)])
S.save(out_img, 'WEBP', quality=82, method=6)
json.dump(A, open(out_json, 'w'), separators=(',', ':'))
print(W, H, {a: len(v) for a, v in A.items()})
