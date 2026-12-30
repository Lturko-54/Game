#!/usr/bin/env python3
"""Fabrique t_<matière>_h.webp (creux en noir, bosses en blanc) à partir du relief (_n) et de la photo (_d).
Le relief en profondeur des murs et des sols (canopee/niveau.js) lit ces images. Usage : outils/hauteurs.py [matières] (--relief refait aussi le _n des matières presque lisses : une seule fois, à partir des _n d'origine)"""
import sys, pathlib, numpy as np
from PIL import Image
MOD = pathlib.Path(__file__).resolve().parent.parent / 'canopee/mod'; T = 512
# matière : (part du relief, part de la photo, taille en pixels au-delà de laquelle la photo n'est que de la salissure, relief à refaire)
R = {'pierre': (-1, .7, 40, 0), 'brique': (1, .15, 14, 0), 'terre': (1, .3, 12, 0), 'beton': (.3, 1, 30, .6), 'betonsol': (.4, 1, 24, .16), 'murabime': (1, 0, 20, 0), 'mureco': (.5, .8, 30, .8), 'dalle': (1, .3, 20, 0),
     'carrelage': (1, .8, 10, .8), 'faience': (1, .5, 6, 0), 'dallefaux': (1, 0, 10, 0), 'plafond': (1, 0, 10, 0), 'papier': (1, 0, 10, 0), 'platre': (1, 0, 10, 0), 'peint': (1, 0, 10, 0), 'parquet': (1, .6, 6, 0), 'bois': (1, .5, 10, 0), 'moquette': (1, .2, 10, 0),
     'bassin': (1, .5, 8, 0), 'cantine': (1, .5, 8, 0), 'clinique': (1, .5, 8, 0), 'escal': (1, .2, 10, 0), 'bardage': (1, 0, 10, 0), 'tapisr': (1, 0, 10, 0), 'larmee': (1, 0, 20, 0),
     'ecorce': (1, .5, 24, 0), 'falaise': (1, .4, 40, 0), 'chaume': (1, .4, 10, 0), 'mousse': (1, .4, 12, 0), 'rouille': (1, .2, 14, 0), 'tole': (1, 0, 10, 0)}
fx, fy = np.meshgrid(np.fft.fftfreq(T), np.fft.fftfreq(T)); F2 = fx * fx + fy * fy
SORTIE = {}
passehaut = lambda a, r: np.fft.ifft2(np.fft.fft2(a) * (1 - np.exp(-F2 * r * r * 2))).real
norme = lambda a: (a - a.mean()) / (a.std() + 1e-9)
def relief(m, h, k):
    # ces photos n'avaient presque aucun relief : on le refait d'après les creux (vert vers le bas de l'image)
    f = np.asarray(Image.fromarray((h * 255).astype('u1')).resize((1024, 1024), Image.BICUBIC), 'f8') / 255; f = np.fft.ifft2(np.fft.fft2(f) * np.exp(-sum(q * q for q in np.meshgrid(np.fft.fftfreq(1024), np.fft.fftfreq(1024))) * 18)).real
    x = (np.roll(f, -1, 1) - np.roll(f, 1, 1)) * k * 4; y = (np.roll(f, -1, 0) - np.roll(f, 1, 0)) * k * 4; q = np.sqrt(x * x + y * y + 1); SORTIE[m] = Image.fromarray((np.stack([-x / q, -y / q, 1 / q], -1) * 127.5 + 127.5).round().astype('u1'))
def hauteur(m):
    kn, kd, r, refaire = R[m]; im = lambda s, mode: np.asarray(Image.open(MOD / f't_{m}_{s}.webp').convert(mode).resize((T, T), Image.LANCZOS), 'f8') / 255
    n = im('n', 'RGB') * 2 - 1; z = np.maximum(n[..., 2], .25); gx, gy = -n[..., 0] / z, -n[..., 1] / z; gx -= gx.mean(); gy -= gy.mean()
    # une vraie surface n'a pas de tourbillon : on en déduit si le vert de l'image pointe vers le haut ou vers le bas
    a, b = -1j * fy * np.fft.fft2(gx), 1j * fx * np.fft.fft2(gy); vert = (np.abs(a + b) ** 2).sum() / (np.abs(a - b) ** 2).sum(); envers = vert > 1; gy = -gy if envers else gy
    F2_ = F2.copy(); F2_[0, 0] = 1; h = np.fft.ifft2((-1j * fx * np.fft.fft2(gx) - 1j * fy * np.fft.fft2(gy)) / (2 * np.pi * F2_)).real; h = passehaut(h, 60)
    d = passehaut(im('d', 'L'), r); c = np.corrcoef(h.ravel(), d.ravel())[0, 1]
    h = kn * norme(h) + kd * norme(d); lo, hi = np.percentile(h, [2, 96]); h = np.clip((h - lo) / (hi - lo), 0, 1)
    if refaire: relief(m, h, refaire)
    return h, c, vert
if __name__ == '__main__':
    S = MOD
    choix = [a for a in sys.argv[1:] if a in R]
    for m in choix or R:
        h, c, vert = hauteur(m); Image.fromarray((h * 255).astype('u1')).save(S / f't_{m}_h.webp', quality=62, method=6)
        if m in SORTIE and '--relief' in sys.argv: SORTIE[m].save(S / f't_{m}_n.webp', quality=80, method=6)
        print(m, 'accord relief/photo %.2f' % c, 'vert à l\'envers' if vert > 1 else 'vert normal', '%.2f' % vert, (S / f't_{m}_h.webp').stat().st_size)
