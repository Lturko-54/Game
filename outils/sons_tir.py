"""Fabrique les sons de tir (pistolet, fusil à pompe, carabine) dans canopee/son : python3 outils/sons_tir.py (numpy et ffmpeg)."""
import pathlib, subprocess, numpy as np
R = 44100; D = pathlib.Path(__file__).resolve().parent.parent / 'canopee' / 'son'
def bande(x, bas, haut):
    f = np.fft.rfftfreq(len(x), 1 / R); g = 1 / (1 + (bas / np.maximum(f, 1)) ** 4) / (1 + (f / haut) ** 4)
    return np.fft.irfft(np.fft.rfft(x) * g, len(x))
def norme(x): return x / np.abs(x).max()
def tir(g, dur, craque, corps, tc, f0, f1, tg, grave, queue, tq):
    n = int(R * dur); t = np.arange(n) / R; bruit = lambda: g.standard_normal(n); v = lambda: 1 + g.uniform(-.08, .08)
    x = craque * norme(bande(bruit(), 1800, 11000) * np.exp(-t / .0035))
    x += corps * norme(bande(bruit(), 180, 3200 * v()) * np.exp(-t / (tc * v())))
    f = f1 + (f0 - f1) * np.exp(-t / .025); x += grave * np.sin(2 * np.pi * np.cumsum(f) / R) * np.exp(-t / (tg * v()))
    q = norme(bande(bruit(), 90, 1400) * np.exp(-t / tq) * (1 - np.exp(-t / .02))); x += queue * q
    echo = bande(x, 150, 2500)
    for d, a in ((.041, .22), (.083, .14), (.137, .09)):
        k = int(R * d * v()); x[k:] += a * echo[:n - k]
    return np.tanh(2.2 * norme(x))
def clac(g, x, quand, force, haut=6500):
    k = int(R * quand); n = int(R * .09); t = np.arange(n) / R
    c = norme(bande(g.standard_normal(n), 700, haut) * np.exp(-t / .012) + .5 * np.sin(2 * np.pi * 1900 * t) * np.exp(-t / .008))
    x[k:k + n] += force * c[:len(x) - k]
def ecrire(nom, x):
    x = .89 * norme(x); m = int(R * .03); x[-m:] *= np.linspace(1, 0, m)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-b:a', '128k', str(D / f'{nom}.mp3')], input=x.astype('<f4').tobytes(), check=True)
for i in range(3):
    g = np.random.default_rng(10 + i); x = tir(g, .6, .9, 1, .032, 190, 62, .045, .8, .22, .13); clac(g, x, .075, .10); ecrire(f'pistolet{i}', x)
    g = np.random.default_rng(20 + i); x = tir(g, 1.05, .6, 1, .075, 120, 38, .11, 1.25, .45, .25); clac(g, x, .46, .34, 4200); clac(g, x, .60, .42, 5500); ecrire(f'pompe{i}', x)
    g = np.random.default_rng(30 + i); x = tir(g, 1.2, 1.1, 1, .048, 170, 46, .065, 1, .42, .30); ecrire(f'carabine{i}', x)
