"""Outils communs aux essais : un petit serveur web, des joueurs dans Chromium, des groupes, un faux casque."""
import http.server, pathlib, re, threading
from playwright.sync_api import sync_playwright

ICI = pathlib.Path(__file__).resolve().parent
RACINE = ICI.parent
OPTIONS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--use-fake-device-for-media-stream",
           "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"]


class Service(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=str(RACINE), **k)
    def log_message(s, *a): pass
    def end_headers(s): s.send_header('Cache-Control', 'no-store'); super().end_headers()


class Labo:
    """Un navigateur pour tous les essais ; adresse : le jeu servi d'ici, ou une adresse en ligne."""
    def __init__(s, adresse=None):
        if not adresse:
            srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Service); threading.Thread(target=srv.serve_forever, daemon=True).start()
            adresse = f'http://localhost:{srv.server_address[1]}/canopee/index.html'
        s.adresse, s.pw = adresse, sync_playwright().start(); s.nav = s.pw.chromium.launch(args=OPTIONS); s.joueurs = []

    def neuf(s):
        """un navigateur neuf : sans carte graphique, les textures des essais précédents restent en mémoire"""
        s.fermer_joueurs(); s.nav.close(); s.nav = s.pw.chromium.launch(args=OPTIONS)

    def joueur(s, l=500, h=320, avant=None):
        j = Joueur(s, l, h, avant); s.joueurs.append(j); return j

    def groupe(s, n):
        """n joueurs réunis dans la planque par le code à quatre lettres"""
        a = s.joueur(); a.page.click('#cr'); a.page.wait_for_function("/<b>[A-Z]{4}</.test(document.getElementById('et').innerHTML)", timeout=90000)
        code = re.search(r'<b>([A-Z]{4})<', a.page.inner_html('#et'))[1]; l = [a]
        for _ in range(n - 1):
            b = s.joueur(); b.page.fill('#code', code); b.page.click('#re'); b.page.wait_for_function("/Connecté/.test(document.getElementById('et').textContent)", timeout=90000); l.append(b)
        for j in l: j.page.click('#ec'); j.arreter()
        avancer(l, 25); return l

    def fermer_joueurs(s):
        for j in s.joueurs: j.fermer()
        s.joueurs = []

    def fermer(s): s.nav.close(); s.pw.stop()


class Joueur:
    """Une page du jeu. js(...) exécute du code dedans ; erreurs : tout ce qui a cassé."""
    def __init__(s, labo, l, h, avant):
        s.erreurs, s.ouvert = [], True; s.ctx = labo.nav.new_context(viewport={'width': l, 'height': h}); s.page = p = s.ctx.new_page()
        p.on('pageerror', lambda e: s.erreurs.append(str(e.stack or e)[:500])); p.on('console', lambda m: m.type == 'error' and 'Failed to load' not in m.text and s.erreurs.append(m.text[:500]))
        if avant: avant(p)
        p.goto(labo.adresse); p.wait_for_function("!document.getElementById('so').disabled", timeout=180000)

    def js(s, code, *a): return s.page.evaluate(code, *a)
    def arreter(s): s.js("() => { JEU.stop(); window.sim = (n, d = 1 / 30) => { for (let i = 0; i < n; i++) JEU.pas(d); }; }")
    def seul(s): s.page.click('#so'); s.page.click('#ec'); s.arreter(); return s

    def casque(s, piece=False):
        """entre avec le faux casque ; piece : en réalité mixte, dans la vraie pièce simulée"""
        s.page.click('#so'); s.page.wait_for_timeout(300); s.js((ICI / 'casque.js').read_text(encoding='utf8'))
        if piece: s.js("() => { JEU.G.va = 'maison'; }")
        mode = s.js("async () => { await M.entrerVR(); return X.mode; }"); s.page.wait_for_timeout(1100)
        if not piece: s.js("() => { JEU.OPT.dep = 'singe'; pasx(60); }"); s.js((ICI / 'gestes.js').read_text(encoding='utf8'))
        return mode

    def fermer(s):
        if s.ouvert: s.ouvert = False; s.ctx.close()


def avancer(joueurs, n, k=4, d=1 / 30, pause=14):
    """fait avancer toutes les pages ensemble, en laissant passer les messages"""
    for _ in range(n):
        for j in joueurs: j.js("([k, d]) => sim(k, d)", [k, d])
        joueurs[0].page.wait_for_timeout(pause)


def jusque(joueurs, condition, essais=80, quoi='condition'):
    """avance jusqu'à ce que la condition soit vraie chez tout le monde"""
    for _ in range(essais):
        if all(j.js(condition) for j in joueurs): return
        avancer(joueurs, 3); joueurs[0].page.wait_for_timeout(150)
    raise AssertionError('jamais atteint : ' + quoi)
