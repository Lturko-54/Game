"""Le jeu dans l'appareil (10.6) : le menu du casque met en pause, et les fichiers restent d'une fois sur l'autre."""
import http.server, threading
from commun import RACINE, avancer, jusque


def verifie(ok, texte):
    if not ok: raise AssertionError(texte)


IMAGES = "async n => { for (let i = 0; i < n; i++) { JEU.boucle(0, FRX); await new Promise(f => setTimeout(f, 12)); } }"


def veille(L):
    """le menu du casque s'ouvre : seul, tout s'arrête, mains et arme cachées, la gâchette ne tire pas ; au retour, tout reprend ; à deux, le jeu continue sans commande"""
    j = L.joueur(500, 320); j.casque(); j.attendre_sandbox()
    j.js("() => { JEU.teleporter(-43.2, 17.6, 0, 2.4); pasx(30); JEU.P.protege = 1e9; JEU.hote({ k: 'sbb', b: 'horde' }); pasx(300); const o = JEU.armes().find(o => o.a === 'pistolet'); JEU.enMain(JEU.H[1], o); X.g[1] = 1; pasx(20); window.AR = o; }")
    ETAT = "() => JSON.stringify([[...JEU.ZJ.values()].map(z => [z.x, z.z].map(v => +v.toFixed(3))), AR.char])"
    a = j.js(ETAT); j.js(IMAGES, 6); b = j.js(ETAT); verifie(a != b, 'rien ne bouge avant la pause : essai inutile')
    j.js("() => { X.voile('visible-blurred'); X.d[1] = 1; }"); j.js(IMAGES, 3); a = j.js(ETAT); j.js(IMAGES, 12); b = j.js(ETAT); verifie(a == b, 'le jeu continue derrière le menu du casque'); verifie(j.js("() => !AR.m.visible"), "l'arme reste affichée")
    j.js("() => { X.d[1] = 0; X.voile('visible'); }"); j.js(IMAGES, 14); c = j.js(ETAT); verifie(c != b, 'le jeu ne reprend pas'); verifie(j.js("() => AR.m.visible"), "l'arme ne revient pas"); verifie(j.js("() => JEU.H[1].objet === AR"), "l'arme est tombée pendant la pause")
    verifie(not j.erreurs, f'erreurs : {j.erreurs[:2]}'); j.fermer(); L.neuf()
    # à deux, le jeu ne peut pas s'arrêter pour les autres : seules les commandes sont coupées
    g = L.groupe(2); h, i = g; h.js((RACINE / 'tests' / 'casque.js').read_text(encoding='utf8')); h.js("async () => { await M.entrerVR(); }"); h.page.wait_for_timeout(1000); h.js("() => pasx(20)")
    t = h.js("() => { X.voile('visible-blurred'); X.d[1] = 1; const t = JEU.monde().temps.value; return t; }"); h.js(IMAGES, 14); r = h.js("() => [JEU.monde().temps.value, JEU.H[1].tir]"); verifie(r[0] > t, "à deux, le jeu s'est arrêté"); verifie(not r[1], 'la gâchette passe à travers le menu'); h.js("() => { X.d[1] = 0; X.voile('visible'); }"); h.js(IMAGES, 4)
    for q in g: verifie(not q.erreurs, f'erreurs : {q.erreurs[:2]}')
    return 'seul : tout est figé puis repart ; à deux : le jeu continue, sans commande'


def gardien(L):
    """les fichiers restent dans l'appareil : deuxième lancement presque sans téléchargement, troisième sans réseau, et une nouvelle version remplace bien l'ancienne"""
    E = {'coupe': 0, 'neuf': 0, 'vus': []}; B = __import__('json').loads((RACINE / 'canopee' / 'version.json').read_text())['b']

    class Service(http.server.SimpleHTTPRequestHandler):
        def __init__(s, *a, **k): super().__init__(*a, directory=str(RACINE), **k)
        def log_message(s, *a): pass
        def end_headers(s): s.send_header('Cache-Control', 'no-store'); super().end_headers()
        def do_GET(s):
            if E['coupe']: s.connection.close(); return
            p = s.path.split('?')[0]; E['vus'].append(p)
            if E['neuf'] and p.rsplit('/', 1)[-1] in ('index.html', 'version.js', 'version.json', ''):
                f = RACINE / p.strip('/') if not p.endswith('/') else RACINE / p.strip('/') / 'index.html'; t = f.read_text(encoding='utf8').replace(f"'{B}'", f"'{B}z'").replace(f'"{B}"', f'"{B}z"').replace(f'?b={B}"', f'?b={B}z"').encode()
                s.send_response(200); s.send_header('Content-Type', {'js': 'text/javascript', 'json': 'application/json'}.get(p.rsplit('.', 1)[-1], 'text/html; charset=utf-8')); s.send_header('Content-Length', str(len(t))); s.end_headers(); s.wfile.write(t); return
            super().do_GET()

    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Service); threading.Thread(target=srv.serve_forever, daemon=True).start(); U = f'http://localhost:{srv.server_address[1]}/canopee/index.html?sw=1'
    x = L.nav.new_context(viewport={'width': 500, 'height': 320}); err = []
    def ouvrir():
        E['vus'].clear(); p = x.new_page(); p.on('pageerror', lambda e: err.append(str(e)[:300])); p.goto(U, wait_until='commit'); p.wait_for_function("!document.getElementById('so').disabled", timeout=180000); return p
    p = ouvrir(); n1 = len(set(E['vus'])); p.evaluate("async () => { const r = await navigator.serviceWorker.ready; r.active.postMessage({ b: '%s', l: performance.getEntriesByType('resource').map(e => e.name).filter(n => n.startsWith(location.origin)) }); }" % B)
    N = "async () => { const c = await caches.open('hm1'); return (await c.keys()).length; }"; av = -1
    for _ in range(80):
        p.wait_for_timeout(1000); k = p.evaluate(N)
        if k == av and k > n1 * .8: break
        av = k
    verifie(k > n1 * .8, f'{k} fichiers gardés sur {n1}, il manque par exemple ' + str(p.evaluate("async l => { const c = await caches.open('hm1'), k = new Set((await c.keys()).map(r => new URL(r.url).pathname)); return l.filter(x => !k.has(x)).slice(0, 12); }", sorted(set(E['vus']))))); p.close(); p = ouvrir(); n2 = len(E['vus']); verifie(n2 < 25, f'deuxième lancement : {n2} fichiers redemandés, par exemple {E["vus"][:6]}'); p.close()
    E['coupe'] = 1; p = ouvrir(); p.click('#so'); p.evaluate("() => document.getElementById('ec').click()"); p.wait_for_function("() => window.JEU?.G.ph === 'planque'", timeout=60000); p.close()
    E['coupe'] = 0; E['neuf'] = 1; p = ouvrir(); b = p.evaluate("async () => (await import('./version.js')).BUILD"); verifie(b == B + 'z', f'la nouvelle version ne passe pas : {b}')
    p.evaluate("async () => { const r = await navigator.serviceWorker.ready; r.active.postMessage({ b: '%sz', l: performance.getEntriesByType('resource').map(e => e.name).filter(n => n.startsWith(location.origin)) }); }" % B); V = "async b => (await (await caches.open('hm1')).keys()).filter(r => new URL(r.url).searchParams.get('b') === b).length"
    for _ in range(60):
        p.wait_for_timeout(1000)
        if p.evaluate(V, B) == 0: break
    verifie(p.evaluate(V, B) == 0 and p.evaluate(V, B + 'z') > 40, f"anciens modules encore là : {p.evaluate(V, B)}, nouveaux : {p.evaluate(V, B + 'z')}"); x.close(); srv.shutdown(); verifie(not err, f'erreurs : {err[:2]}')
    return f'{n1} fichiers la première fois, {n2} la deuxième, 0 sans réseau ; la version suivante remplace tout'
