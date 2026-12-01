# Generates app art from the licensed photos in assets/src_photos (see CREDITS.md) plus own drawn icons.
# Run from project root: python3 tools/gen_assets.py
from PIL import Image, ImageDraw
import math, os
O = 'assets/img'; P = 'assets/photos'
os.makedirs(O, exist_ok=True); os.makedirs(P, exist_ok=True)
# product id -> (source photo, centre x, centre y, crop height as fraction of the photo height). Crops are 4:5.
CROPS = {
  'sweat':   ('p00', .50, .50, 1.00), 'denim':  ('p13', .50, .17, .30), 'chino':  ('p13', .50, .80, .40),
  'leather': ('p18', .52, .43, .28),  'hood':   ('p05', .50, .50, 1.00), 'field':  ('p15', .56, .40, .32),
  'utility': ('p04', .52, .50, 1.00), 'slip':   ('p10', .45, .50, 1.00), 'jersey': ('p16', .46, .50, 1.00),
  'floral':  ('p09', .50, .58, .62),  'blush':  ('p02', .50, .50, 1.00), 'canvas': ('p20', .50, .72, .62),
  'court':   ('p14', .60, .58, .78), 'tote':   ('p19', .40, .45, 1.00), 'tank':   ('p01', .46, .50, 1.00),
}
def crop(src, cx, cy, hf, w=640):
    im = Image.open(f'assets/src_photos/{src}.jpg').convert('RGB'); W, H = im.size
    h = H * hf; cw = h * 0.8
    if cw > W: cw = W; h = cw / 0.8
    x0 = min(max(cx * W - cw / 2, 0), W - cw); y0 = min(max(cy * H - h / 2, 0), H - h)
    return im.crop((int(x0), int(y0), int(x0 + cw), int(y0 + h))).resize((w, int(w * 1.25)), Image.LANCZOS)
for k, (s, cx, cy, hf) in CROPS.items(): crop(s, cx, cy, hf).save(f'{P}/{k}.jpg', quality=80)
# onboarding hero (portrait, 2:3) from the street portrait
im = Image.open('assets/src_photos/p18.jpg').convert('RGB'); W, H = im.size
cw = int(W * .78); ch = int(cw * 1.5); x0 = int(W * .12); y0 = int(H * .20)
im.crop((x0, y0, x0 + cw, y0 + ch)).resize((720, 1080), Image.LANCZOS).save(f'{P}/hero.jpg', quality=80)
# icons, drawn at 8x and reduced
S = 8; N = 96
COL = {'k': (28, 12, 14), 'w': (255, 255, 255), 'r': (176, 18, 36), 'g': (116, 98, 100)}
def icon(name, fn):
    for ck, col in COL.items():
        im = Image.new('RGBA', (N*S, N*S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        fn(d, col + (255,), N*S); im.resize((N, N), Image.LANCZOS).save(f'{O}/i_{name}_{ck}.png')
def L(d, c, pts, w=6, s=8): d.line([(x*s, y*s) for x, y in pts], fill=c, width=w*s, joint='curve')
def circ(d, c, x, y, r, w=6, s=8): d.ellipse([(x-r)*s, (y-r)*s, (x+r)*s, (y+r)*s], outline=c, width=w*s)
def rr(d, c, x0, y0, x1, y1, r=8, w=6, s=8): d.rounded_rectangle([x0*s, y0*s, x1*s, y1*s], radius=r*s, outline=c, width=w*s)
def dot(d, c, x, y, r, s=8): d.ellipse([(x-r)*s, (y-r)*s, (x+r)*s, (y+r)*s], fill=c)
def heart(d, c, fill=False):
    pts = []
    for i in range(0, 361, 4):
        t = math.radians(i); x = 16 * math.sin(t) ** 3; y = 13 * math.cos(t) - 5 * math.cos(2*t) - 2 * math.cos(3*t) - math.cos(4*t)
        pts.append((48 + x * 2.3, 46 - y * 2.3))
    if fill: d.polygon([(x*8, y*8) for x, y in pts], fill=c)
    else: L(d, c, pts + pts[:2], 6)
icon('home', lambda d, c, n: (L(d, c, [(18, 46), (48, 20), (78, 46)]), L(d, c, [(26, 42), (26, 76), (70, 76), (70, 42)])))
icon('explore', lambda d, c, n: (rr(d, c, 16, 16, 44, 44, 6, 6), rr(d, c, 54, 16, 82, 44, 6, 6), rr(d, c, 16, 54, 44, 82, 6, 6), rr(d, c, 54, 54, 82, 82, 6, 6)))
icon('search', lambda d, c, n: (circ(d, c, 42, 42, 22), L(d, c, [(58, 58), (80, 80)], 7)))
icon('bag', lambda d, c, n: (rr(d, c, 20, 32, 76, 80, 8, 6), L(d, c, [(34, 40), (34, 24), (62, 24), (62, 40)], 6)))
icon('heart', lambda d, c, n: heart(d, c)); icon('heartf', lambda d, c, n: heart(d, c, True))
icon('user', lambda d, c, n: (circ(d, c, 48, 34, 15), L(d, c, [(18, 82), (22, 66), (48, 58), (74, 66), (78, 82)], 6)))
icon('back', lambda d, c, n: L(d, c, [(58, 18), (28, 48), (58, 78)], 7))
icon('chev', lambda d, c, n: L(d, c, [(34, 20), (64, 48), (34, 76)], 7))
icon('close', lambda d, c, n: (L(d, c, [(22, 22), (74, 74)], 7), L(d, c, [(74, 22), (22, 74)], 7)))
icon('plus', lambda d, c, n: (L(d, c, [(48, 20), (48, 76)], 7), L(d, c, [(20, 48), (76, 48)], 7)))
icon('minus', lambda d, c, n: L(d, c, [(20, 48), (76, 48)], 7))
icon('check', lambda d, c, n: L(d, c, [(20, 50), (40, 70), (76, 28)], 8))
icon('controls', lambda d, c, n: (L(d, c, [(16, 32), (80, 32)], 5), L(d, c, [(16, 64), (80, 64)], 5), circ(d, c, 34, 32, 8, 5), circ(d, c, 62, 64, 8, 5)))
icon('truck', lambda d, c, n: (rr(d, c, 12, 30, 62, 68, 6, 5), L(d, c, [(62, 40), (80, 40), (88, 52), (88, 68), (62, 68)], 5), circ(d, c, 30, 72, 7, 5), circ(d, c, 74, 72, 7, 5)))
icon('pin', lambda d, c, n: (circ(d, c, 48, 38, 20, 6), dot(d, c, 48, 38, 7), L(d, c, [(36, 54), (48, 84), (60, 54)], 6)))
icon('trash', lambda d, c, n: (L(d, c, [(22, 28), (74, 28)], 6), L(d, c, [(36, 28), (38, 16), (58, 16), (60, 28)], 5), L(d, c, [(30, 28), (34, 80), (62, 80), (66, 28)], 6)))
icon('out', lambda d, c, n: (L(d, c, [(40, 16), (16, 16), (16, 80), (40, 80)], 6), L(d, c, [(34, 48), (82, 48)], 6), L(d, c, [(68, 34), (82, 48), (68, 62)], 6)))
# launcher icon: deep red tile with a cream thread-loop mark (own drawing)
def launcher(sz):
    im = Image.new('RGBA', (sz*4, sz*4), (176, 18, 36, 255)); d = ImageDraw.Draw(im); u = sz*4/100
    for r, w in ((30, 7), (20, 7)): d.ellipse([(50-r)*u, (50-r)*u, (50+r)*u, (50+r)*u], outline=(255, 244, 226, 255), width=int(w*u))
    d.line([(50*u, 50*u), (82*u, 82*u)], fill=(255, 244, 226, 255), width=int(7*u))
    return im.resize((sz, sz), Image.LANCZOS)
for dpi, sz in (('mdpi', 48), ('hdpi', 72), ('xhdpi', 96), ('xxhdpi', 144), ('xxxhdpi', 192)):
    b = f'android/app/src/main/res/mipmap-{dpi}'; im = launcher(sz); im.save(f'{b}/ic_launcher.png')
    m = Image.new('L', (sz, sz), 0); ImageDraw.Draw(m).ellipse([0, 0, sz-1, sz-1], fill=255); r = im.copy(); r.putalpha(m); r.save(f'{b}/ic_launcher_round.png')
print('assets ok')
