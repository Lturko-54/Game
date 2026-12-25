"""Les chapitres de l'acte 2, joués au clavier par des joueurs simulés, seuls ou à deux."""
import json
from commun import avancer, jusque

OUTILS = """async () => {
  window.J_ = await import('./jeu.js'); window.CB = await import('./chabot.js'); window.HI = await import('./histoire.js'); window.VOI = await import('./chasse.js'); J_.OPT.ouie = false;
  window.va = (x, z, y = 1.2) => { JEU.teleporter(x, z, undefined, y); JEU.P.vel.set(0, 0, 0); sim(1); };
  window.vers = (x, y, z) => { const t = JEU.P.tete.p; JEU.vue(Math.atan2(-(x - t.x), -(z - t.z)), Math.atan2(y - t.y, Math.hypot(x - t.x, z - t.z))); };
  window.bas = (c, k) => dispatchEvent(new KeyboardEvent('keydown', { code: c, key: k, bubbles: true, cancelable: true })); window.haut = (c, k) => dispatchEvent(new KeyboardEvent('keyup', { code: c, key: k, bubbles: true }));
  window.E_ = (x, y, z) => { vers(x, y, z); sim(1); vers(x, y, z); bas('KeyE', 'e'); haut('KeyE', 'e'); sim(3); };
  window.rc = () => JEU.G.ch?.rc; window.dit = () => document.getElementById('msg').textContent;
}"""


def verifie(ok, texte):
    if not ok: raise AssertionError(texte)


def lancer(g, chap, carte, cp=0, diff=0, essais=140):
    """l'hôte lance un chapitre, tout le monde y arrive"""
    for j in g: j.js(OUTILS)
    g[0].js("([c, m, cp, d]) => { JEU.G.diff = d; J_.phase('chasse', { jeu: 'recit', niveau: m, chap: c, cp }); }", [chap, carte, cp, diff])
    jusque(g, "() => JEU.G.ph === 'chasse' && JEU.G.ch?.e === 'jeu' && !!JEU.G.ch.rc", essais, f'le chapitre {chap} commence chez tous')


def rc(j): return json.loads(j.js("() => JSON.stringify(rc() || {})"))


def chap8(L):
    """chapitre 8 à deux : la clé, les Figés, les chiffres, la sonnerie, le coffre, la course ; c'est l'invité qui fait presque tout"""
    a, b = g = L.groupe(2); lancer(g, 8, 'ecole')
    for j in g: j.js("async () => { window.C8 = (await import('./chap8.js')).essai(); }")
    jusque(g, "() => rc().et >= 1", 120, 'Léa a fini de parler'); a.js("() => { rc().s = 900; }")
    # la clé, en haut d'une corde du gymnase
    a.js("() => va(-22.5, 6.5)"); b.js("() => { va(-32.6, -2.2); vers(-32.6, 1.6, -2.93); sim(20); JEU.K.Space = 1; JEU.K.KeyW = 1; }")
    for _ in range(40):
        avancer(g, 1, 1)
        if b.js("() => { vers(-32.6, 3.42, -2.93); return JEU.P.tete.p.y > 2.9; }"): break
    b.js("() => { E_(-32.6, 3.42, -2.93); JEU.K.Space = 0; JEU.K.KeyW = 0; }"); avancer(g, 6); verifie(rc(a)['cl'] == 1 and rc(b)['cl'] == 1, f"la clé n'est pas prise : {rc(a)}")
    # les Figés avancent quand personne ne regarde, et s'arrêtent sous un regard
    pos = "() => C8.figs.l.filter(f => f.i < 5).map(f => [f.et, f.p.x, f.p.z])"; a.page.wait_for_timeout(2800); p0 = a.js(pos); a.js("() => vers(-15, 1.2, 6.5)"); b.js("() => { va(-34, 8); vers(-40, 1.2, 14); }"); avancer(g, 9); p1 = a.js(pos)
    n = sum(abs(u[1] - v[1]) + abs(u[2] - v[2]) > .4 for u, v in zip(p0, p1)); verifie(n >= 3, f'les Figés ne bougent pas quand personne ne regarde : {n} sur 5'); q = b.js(pos); verifie(all(abs(u[1] - v[1]) + abs(u[2] - v[2]) < .9 for u, v in zip(p1, q)), f"l'invité voit les Figés ailleurs : {p1} {q}")
    r = a.js("""() => { const t = JEU.P.tete.p, f = C8.figs.l.filter(f => f.i < 5 && f.et === 'm').sort((a, b) => Math.hypot(a.p.x - t.x, a.p.z - t.z) - Math.hypot(b.p.x - t.x, b.p.z - t.z))[0]; if (!f) return null; vers(f.p.x, 1.3, f.p.z); return f.i; }"""); a.js("() => sim(6)")
    if r is not None: avancer(g, 3); u = a.js("i => C8.figs.l[i].p.toArray()", r); avancer(g, 5); v = a.js("i => C8.figs.l[i].p.toArray()", r); verifie(abs(u[0] - v[0]) + abs(u[2] - v[2]) < .12, f'un Figé avance sous le regard : {u} {v}')
    a.js("() => va(-18.4, 6.4)"); b.js("() => va(-17.4, -6.4)"); jusque(g, "() => rc().et === 2 && rc().cp === 1", 60, 'sortis du gymnase, premier point de reprise')
    # le bureau et les quatre chiffres
    b.js("() => va(16.05, 6.7)"); avancer(g, 4); b.js("() => E_(16.05, 1.0, 8.0)"); avancer(g, 6); verifie(rc(a)['op'] == 1, 'le bureau ne s\'ouvre pas avec la clé')
    b.js("() => { va(-17.4, -12.6, 1.5); vers(-19.8, 1.52, -13.02); sim(24); }"); avancer(g, 5); verifie(rc(a)['vu'] & 1, 'premier chiffre pas vu')
    b.js("() => { va(-1.5, -12.5, 1.4); vers(-.21, 1.5, -12.5); sim(24); }"); avancer(g, 4); verifie(not rc(a)['vu'] & 2, 'le deuxième chiffre se lit sous le gribouillage')
    for y in range(10): b.js("y => { for (let k = 0; k <= 24; k++) { vers(-.21, 1.95 - y * .09, -12.5 + (k / 24 - .5) * 2.9); JEU.H[1].tir = 1; sim(1); } JEU.H[1].tir = 0; }", y); avancer(g, 1)
    jusque(g, "() => rc().ef === 1", 20, 'le tableau est effacé chez les deux'); b.js("() => { va(-3.2, -12.4, 1.4); vers(-.21, 1.52, -12.5); sim(24); }"); avancer(g, 4); verifie(rc(a)['vu'] & 2, 'deuxième chiffre pas vu')
    b.js("() => va(2.5, -9.4, 1.3)"); avancer(g, 4); b.js("() => E_(2.52, 1.12, -8.22)"); avancer(g, 12); b.js("() => { va(3, -12.4, 1.4); vers(.21, 1.5, -12.6); sim(30); }"); avancer(g, 5); verifie(rc(a)['vu'] & 4 and rc(a)['lu'] == 0, 'troisième chiffre pas vu dans le noir')
    b.js("() => { va(15, -12.15); vers(15, 3.92, -13.24); sim(24); }"); avancer(g, 6); verifie(rc(a)['vu'] == 15 and rc(a)['et'] == 3 and rc(a)['cp'] == 2, f"les quatre chiffres : {rc(a)}")
    # la sonnerie : chacun dans son casier, elle passe, elle ne trouve personne
    a.js("() => va(-9, 6.4)"); b.js("() => va(10.2, 6.4)"); a.js("() => { rc().s = .5; }"); avancer(g, 8); verifie(rc(b)['so'] == 1, 'la sonnerie ne sonne pas'); a.js("() => E_(-8.4, 1.15, 5.5)"); b.js("() => E_(10.8, 1.15, 5.5)"); avancer(g, 6)
    verifie(sorted(rc(b)['ca'].values()) == [4, 6] and all(j.js("() => !!JEU.P.cache") for j in g), f"chacun n'est pas caché : {rc(b)['ca']}"); jusque(g, "() => rc().so === 2", 140, 'la récréation commence'); d = 99
    for _ in range(170):
        avancer(g, 1, 6); d = min(d, a.js("() => CB.B.et === 'absent' ? 99 : Math.min(JEU.P.tete.p.distanceTo(CB.B.p), ...[...JEU.autres.values()].map(q => q.tete.p.distanceTo(CB.B.p)))"))
        if rc(a)['so'] == 0: break
    verifie(rc(a)['so'] == 0 and rc(a)['vus'] == 0 and len(rc(a)['ca']) == 2, f"la récréation finit mal : {rc(a)}"); verifie(d < 9, f'elle ne passe pas devant les cachettes : {d:.1f} m')
    for j in g: j.js("() => { bas('KeyE', 'e'); haut('KeyE', 'e'); sim(4); }")
    avancer(g, 6); verifie(not rc(a)['ca'] and not b.js("() => !!JEU.P.cache || !!JEU.P.fixe"), 'on ne sort pas du casier')
    # le coffre : le code, la poignée, la pierre
    a.js("() => { rc().s = 900; va(17.6, 12.5); }"); b.js("() => va(18.35, 10.5)"); avancer(g, 4)
    for i, c in enumerate(rc(a)['code']):
        for _ in range(c): b.js("i => { const m = C8.CC.mol[i].getWorldPosition(JEU.V()); E_(m.x, m.y, m.z); sim(3); }", i); avancer(g, 1)
    avancer(g, 4); verifie(rc(a)['mo'] == rc(a)['code'], f"les molettes : {rc(a)['mo']} au lieu de {rc(a)['code']}"); b.js("() => { const m = C8.CC.volant.getWorldPosition(JEU.V()); vers(m.x, m.y, m.z); sim(1); vers(m.x, m.y, m.z); bas('KeyE', 'e'); }")
    for _ in range(60):
        avancer(g, 1)
        if rc(a)['cf'] >= 1: break
    b.js("() => haut('KeyE', 'e')"); verifie(rc(a)['cf'] >= 1, f"le coffre ne s'ouvre pas : {rc(a)['cf']}"); avancer(g, 10); b.js("() => { const m = C8.CC.pierre.getWorldPosition(JEU.V()); E_(m.x, m.y, m.z); }"); avancer(g, 6); verifie(rc(a)['et'] == 4 and rc(a)['by'] == b.js("() => JEU.N.moi"), f"la pierre n'est pas prise : {rc(a)}")
    # la course : l'invité porte la pierre jusqu'à la grille
    t0 = b.js("() => J_.temps"); a.js("() => va(8, 6.5)")
    for x, z in ((16.05, 9.4), (16.05, 6.6), (0, 6.5), (-10, 6.5), (-18.4, 6.5), (-18.5, 0), (-18.5, -6.3), (-10, -6.5), (0, -6.5), (10, -6.5), (19.6, -6.5)):
        for _ in range(70):
            if b.js("([x, z]) => { const t = JEU.P.tete.p; if (Math.hypot(x - t.x, z - t.z) < 1 || rc()?.et !== 4) { JEU.K.KeyW = JEU.K.ShiftLeft = 0; return 1; } vers(x, 1.2, z); JEU.K.KeyW = 1; JEU.K.ShiftLeft = 1; return 0; }", [x, z]): break
            avancer(g, 1, 3, pause=6)
    jusque(g, "() => rc()?.et === 5 || JEU.G.ph === 'planque'", 10, 'la grille est passée'); t = b.js("() => J_.temps") - t0
    jusque(g, "() => JEU.G.ph === 'planque'", 90, 'retour à la planque'); avancer(g, 30); moi = b.js("() => JEU.N.moi"); verifie(all(j.js("() => !!HI.infos(8)") for j in g), 'le chapitre 8 n\'est pas gardé chez les deux')
    verifie(not any(j.js("() => VOI.estNoir()") for j in g), "l'écran reste noir à la planque"); return f'clé, {n} Figés sur 5 en marche, 4 chiffres, ronde à {d:.1f} m, coffre, course {t:.0f} s, porteur : joueur {moi + 1}'


def casque8(L):
    """chapitre 8 au casque simulé : la clé sur la corde, l'éponge ou la main nue, les molettes, la poignée, le casier, le mannequin qui serre"""
    j = L.joueur(); j.casque(); j.js(OUTILS); j.js("async () => { window.C8 = (await import('./chap8.js')).essai(); window.sim = n => pasx(Math.round(n * 2.4)); }")
    j.js("() => { JEU.G.diff = 0; J_.phase('chasse', { jeu: 'recit', niveau: 'ecole', chap: 8, cp: 0 }); }")
    for _ in range(160):
        j.js("() => pasx(4)"); j.page.wait_for_timeout(250)
        if j.js("() => JEU.G.ch?.e === 'jeu' && !!rc()"): break
    else: raise AssertionError('le chapitre ne commence pas au casque')
    j.js("""() => { rc().et = 1; rc().s = 900; pasx(20); window.pose8 = (x, z, a, y) => { X.yaw = 0; X.t = [0, 1.25, 0]; JEU.teleporter(x, z, a, y); JEU.P.vel.set(0, 0, 0); X.g = [0, 0]; X.d = [0, 0]; X.m = [[-.25, 1.0, -.3], [.25, 1.0, -.3]]; pasx(3); };
      window.serre8 = (h, p, n = 6) => { for (let i = 0; i < 6; i++) { mainA(h, p); pasx(1); } X.g[h] = 1; for (let i = 0; i < n; i++) { mainA(h, p); pasx(1); } }; window.lache8 = h => { X.g[h] = 0; pasx(3); }; }""")
    # la clé : on grimpe à la corde main après main, puis on la décroche
    r = j.js("""() => { pose8(-32.6, -2.55, 0, 1); pasx(20); const V = JEU.V; let h = 0, n = 0; for (; n < 16 && JEU.P.tete.p.y < 2.9; n++) { const c = V(-32.6, JEU.P.tete.p.y + .42, -2.93); for (let i = 0; i < 10; i++) { mainA(h, c); pasx(1); } X.g[h] = 1; pasx(2); X.g[1 - h] = 0; pasx(1); for (let i = 0; i < 46; i++) { X.m[h][1] -= .016; pasx(1); } h = 1 - h; }
      const y = JEU.P.tete.p.y, k = V(-32.6, 3.42, -2.93); h = JEU.H[0].prise ? 1 : 0; for (let i = 0; i < 8; i++) { mainA(h, k); pasx(1); } X.g[h] = 1; for (let i = 0; i < 5; i++) { mainA(h, k); pasx(1); } X.g = [0, 0]; pasx(3); return [n, rc().cl, +y.toFixed(2)]; }"""); verifie(r[1] == 1, f'la clé ne se prend pas au casque : {r}')
    # un mannequin l'attrape : on secoue les bras
    j.page.wait_for_timeout(2700); j.js("() => { pose8(-27, 3, -1.57, 1.2); }"); pris = 0
    for _ in range(90):
        if j.js("() => { pasx(12); return !!JEU.P.fige; }"): pris = 1; break
    verifie(pris, "aucun mannequin n'attrape un joueur immobile"); q = j.js("() => { const p = JEU.P.tete.p.clone(); let n = 0; for (; n < 500 && JEU.P.fige; n++) { X.m[0][1] = 1 + .22 * Math.sin(n * .5); X.m[1][1] = 1 - .22 * Math.sin(n * .5); pasx(1); } return [n / 72, JEU.P.tete.p.distanceTo(p), !!JEU.P.fixe]; }"); verifie(1 < q[0] < 5 and not q[2], f'se libérer prend {q[0]:.1f} s')
    # effacer le tableau à main nue
    j.js("() => { pose8(-18.4, 6.4, 0, 1.2); pasx(200); }"); verifie(j.js("() => rc().et") == 2, 'sorti du gymnase : la partie ne passe pas à la suite')
    e = j.js("""() => { pose8(-.95, -12.5, -Math.PI / 2, 1.35); let n = 0; const T_ = JEU.V(-.24, 1.55, -12.5); for (let y = 1.98; y > 1.1 && !rc().ef; y -= .085) for (let k = 0; k <= 26; k++) { const z = -12.5 + (k / 26 - .5) * 2.9 * (Math.round((1.98 - y) / .085) % 2 ? -1 : 1); if (k % 26 === 0) { JEU.teleporter(-.95, z, -Math.PI / 2, 1.35); JEU.P.vel.set(0, 0, 0); } if (Math.abs(JEU.P.tete.p.z - z) > .5) { JEU.teleporter(-.95, z, -Math.PI / 2, 1.35); JEU.P.vel.set(0, 0, 0); } mainA(1, T_.set(-.24, y, z)); pasx(1); mainA(1, T_); pasx(1); n++; } pasx(20); return [rc().ef, n]; }"""); verifie(e[0] == 1, f'on ne peut pas effacer à la main : {e}')
    # le casier : la main dessus, on entre ; on serre, on sort
    j.js("() => { pose8(-8.4, 6.25, 0, 1.2); serre8(1, JEU.V(-8.4, 1.15, 5.5), 6); lache8(1); pasx(20); }"); k = j.js("() => [!!JEU.P.cache, JEU.P.tete.p.toArray().map(v => +v.toFixed(2))]"); verifie(k[0], f"on n'entre pas dans le casier : {k}")
    b = j.js("() => { const p = JEU.P.tete.p.clone(); X.t = [.7, 1.25, -.6]; pasx(30); const d = JEU.P.tete.p.distanceTo(p); X.t = [0, 1.25, 0]; pasx(10); return +d.toFixed(2); }"); verifie(b < .3, f'la tête traverse le casier : {b} m'); j.js("() => { X.g[1] = 1; pasx(4); X.g[1] = 0; pasx(6); }")
    if j.js("() => !!JEU.P.cache"): j.js("() => { const p = JEU.P.tete.p.clone().add(JEU.V(0, 0, -.35).applyQuaternion(JEU.P.tete.q)); serre8(1, p, 6); lache8(1); pasx(10); }")
    verifie(not j.js("() => !!JEU.P.cache"), 'on ne sort pas du casier au casque')
    # le coffre : molettes, poignée, pierre
    j.js("() => { rc().op = 1; rc().et = 3; rc().cp = 2; rc().vu = 15; rc().code = [2, 0, 3, 1]; pose8(18.75, 10.5, -Math.PI / 2, 1.2); }")
    for i, c in enumerate((2, 0, 3, 1)):
        for _ in range(c): j.js("i => { const m = C8.CC.mol[i].getWorldPosition(JEU.V()).add(JEU.V(-.09, 0, 0)); serre8(1, m, 4); lache8(1); pasx(9); }", i)
    verifie(j.js("() => rc().mo.join()") == '2,0,3,1', f"les molettes au casque : {j.js('() => rc().mo.join()')}")
    c = j.js("() => { const v = C8.CC.volant.getWorldPosition(JEU.V()), a = JEU.V(); let n = 0; const m = () => a.set(v.x - .10, v.y + .10 * Math.sin(n * .09), v.z + .10 * Math.cos(n * .09)); for (let i = 0; i < 6; i++) { mainA(1, m()); pasx(1); } X.g[1] = 1; for (; n < 700 && rc().cf < 1; n++) { mainA(1, m()); pasx(1); } X.g[1] = 0; pasx(80); return [rc().cf, n / 72]; }"); verifie(c[0] >= 1, f"la poignée ne tourne pas au casque : {c}")
    j.js("() => { const p = C8.CC.pierre.getWorldPosition(JEU.V()); serre8(1, p, 6); }"); verifie(j.js("() => rc().et") == 4, 'la pierre ne se prend pas au casque')
    verifie(not j.erreurs, f'erreurs : {j.erreurs[:2]}'); return f'corde montée en {r[0]} tractions, libéré du mannequin en {q[0]:.1f} s, tableau effacé, casier (tête bloquée à {b} m), coffre en {c[1]:.1f} s'


ROUTE9 = """async () => { window.C9 = (await import('./chap9.js')).essai();
  window.face9 = i => { const q = C9.CC.tel[i]; va(q.p.x + q.n.x * .95, q.p.z + q.n.z * .95, 1.2); }; window.prend9 = i => { const q = C9.CC.tel[i]; E_(q.p.x, q.p.y, q.p.z); };
  window.mur9 = (i, d = .72) => { const f = C9.murs.l[i]; va(f.p.x + f.n.x * d, f.p.z + f.n.z * d, 1.2); vers(f.p.x, 1.2, f.p.z); }; }"""


def courir(g, j, route, stop, pas=70):
    """j court au clavier de point en point"""
    for x, z in route:
        for _ in range(pas):
            if j.js("([x, z, s]) => { const t = JEU.P.tete.p; if (Math.hypot(x - t.x, z - t.z) < .9 || eval(s)) { JEU.K.KeyW = JEU.K.ShiftLeft = 0; return 1; } vers(x, 1.2, z); JEU.K.KeyW = 1; JEU.K.ShiftLeft = 1; return 0; }", [x, z, stop]): break
            avancer(g, 1, 3, pause=6)


def chap9(L):
    """chapitre 9 à deux : deux appels à la fois, les bras dans les murs, la pizza, la pierre de Thomas, la fuite"""
    a, b = g = L.groupe(2); lancer(g, 9, 'couloirs')
    for j in g: j.js(ROUTE9)
    jusque(g, "() => rc().et === 1 && '0' in rc().tel", 200, 'le premier téléphone sonne'); fermes = a.js("() => rc().mur"); ba, bb = a.js("() => JEU.N.moi"), b.js("() => JEU.N.moi")
    # le premier : l'invité décroche
    a.js("() => va(-2, 21.2)"); b.js("() => face9(0)"); avancer(g, 5); b.js("() => prend9(0)"); avancer(g, 6); verifie(rc(a)['app'].get('0', {}).get('a') == bb and rc(b)['app'].get('0', {}).get('a') == bb, f"l'invité ne décroche pas : {rc(a)}")
    jusque(g, "() => rc().pris === 1", 90, 'le premier appel est fini'); a.js("() => C9.X().absent()"); jusque(g, "() => '1' in rc().tel && '2' in rc().tel", 90, 'deux téléphones sonnent en même temps'); verifie(rc(b)['mur'] != fermes, "les murs n'ont pas bougé")
    # deux appels à la fois
    a.js("() => face9(1)"); b.js("() => face9(2)"); avancer(g, 5); a.js("() => prend9(1)"); b.js("() => prend9(2)"); avancer(g, 6); q = rc(b)['app']; verifie({k: v['a'] for k, v in q.items()} == {'1': ba, '2': bb}, f'pas deux appels à la fois : {q}'); jusque(g, "() => rc().pris === 7 && rc().cp === 1", 90, 'les deux appels sont finis')
    # un mur l'attrape, l'autre l'en arrache ; puis il se libère seul
    a.js("() => { C9.HO.dr = 99; va(3.4, 9.2); }"); b.js("() => mur9(1)"); jusque(g, "() => C9.murs.l[1].et === 2", 60, 'les bras attrapent celui qui longe le mur'); verifie(b.js("() => !!JEU.P.mur"), "l'invité n'est pas tenu")
    a.js("() => { const f = C9.murs.l[1]; va(f.p.x + 1.1, f.p.z + f.n.z * 1.3); }"); avancer(g, 4); a.js("i => { const q = JEU.autres.get(i).tete.p; E_(q.x, q.y - .2, q.z); }", bb); jusque(g, "() => C9.murs.l[1].et !== 2", 20, "l'ami l'arrache du mur"); avancer(g, 4); verifie(not b.js("() => !!JEU.P.mur || !!JEU.P.fixe"), 'il reste collé au mur')
    a.js("() => va(3.4, 6)"); b.js("() => mur9(7)"); jusque(g, "() => C9.murs.l[7].et === 2", 80, 'un autre mur l\'attrape'); avancer(g, 3); t0 = b.js("() => J_.temps")
    for _ in range(80):
        if not b.js("() => !!JEU.P.mur"): break
        b.js("() => { JEU.K.Space = 1; J_.clavier.Space = 1; }"); avancer(g, 1, 3); b.js("() => { JEU.K.Space = 0; J_.clavier.Space = 0; }"); avancer(g, 1, 3)
    mur = b.js("() => J_.temps") - t0; verifie(1 < mur < 9, f'se libérer du mur prend {mur:.1f} s'); avancer(g, 6); verifie(a.js("() => C9.murs.l[7].et") != 2, "l'hôte croit encore qu'il est tenu")
    # la pizza
    b.js("() => va(18.4, -5)"); a.js("() => { va(18.4, -2.4); C9.HO.dr = .2; }"); jusque(g, "() => '4' in rc().tel", 60, 'le téléphone rose sonne'); b.js("() => face9(4)"); avancer(g, 5); b.js("() => prend9(4)"); jusque(g, "() => rc().pris === 23 && rc().pz === 1", 110, "l'appel de la pizzeria est fini"); a.js("() => { C9.HO.liv = J_.temps + 1; C9.HO.dr = 99; }"); jusque(g, "() => rc().pz === 2", 40, 'la pizza est livrée')
    p = [j.js("() => { const o = C9.X().LEU.find(o => o.y === 'pizza'); return [o.et, ...o.p.toArray().map(v => +v.toFixed(1))]; }") for j in g]; verifie(p[0] == p[1] and p[0][0] == 'pose', f'la pizza n\'est pas au même endroit : {p}')
    a.js("() => { va(0, -10); const o = C9.X().LEU.find(o => o.y === 'pizza').p; C9.X().naitre(JEU.V(o.x + (o.x < 20 ? 2.4 : -2.4), .8, o.z)); }"); b.js("() => va(-14, -10)"); jusque(g, "() => rc().pz === 3", 120, 'il ne mange pas la pizza'); mange = a.js("() => CB.B.et"); a.js("() => C9.X().absent()")
    # le dernier de Thomas, puis le cinquième
    a.js("() => { C9.HO.dr = .2; }"); jusque(g, "() => '3' in rc().tel", 80, 'le quatrième téléphone sonne'); b.js("() => face9(3)"); a.js("() => va(6, 12.8)"); avancer(g, 5); b.js("() => prend9(3)"); jusque(g, "() => rc().pris === 31 && rc().cp === 2 && rc().rg === 1", 110, 'les quatre appels, la lumière rouge et le point de reprise')
    a.js("() => { C9.HO.dr = .2; }"); jusque(g, "() => '5' in rc().tel", 80, 'le cinquième téléphone sonne'); b.js("() => face9(5)"); avancer(g, 5); b.js("() => prend9(5)"); jusque(g, "() => rc().et === 2", 90, 'le cinquième appel est fini')
    # la pierre
    a.js("() => va(-9.5, 5)"); b.js("() => va(.4, -3.4)"); jusque(g, "() => C9.X().BN.e === 'offre' && C9.CC.pierre.visible", 90, 'Thomas tend la pierre'); verifie(rc(a)['mur'] == a.js("() => C9.FERME[6]") or not avancer(g, 60) and rc(a)['mur'] == a.js("() => C9.FERME[6]"), 'les murs de la fuite ne sont pas en place')
    b.js("() => { const q = C9.CC.pierre.position; va(q.x + .3, q.z + 1.2); }"); avancer(g, 6); b.js("() => { const q = C9.CC.pierre.position; E_(q.x, q.y, q.z); }"); jusque(g, "() => rc().et === 3", 12, "la pierre n'est pas prise"); verifie(rc(a)['by'] == bb, 'mauvais porteur')
    # la fuite : l'invité court, Thomas derrière, la voix de sa sœur l'arrête
    t0 = b.js("() => J_.temps"); a.js("() => va(-20, 22)"); courir(g, b, b.js("() => C9.ROUTE.slice(1).map(p => [p.x, p.z])"), "rc()?.et !== 3")
    jusque(g, "() => rc()?.et === 4 || JEU.G.ph === 'planque'", 20, 'il ne sort pas'); t = b.js("() => J_.temps") - t0
    jusque(g, "() => JEU.G.ph === 'planque'", 110, 'retour à la planque'); avancer(g, 30); verifie(all(j.js("() => !!HI.infos(9)") for j in g), "le chapitre 9 n'est pas gardé chez les deux"); verifie(not any(j.js("() => VOI.estNoir()") for j in g), "l'écran reste noir à la planque")
    for j in g: verifie(not j.erreurs, f'erreurs : {j.erreurs[:2]}')
    return f'2 appels à la fois, arraché du mur puis libéré seul en {mur:.1f} s, pizza ({mange}), fuite {t:.0f} s'


def casque9(L):
    """chapitre 9 au casque simulé : décrocher à la main, garder le combiné, se libérer d'un mur en secouant les bras, prendre la pierre dans la paume, sortir"""
    j = L.joueur(); j.casque(); j.js(OUTILS); j.js(ROUTE9); j.js("async () => { window.sim = n => pasx(Math.round(n * 2.4)); J_.phase('chasse', { jeu: 'recit', niveau: 'couloirs', chap: 9, cp: 0 }); }")
    for _ in range(160):
        j.js("() => pasx(4)"); j.page.wait_for_timeout(250)
        if j.js("() => JEU.G.ch?.e === 'jeu' && !!rc()"): break
    else: raise AssertionError('le chapitre ne commence pas au casque')
    j.js("""() => { JEU.G.diff = 0; rc().et = 1; rc().tel = { 0: 90 }; pasx(20); window.pose8 = (x, z, a, y) => { X.yaw = 0; X.t = [0, 1.25, 0]; JEU.teleporter(x, z, a, y); JEU.P.vel.set(0, 0, 0); X.g = [0, 0]; X.d = [0, 0]; X.m = [[-.25, 1.0, -.3], [.25, 1.0, -.3]]; pasx(3); };
      window.serre8 = (h, p, n = 6) => { for (let i = 0; i < 6; i++) { mainA(h, p); pasx(1); } X.g[h] = 1; for (let i = 0; i < n; i++) { mainA(h, p); pasx(1); } }; window.lache8 = h => { X.g[h] = 0; pasx(3); };
      window.dos9 = (n) => Math.atan2(n.x, n.z); }""")
    # décrocher, et le combiné suit la main
    c = j.js("""() => { const q = C9.CC.tel[0], V = JEU.V; pose8(q.p.x + q.n.x * .62, q.p.z + q.n.z * .62, dos9(q.n), 1.25); pasx(12); const p = q.p.clone().addScaledVector(q.n, .02).add(V(0, .03, 0)); serre8(1, p, 5); pasx(6); const a = rc().app[0]?.a, w = V(); X.m[1] = [.12, 1.22, -.05]; pasx(30); q.combine.getWorldPosition(w); return [a, +w.distanceTo(JEU.H[1].ext).toFixed(2), C9.CC.fils[0].visible]; }"""); verifie(c[0] == 0, f'on ne décroche pas à la main : {c}'); verifie(c[1] < .12 and c[2], f'le combiné ne suit pas la main : {c}')
    for _ in range(90):
        j.js("() => pasx(12)"); j.page.wait_for_timeout(20)
        if j.js("() => rc().pris === 1"): break
    else: raise AssertionError("l'appel ne finit pas au casque")
    # les bras dans le mur : on secoue les siens
    j.js("() => { C9.X().absent(); C9.HO.dr = 99; const f = C9.murs.l[1]; pose8(f.p.x + f.n.x * .75, f.p.z + f.n.z * .75, dos9(f.n), 1.25); }"); pris = 0
    for _ in range(60):
        if j.js("() => { pasx(6); return !!JEU.P.mur; }"): pris = 1; break
    verifie(pris, "les bras n'attrapent personne au casque"); r = j.js("""() => { let n = 0; for (; n < 700 && JEU.P.mur; n++) { X.m[0][1] = 1 + .22 * Math.sin(n * .5); X.m[1][1] = 1 - .22 * Math.sin(n * .5); pasx(1); } return [n / 72, !!JEU.P.fixe]; }"""); verifie(.8 < r[0] < 6 and not r[1], f'se libérer du mur prend {r[0]:.1f} s')
    # la pierre dans la paume, puis la porte
    j.js("() => { const r = rc(); r.pris = 63; r.n = 5; r.et = 2; r.cp = 2; r.rg = 1; r.tel = {}; C9.HO.offT = 0; pose8(.3, -3.2, 0, 1.25); }")
    for _ in range(60):
        j.js("() => pasx(12)")
        if j.js("() => C9.CC.pierre.visible && C9.HO.offT > 4"): break
    k = j.js("""() => { const q = C9.CC.pierre.position.clone(); pose8(q.x, q.z + .75, 0, 1.25); pasx(4); serre8(1, C9.CC.pierre.position.clone(), 6); return [rc().et, rc().by, q.toArray().map(v => +v.toFixed(2))]; }"""); verifie(k[0] == 3 and k[1] == 0, f'la pierre ne se prend pas au casque : {k}')
    j.js("() => { lache8(1); pasx(110); C9.X().absent(); pose8(30.2, 18, -Math.PI / 2, 1.25); pasx(20); }"); verifie(j.js("() => rc()?.et") == 4, f"on ne sort pas au casque : {rc(j)}")
    verifie(not j.erreurs, f'erreurs : {j.erreurs[:2]}'); return f'décroché à la main (combiné à {c[1]} m de la main), libéré du mur en {r[0]:.1f} s, pierre prise à {k[2]}, sorti'
