"""Les chapitres de l'acte 2, joués au clavier par des joueurs simulés, seuls ou à deux."""
import json
from commun import avancer, jusque, ICI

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


ROUTE10 = """async () => { window.C10 = (await import('./chap10.js')).essai();
  window.gen10 = i => { const g = C10.CC.gen[i]; va(g.pf[1].x + g.n.x, g.pf[1].z + g.n.z, 1.25); };
  window.fus10 = (i, j) => { const p = C10.CC.gen[i].pf[j]; E_(p.x, p.y, p.z); };
  window.tenir10 = p => { vers(p.x, p.y, p.z); sim(1); vers(p.x, p.y, p.z); bas('KeyE', 'e'); }; }"""


def couper10(g, j, i):
    """j enlève les trois fusibles du générateur i et baisse le levier"""
    j.js("i => gen10(i)", i); avancer(g, 5)
    for k in range(3): j.js("([i, k]) => fus10(i, k)", [i, k]); avancer(g, 4)
    verifie(rc(g[0])['fu'][i] == 7, f"les fusibles du générateur {i} ne s'enlèvent pas : {rc(g[0])}"); j.js("i => tenir10(C10.CC.gen[i].pl)", i)
    for _ in range(40):
        j.js("i => { const p = C10.CC.gen[i].pl; vers(p.x, p.y, p.z); }", i); avancer(g, 1)
        if rc(g[0])['gen'] >> i & 1: break
    j.js("() => haut('KeyE', 'e')"); avancer(g, 4); verifie(all(rc(q)['gen'] >> i & 1 for q in g), f'le générateur {i} ne se coupe pas chez les deux')


def chap10(L):
    """chapitre 10 à deux : les trois générateurs, la meute, l'aimant, un câble chacun, la pierre et la clé"""
    a, b = g = L.groupe(2); lancer(g, 10, 'complexe')
    for j in g: j.js(ROUTE10)
    ba, bb = a.js("() => JEU.N.moi"), b.js("() => JEU.N.moi"); jusque(g, "() => C10.X().BN.e === 'branche' && rc().et === 0", 60, 'FERROX dort, branché, chez les deux'); a.js("() => va(-9, 17)"); b.js("() => { va(.5, 7.4); vers(0, 1, 0); }"); jusque(g, "() => rc().et === 1", 30, 'on le voit : la partie commence')
    # premier générateur : les cuves s'ouvrent, la meute vient dans le noir
    couper10(g, b, 0); jusque(g, "() => C10.rates.l.filter(f => f.et !== 'dort').length === 3", 40, 'trois Ratés sortent'); jusque(g, "() => rc().rev === 1", 60, "il s'est débranché"); a.js("() => { C10.HO.rev = 1e9; C10.X().absent(); }"); verifie(rc(b)['cp'] == 1, 'pas de point de reprise')
    b.js("() => { JEU.P.lampe = 0; va(-20.5, 7); }"); jusque(g, "() => C10.rates.sur(%d).length > 0" % bb, 160, 'la meute saute sur un joueur dans le noir'); p = [j.js("() => C10.rates.l.slice(0, 3).map(f => f.et)") for j in g]; verifie(b.js("() => JEU.P.charge") > 0, "l'invité n'est pas alourdi")
    a.js("() => va(-19.4, 7.2)"); avancer(g, 4); n0 = a.js("i => C10.rates.sur(i).length", bb); a.js("i => { const f = C10.rates.sur(i)[0]; if (f) E_(f.vp.x, f.vp.y + .05, f.vp.z); }", bb); avancer(g, 4); verifie(any(q['e'] in ('sonne', 'mort') for q in json.loads(a.js("() => JSON.stringify(C10.rates.l.map(f => ({ e: f.et })))"))), "l'ami ne l'arrache pas"); a.js("() => va(-9, 17)")
    jusque(g, "() => C10.rates.sur(%d).length > 0" % bb, 200, 'la meute revient'); t0 = b.js("() => J_.temps")
    for _ in range(90):
        if not a.js("i => C10.rates.sur(i).length", bb): break
        b.js("() => { J_.clavier.Space = 1; }"); avancer(g, 1, 3); b.js("() => { J_.clavier.Space = 0; }"); avancer(g, 1, 3)
    sec = b.js("() => J_.temps") - t0; verifie(sec < 12, f'se secouer prend {sec:.1f} s')
    # la lampe les chasse, un coup les assomme, deux les tuent
    a.js("() => { for (const f of C10.rates.l) if (f.g === 0 && f.et !== 'mort') { f.et = 'guette'; f.t = 0; f.co = 0; f.p.set(-20.5 + f.i * .5, 0, 4.6); } C10.rates.calme = 1; }"); b.js("() => { va(-20.4, 7.4); JEU.P.lampe = 1; }"); avancer(g, 6); f0 = a.js("() => C10.rates.l.findIndex(f => f.g === 0 && f.et !== 'mort')"); verifie(f0 >= 0, 'plus aucun Raté')
    for k in range(40):
        if k % 10 == 5: a.js("i => { const f = C10.rates.l[i]; f.et = 'guette'; f.t = 0; f.but = null; f.p.set(-20.4, 0, 5.2); }", f0); avancer(g, 2)
        b.js("i => { const p = C10.rates.l[i].vp; vers(p.x, p.y + .3, p.z); }", f0); avancer(g, 1)
        if a.js("i => C10.rates.l[i].et", f0) == 'fuit': break
    verifie(a.js("i => C10.rates.l[i].et", f0) == 'fuit', 'la lampe ne le fait pas fuir'); b.js("() => { JEU.P.lampe = 0; }")
    for _ in range(8):
        if a.js("i => C10.rates.l[i].et", f0) == 'mort': break
        a.js("i => { const f = C10.rates.l[i]; if (f.et !== 'mort') { f.et = 'guette'; f.t = 0; f.p.set(-20.4, 0, 6.2); } C10.rates.l.forEach((o, k) => { if (k !== i && o.g === 0 && o.et !== 'mort') { o.et = 'guette'; o.t = 0; o.p.set(-12 + k * .4, 0, 1); } }); }", f0); avancer(g, 6); b.js("i => { const p = C10.rates.l[i].vp; va(p.x, p.z + 1.1); }", f0); avancer(g, 1); b.js("i => { const p = C10.rates.l[i].vp; E_(p.x, p.y + .32, p.z); }", f0); avancer(g, 8)
    jusque(g, "() => C10.rates.l[%d].et === 'mort'" % f0, 10, 'deux coups ne le tuent pas'); a.js("() => { C10.rates.calme = 0; }")
    # les deux autres générateurs, un chacun
    b.js("() => va(-9, 17)"); couper10(g, a, 1); verifie(rc(b)['cp'] == 2, 'deuxième point de reprise'); couper10(g, b, 2); jusque(g, "() => rc().et === 2 && rc().cp === 3", 20, 'tout est coupé'); b.js("() => { JEU.P.lampe = 1; }"); avancer(g, 12); verifie(not b.js("() => !!JEU.P.lampe"), 'la lampe marche encore'); noir = [j.js("async () => { const n = await import('./niveau.js'); return +n.eteint(0, 0).toFixed(2); }") for j in g]
    # l'aimant : il se charge près d'un chariot
    a.js("() => { va(1.2, 8.2); C10.X().naitre(JEU.V(0, .8, -7)); C10.HO.fT = 0; }"); b.js("() => va(9.6, 7.4)"); jusque(g, "() => C10.X().BN.e === 'colle' && rc().col >= 0", 300, 'aucun chariot ne se colle')
    for j, c, k in ((a, 0, .35), (b, 1, -.35)): j.js("k => { const b = C10.X().BN, f = b.f; va(b.p.x - f.x * 1.25 + f.z * k, b.p.z - f.z * 1.25 - f.x * k); }", k)
    avancer(g, 4)
    for j, c in ((a, 0), (b, 1)): j.js("c => tenir10(C10.prises()[c])", c)
    for _ in range(40):
        for j, c in ((a, 0), (b, 1)): j.js("c => { const p = C10.prises()[c]; vers(p.x, p.y, p.z); }", c)
        avancer(g, 1)
        if rc(a)['cab'] == 3: break
    for j in g: j.js("() => haut('KeyE', 'e')")
    verifie(rc(a)['cab'] == 3, f"les câbles ne s'arrachent pas : {rc(a)}"); jusque(g, "() => rc().et === 3 && C10.X().BN.e === 'meurt'", 10, 'il tombe')
    # la pierre, la main, la clé
    avancer(g, 26); b.js("() => { const p = C10.dyn(), f = C10.X().BN.f; va(p.x + f.x * 1.1, p.z + f.z * 1.1); }"); avancer(g, 6); b.js("() => { const p = C10.dyn(); E_(p.x, p.y, p.z); }"); jusque(g, "() => rc().et === 4 && rc().by === %d" % bb, 20, "la pierre n'est pas prise"); avancer(g, 6); verifie(b.js("() => !!JEU.P.fixe") and not a.js("() => !!JEU.P.fixe"), 'sa main ne tient pas le bon joueur')
    jusque(g, "() => rc()?.et === 5", 160, 'il donne la clé, la porte s ouvre'); verifie(not b.js("() => !!JEU.P.fixe"), "l'invité reste bloqué"); verifie(all(j.js("() => rc().cp") == 4 for j in g), 'pas de point de reprise à la porte'); verifie(all(j.js("() => C10.CC.pan?.visible") for j in g), "pas de compte à rebours au-dessus de la porte")
    # trente secondes de répit, puis il se relève et poursuit, clé ou pas
    verifie(a.js("() => C10.X().BN.e") == 'meurt', 'il ne laisse pas de répit'); a.js("() => { C10.HO.tS = .6; }"); jusque(g, "() => rc().fou === 1", 20, 'il devient fou chez les deux'); attendu = a.js("() => C10.X().BN.e"); jusque(g, "() => ['chasse', 'tend', 'lance', 'capture', 'mange'].includes(C10.X().BN.e)", 80, 'il poursuit : ' + str(attendu)); d0 = a.js("() => C10.X().BN.p.distanceTo(JEU.P.tete.p)")
    b.js("() => va(17, -20.9)"); jusque(g, "() => rc()?.et === 6 || JEU.G.ph === 'planque'", 30, 'sortir par la porte'); jusque(g, "() => JEU.G.ph === 'planque'", 120, 'retour à la planque'); avancer(g, 30); verifie(all(j.js("() => !!HI.infos(10)") for j in g), "le chapitre 10 n'est pas gardé chez les deux"); verifie(not any(j.js("() => VOI.estNoir()") for j in g), "l'écran reste noir à la planque")
    for j in g: verifie(not j.erreurs, f'erreurs : {j.erreurs[:2]}')
    return f'meute {p[0]} et {p[1]}, secoué en {sec:.1f} s, un Raté tué, noir {noir}, deux câbles arrachés ensemble, pierre et clé, puis fou et sortie'


def casque10(L):
    """chapitre 10 au casque simulé : fusibles et levier à la main, un Raté secoué, un coup de poing, un chariot lancé, un câble arraché, la pierre"""
    j = L.joueur(); j.casque(); j.js(OUTILS); j.js(ROUTE10); j.js("async () => { window.sim = n => pasx(Math.round(n * 2.4)); J_.phase('chasse', { jeu: 'recit', niveau: 'complexe', chap: 10, cp: 0 }); }")
    for _ in range(160):
        j.js("() => pasx(4)"); j.page.wait_for_timeout(250)
        if j.js("() => JEU.G.ch?.e === 'jeu' && !!rc()"): break
    else: raise AssertionError('le chapitre ne commence pas au casque')
    j.js("""() => { JEU.G.diff = 0; rc().et = 1; pasx(20); window.pose8 = (x, z, a, y) => { X.yaw = 0; X.t = [0, 1.25, 0]; JEU.teleporter(x, z, a, y); JEU.P.vel.set(0, 0, 0); X.g = [0, 0]; X.d = [0, 0]; X.m = [[-.25, 1.0, -.3], [.25, 1.0, -.3]]; pasx(3); };
      window.serre8 = (h, p, n = 6) => { for (let i = 0; i < 6; i++) { mainA(h, p); pasx(1); } X.g[h] = 1; for (let i = 0; i < n; i++) { mainA(h, p); pasx(1); } }; window.lache8 = h => { X.g[h] = 0; pasx(3); }; window.dos9 = n => Math.atan2(n.x, n.z); }""")
    # les fusibles et le levier
    r = j.js("""() => { const g = C10.CC.gen[0], V = JEU.V; pose8(g.pf[1].x + g.n.x * .55 - g.n.z * .0, g.pf[1].z + g.n.z * .55, dos9(g.n), 1.25); pasx(8); for (let k = 0; k < 3; k++) { serre8(1, g.pf[k].clone().addScaledVector(g.n, .03), 4); lache8(1); pasx(8); } const f = rc().fu[0], p = g.pl.clone().addScaledVector(g.n, .03); serre8(1, p, 5); let n = 0; for (; n < 260 && !(rc().gen & 1); n++) { p.y -= .0045; mainA(1, p); pasx(1); } lache8(1); return [f, rc().gen, +(n / 72).toFixed(1)]; }"""); verifie(r[0] == 7 and r[1] == 1, f'générateur au casque : {r}')
    # un Raté s'accroche, on secoue les bras
    j.js("() => { C10.HO.rev = 1e9; C10.X().absent(); pose8(-20.5, 7, 0, 1.25); JEU.P.lampe = 0; }"); pris = 0
    for _ in range(200):
        if j.js("() => { pasx(10); return C10.rates.sur(0).length; }"): pris = 1; break
    verifie(pris, 'la meute ne vient pas au casque'); q = j.js("() => { C10.rates.calme = 1; let n = 0; for (; n < 900 && C10.rates.sur(0).length; n++) { X.m[0][1] = 1 + .22 * Math.sin(n * .5); X.m[1][1] = 1 - .22 * Math.sin(n * .5); pasx(1); } return n / 72; }"); verifie(q < 9, f'se secouer prend {q:.1f} s')
    # un coup de poing
    c = j.js("""() => { const f = C10.rates.l.find(f => f.g === 0 && f.et !== 'mort'); f.et = 'guette'; f.t = 0; f.co = 0; f.but = null; const p = JEU.P.tete.p; f.p.set(p.x, 0, p.z - .62); f.vp.copy(f.p); pasx(6); const V = JEU.V, a = V(p.x + .15, .95, p.z - .15); for (let i = 0; i < 8; i++) { mainA(1, a); pasx(1); } let n = 0; for (; n < 40 && !['sonne', 'mort'].includes(f.et); n++) { a.z -= .045; a.y -= .035; if (n > 14) { a.set(p.x + .15, .95, p.z - .15); } mainA(1, a); pasx(1); f.p.set(p.x, 0, p.z - .62); } pasx(4); return f.et; }"""); verifie(c in ('sonne', 'mort'), f'le coup de poing ne touche pas : {c}')
    # un chariot, saisi puis lancé
    k = j.js("""() => { const r = rc(); r.gen = 7; r.et = 2; r.cp = 3; r.rev = 1; C10.HO.fT = 1e9; const c = C10.CC.ch[2], V = JEU.V; pose8(c.vp.x, c.vp.z + .75, 0, 1.25); pasx(8); const p = c.vp.clone().setY(.95), d0 = c.p.clone(); serre8(1, p, 6); const tenu = !!C10.FA.ch; for (let i = 0; i < 30; i++) { p.z -= .035; mainA(1, p); pasx(1); } X.g[1] = 0; pasx(2); const v = C10.HO.ch[2].v.length(); pasx(90); return [tenu, +v.toFixed(1), +C10.HO.ch[2].p.distanceTo(d0).toFixed(1)]; }"""); verifie(k[0] and k[2] > 1.2, f'le chariot ne se pousse pas au casque : {k}')
    # collé : on arrache un câble en tirant
    j.js("() => { C10.X().naitre(JEU.V(0, .8, 0)); C10.HO.fT = 1e9; CB.B.et = 'tend'; CB.B.t = 0; pasx(4); C10.coller(3); pasx(30); const b = CB.B, f = b.f; const p = C10.prises()[0]; pose8(p.x - f.x * .55, p.z - f.z * .55, Math.atan2(-f.x, -f.z), 1.25); pasx(6); }")
    x = j.js("""() => { const p = C10.prises()[0].clone(), f = CB.B.f.clone(); serre8(1, p, 6); const tenu = !!C10.FA.cab; let n = 0; const q = p.clone(); for (; n < 400 && !(rc().cab & 1); n++) { q.copy(C10.prises()[0]).addScaledVector(f, -Math.min(.42, n * .012)); mainA(1, q); pasx(1); } lache8(1); return [tenu, rc().cab, +(n / 72).toFixed(1)]; }"""); verifie(x[0] and x[1] & 1, f'le câble ne s\'arrache pas au casque : {x}')
    # la pierre
    j.js("() => { const r = rc(); r.cab = 3; r.et = 3; C10.HO.mT = 0; r.col = -1; CB.B.et = 'meurt'; CB.B.t = 0; pasx(250); }"); y = j.js("() => { const f = CB.B.f, p = C10.dyn(); pose8(p.x + f.x * .62, p.z + f.z * .62, Math.atan2(f.x, f.z), 1.15); pasx(6); serre8(1, C10.dyn(), 6); lache8(1); pasx(20); return [rc().et, !!JEU.P.fixe, C10.dyn().toArray().map(v => +v.toFixed(2))]; }"); verifie(y[0] == 4, f'la pierre ne se prend pas au casque : {y}')
    verifie(not j.erreurs, f'erreurs : {j.erreurs[:2]}'); return f'levier baissé en {r[2]} s, secoué en {q:.1f} s, un coup : {c}, chariot lancé à {k[1]} m/s sur {k[2]} m, câble en {x[2]} s, pierre à {y[2]}'


ROUTE11 = """async () => { window.M11 = await import('./chap11.js'); window.C11 = () => M11.essai11(); window.ZB = await import('./zombis.js'); window.r = () => C11().r;
  window.tuer = () => { for (const z of [...JEU.ZJ.values(), ...JEU.ZS.values()]) if (z.et !== 'x' && z.et !== 's') ZB.mourir(z, [0, .5, 1], 1.5, 1); };
  window.morts = () => [...JEU.ZJ.values()].filter(z => z.et !== 'x').map(z => [z.id, +z.x.toFixed(2), +z.z.toFixed(2)]); window.devant = i => { const p = C11().mac.pi[i].p; va(p.x + .15, p.z + .95); }; window.toucher = i => { const p = C11().mac.pi[i].p; E_(p.x, p.y, p.z); }; }"""

def toucher11(g, j, i):
    """l'hôte vérifie la distance : on s'approche, le message passe, puis on touche"""
    j.js("i => devant(i)", i); avancer(g, 4); j.js("i => toucher(i)", i); avancer(g, 6)



def pareil(a, b, tol=.7):
    """les mêmes bêtes, au même endroit à un pas près"""
    A, B = {q[0]: q for q in a}, {q[0]: q for q in b}; return set(A) == set(B) and all(abs(A[i][1] - B[i][1]) < tol and abs(A[i][2] - B[i][2]) < tol for i in A)


def chap11(L):
    """chapitre 11 à deux : la scène passée, une vague, trois pouvoirs, la main frappée, le noir, les mannequins, la fenêtre, Léa emportée, le saut"""
    a, b = g = L.groupe(2)
    for j in g: j.js(OUTILS); j.js(ROUTE11)
    a.js("() => J_.phase('c11', { dir: 1, cp: 0 })"); jusque(g, "() => JEU.G.ph === 'c11' && !!r() && JEU.P.zone === 'maison'", 160, 'le salon chez les deux')
    avancer(g, 30); verifie(all(j.js("() => C11().lea.g.visible && C11().mac.g.visible && JEU.trous.length === 0") for j in g), 'Léa, la machine ou le mur manque')
    a.js("() => { M11.passerIntro(); va(2.4, 2.4); }"); b.js("() => va(3.2, 1.6)"); jusque(g, "() => r().et === 1 && JEU.trous.length === 1", 90, 'le mur cède chez les deux')
    # les morts sortent du passage ; l'un d'eux frappe la machine et la charge n'avance plus
    jusque(g, "() => morts().length >= 2", 140, 'les morts arrivent'); avancer(g, 25); A, B = (j.js("() => morts()") for j in g); verifie(pareil(A, B), f'morts différents : {A} et {B}')
    a.js("() => { C11().HO.pro = 1e9; }"); jusque(g[:1], "() => ![...JEU.ZJ.values()].some(z => z.et === 's')", 60, 'plus personne dans le trou')
    a.js("() => { tuer(); const z = C11().arriver('marcheur'); z.app = C11().app(); z.et = 'm'; z.x = -.5; z.z = -1.9; window.zA = z; }"); jusque(g[:1], "() => C11().HO.frap > J_.temps", 90, 'il frappe la machine'); j0 = a.js("() => r().j"); avancer(g, 20); verifie(a.js("() => r().j") <= j0 + .004, 'la charge avance sous les coups')
    # la verte par l'invité, la rouge par l'hôte, la bleue par l'invité : une fois chacune, pour tous
    toucher11(g, b, 0); verifie(all(j.js("() => (r().po & 1) && C11().FA.vert > J_.temps") for j in g), 'la verte ne marche pas chez les deux')
    toucher11(g, a, 2); jusque(g, "() => (r().po & 4) && !morts().length", 30, 'la liane tue'); a.js("() => { for (let i = 0; i < 2; i++) { const z = C11().arriver('marcheur'); z.et = 'm'; z.x = -.5 + i; z.z = -1.7; z.app = null; } }"); toucher11(g, b, 3); jusque(g, "() => (r().po & 8) && (morts().length < 2 || [...JEU.ZJ.values()].some(z => z.choc > 0))", 30, 'la foudre touche')
    a.js("() => { tuer(); r().j = .331; }"); jusque(g, "() => r().et === 2", 60, 'la première vague est repoussée')
    # la main : l'invité la frappe
    a.js("() => { C11().HO.f = 1; C11().radio.raz(); C11().radio.libre = 0; C11().HO.t = 9.6; }"); jusque(g, "() => !!C11().FA.maP && J_.temps - C11().FA.main.t > 4", 120, 'la main descend chez les deux'); d = [j.js("() => C11().FA.maP.toArray()") for j in g]; verifie(max(abs(x - y) for x, y in zip(*d)) < .5, f'mains différentes {d}')
    b.js("() => { const p = C11().FA.maP; va(p.x + .4, p.z + .8); }"); avancer(g, 3); b.js("() => C11().lame(C11().FA.maP.clone(), JEU.H[1], 3)"); jusque(g, "() => !C11().FA.main && r().vol === -1", 60, 'la main recule')
    # dans le noir : la meute, chassée par la lampe
    jusque(g, "() => r().et === 3 && r().noir === 1", 120, 'le noir'); a.js("() => { C11().HO.pro = 1e9; JEU.P.lampe = 0; }"); b.js("() => { JEU.P.lampe = 0; }"); jusque(g, "() => C11().rates.l.some(f => f.et === 'tient')", 140, 'un Raté attrape quelqu\'un')
    qui = a.js("() => C11().rates.l.find(f => f.et === 'tient').id"); v, s = (a, b) if qui == a.js("() => JEU.N.moi") else (b, a); s.js("() => { JEU.P.lampe = 1; }")
    for _ in range(60):
        s.js("i => { const q = J_.autres.get(i); if (q) vers(q.tete.p.x, q.tete.p.y - .2, q.tete.p.z); }", qui); avancer(g, 1)
        if not a.js("i => C11().rates.sur(i).length", qui): break
    verifie(not a.js("i => C11().rates.sur(i).length", qui), 'la lampe de l\'ami ne le libère pas'); no = [round(j.js("() => C11().FA.no"), 2) for j in g]; verifie(min(no) > .9, f'pas noir : {no}')
    a.js("() => { tuer(); r().j = .665; }"); jusque(g, "() => r().et === 4 && r().noir === 0", 60, 'la lumière revient')
    # les mannequins : mêmes places
    jusque(g, "() => C11().figs.l.length >= 3", 80, 'les mannequins'); F = [j.js("() => C11().figs.l.map(f => [f.i, +f.p.x.toFixed(2), +f.p.z.toFixed(2)])") for j in g]; verifie(pareil(*F, .1), f'mannequins {F}'); a.js("() => { C11().radio.raz(); C11().HO.f = 2; C11().HO.att = 0; }"); jusque(g, "() => r().et === 5", 40, 'la dernière vague'); a.js("() => { C11().HO.t = 13.2; }"); jusque(g, "() => r().fen === 1 && C11().FA.fk > .5", 60, 'la fenêtre s\'ouvre chez les deux')
    a.js("() => { tuer(); r().j = .9985; C11().HO.pro = 1e9; }")
    try: jusque(g, "() => r().et === 6", 60, 'le portail est stable')
    except AssertionError as e: raise AssertionError(f"{e} : {[j.js('() => [r(), JEU.P.pv, JEU.P.hp, JEU.P.terre, J_.temps - C11().HO.frap, C11().figs.l.map(f => f.et), morts()]') for j in g]}")
    # la cinquième pierre
    jusque(g, "() => !!C11().FA.ci?.br", 420, 'le bras sort'); jusque(g, "() => r().et === 7 && !C11().lea.g.visible", 160, 'Léa est emportée chez les deux')
    for j in (b, a): j.js("() => { const p = C11().L.por; va(p.x + (JEU.N.moi - .5) * .5, p.z + .8); }"); avancer(g, 5)
    verifie(b.js("() => !!JEU.P.dehors11"), 'l\'invité n\'a pas sauté'); jusque(g, "() => JEU.G.ph === 'chasse' && JEU.G.ch?.chap === 12 && JEU.P.zone === 'autre'", 160, 'le chapitre 12 commence'); avancer(g, 30); verifie(all(j.js("() => !!(HI.bits() & 1 << 10) && !JEU.P.fixe && !JEU.trous.length") for j in g), 'chapitre pas gardé, ou joueur bloqué')
    for i, j in enumerate(g): verifie(not j.erreurs, f'erreur chez le joueur {i + 1} : {j.erreurs[:2]}')
    return f'morts identiques, machine frappée, verte, rouge et bleue, main frappée par l\'invité, meute chassée par la lampe de l\'ami, {len(F[0])} mannequins aux mêmes places, fenêtre, Léa emportée, deux sauts'


def casque11(L):
    """chapitre 11 au casque simulé, dans le salon en 3D : une pierre touchée du doigt, la main du plafond frappée au poing, un Raté secoué, un mannequin qui serre, le saut"""
    j = L.joueur(); j.casque(); j.js(OUTILS); j.js(ROUTE11); j.js("async () => { window.sim = n => pasx(Math.round(n * 2.4)); J_.phase('c11', { dir: 1, cp: 0 }); }")
    for _ in range(160):
        j.js("() => pasx(4)"); j.page.wait_for_timeout(200)
        if j.js("() => JEU.G.ph === 'c11' && !!r() && JEU.P.zone === 'maison'"): break
    else: raise AssertionError('le chapitre ne commence pas au casque')
    j.js("""() => { window.pose8 = (x, z, a, y) => { X.yaw = 0; X.t = [0, 1.25, 0]; JEU.teleporter(x, z, a, y); JEU.P.vel.set(0, 0, 0); X.g = [0, 0]; X.d = [0, 0]; X.m = [[-.25, 1.0, -.3], [.25, 1.0, -.3]]; pasx(3); };
      window.serre8 = (h, p, n = 6) => { for (let i = 0; i < 6; i++) { mainA(h, p); pasx(1); } X.g[h] = 1; for (let i = 0; i < n; i++) { mainA(h, p); pasx(1); } }; window.lache8 = h => { X.g[h] = 0; pasx(3); }; JEU.P.max = JEU.P.hp = 9999; }""")
    # A passe la scène, le mur cède
    j.js("() => { X.a[1] = 1; pasx(200); X.a[1] = 0; pasx(3); X.a[1] = 1; pasx(3); X.a[1] = 0; }")
    for _ in range(60):
        j.js("() => pasx(18)")
        if j.js("() => r().et === 1"): break
    else: raise AssertionError('A ne passe pas la scène du début')
    # la pierre verte, à la main
    v = j.js("""() => { C11().HO.pro = 1e9; const p = C11().mac.pi[0].p; pose8(p.x + .1, p.z + .62, 0, 1.25); pasx(6); serre8(1, p, 4); lache8(1); pasx(8); return [r().po & 1, C11().FA.vert > J_.temps]; }"""); verifie(v[0] and v[1], f'la pierre ne répond pas à la main : {v}')
    # la main du plafond, à coups de poing
    j.js("() => { tuer(); r().j = .331; }")
    for _ in range(40):
        j.js("() => pasx(18)")
        if j.js("() => r().et === 2"): break
    j.js("() => { C11().HO.f = 1; C11().radio.raz(); C11().radio.libre = 0; C11().HO.t = 9.6; }")
    for _ in range(80):
        j.js("() => pasx(18)")
        if j.js("() => !!C11().FA.maP && J_.temps - C11().FA.main.t > 4.4"): break
    else: raise AssertionError('la main ne descend pas')
    m = j.js("""() => { const V = JEU.V, p = C11().FA.maP; for (const h of JEU.H) if (h.objet) JEU.ranger?.(h, h.objet); pose8(p.x, p.z + .7, 0, 1.3); pasx(4); let n = 0; for (; n < 120 && C11().FA.main && !C11().FA.main.x; n++) { const q = C11().FA.maP, k = (n % 14) / 14; mainA(1, V(q.x, q.y - .05, q.z + .45 - .55 * k)); pasx(1); } return [n, !!C11().FA.main?.x || !C11().FA.main, C11().HO.touche]; }"""); verifie(m[1] and m[2] == 1, f'le poing ne chasse pas la main : {m}')
    # dans le noir, un Raté s'accroche : on secoue les bras
    for _ in range(80):
        j.js("() => pasx(18)")
        if j.js("() => r().et === 3"): break
    j.js("() => { C11().HO.pro = 1e9; JEU.P.lampe = 0; pose8(2.2, 1.4, 0, 1.25); }")
    for _ in range(120):
        if j.js("() => { pasx(18); return C11().rates.sur(0).length; }"): break
    else: raise AssertionError('la meute ne vient pas')
    q = j.js("() => { C11().rates.calme = 1; let n = 0; for (; n < 900 && C11().rates.sur(0).length; n++) { X.m[0][1] = 1 + .22 * Math.sin(n * .5); X.m[1][1] = 1 - .22 * Math.sin(n * .5); pasx(1); } return n / 72; }"); verifie(q < 9, f'se secouer prend {q:.1f} s')
    # un mannequin serre : on se débat, il tombe
    j.js("() => { tuer(); r().j = .665; }")
    for _ in range(80):
        j.js("() => pasx(18)")
        if j.js("() => r().et === 4 && C11().figs.l.length"): break
    j.js("() => { C11().radio.raz(); C11().HO.f = 2; C11().HO.att = 0; }")
    for _ in range(160):
        j.js("() => pasx(12)")
        if j.js("() => C11().FA.fige !== null"): break
    else: raise AssertionError('aucun mannequin ne serre')
    s = j.js("() => { C11().HO.pro = 1e9; let n = 0; for (; n < 900 && C11().FA.fige !== null; n++) { X.m[0][1] = 1 + .22 * Math.sin(n * .5); X.m[1][1] = 1 - .22 * Math.sin(n * .5); pasx(1); } return [n / 72, !!JEU.P.fixe]; }"); verifie(s[0] < 9 and not s[1], f'on ne se dégage pas du mannequin : {s}')
    # la fin, et le saut en marchant
    j.js("() => { C11().passer(7); pasx(30); const p = C11().L.por; pose8(p.x, p.z + .6, 0, 1.25); pasx(20); }"); verifie(j.js("() => !!JEU.P.dehors11"), 'on ne saute pas')
    for _ in range(80):
        j.js("() => pasx(18)"); j.page.wait_for_timeout(40)
        if j.js("() => JEU.G.ph !== 'c11' && !JEU.P.fixe"): break
    else: raise AssertionError('le chapitre 12 ne vient pas')
    verifie(not j.erreurs, f'erreurs : {j.erreurs[:2]}'); return f'pierre touchée, main chassée au poing, Raté secoué en {q:.1f} s, mannequin en {s[0]:.1f} s, saut'


def mixte11(L):
    """chapitre 11 en réalité mixte, dans une vraie pièce simulée avec une table : rien ne se pose dedans, le chapitre va jusqu'au bout"""
    j = L.joueur(); j.page.click('#so'); j.page.wait_for_timeout(300); j.js((ICI / 'casque.js').read_text(encoding='utf8')); j.js("() => { JEU.G.va = 'c11'; }"); mo = j.js("async () => { await M.entrerVR(); return X.mode; }"); verifie(mo == 'immersive-ar', f'mode {mo}'); j.page.wait_for_timeout(1100)
    j.js(OUTILS); j.js(ROUTE11); j.js("async () => { FRX.detectedPlanes = new Set(); for (let i = 0; i < 300; i++) { X.yaw = i / 300 * 6.4; pasx(1); if (i % 50 === 0) await new Promise(r => setTimeout(r, 5)); } X.yaw = 0; pasx(40); X.a[1] = 1; pasx(3); X.a[1] = 0; pasx(3); }")
    for i in range(90):
        j.js("() => pasx(6)"); j.page.wait_for_timeout(200)
        if j.js("() => JEU.G.ph === 'c11' && !!r()"): break
        if i % 12 == 5: j.js("() => { X.a[1] = 1; pasx(3); X.a[1] = 0; pasx(3); }")
    else: raise AssertionError('le chapitre ne commence pas chez soi')
    p = j.js("() => { const q = C11().L, [a, b, c, d] = X.salle, dans = o => o.x > a + .25 && o.x < c - .25 && o.z > b + .25 && o.z < d - .25, l = [q.eng, q.lea, { x: q.cof[1], z: q.cof[3] }]; let m = 9; for (let i = 0; i < 3; i++) for (let k = i + 1; k < 3; k++) m = Math.min(m, Math.hypot(l[i].x - l[k].x, l[i].z - l[k].z)); return [q.mr, l.every(dans), +m.toFixed(2), Math.min(...l.map(o => Math.hypot(o.x - JEU.P.tete.p.x, o.z - JEU.P.tete.p.z))).toFixed(2)]; }"); verifie(p[0] == 1 and p[1] and p[2] > .65 and float(p[3]) > .6, f'placement dans la pièce : {p}')
    j.js("() => { JEU.P.max = JEU.P.hp = 9999; pasx(200); M11.passerIntro(); }"); no = 0
    for but, fait in (("r().et === 1", "0"), ("r().et === 2", "(C11().HO.pro = 1e9, r().j = .331)"), ("r().et === 3 && C11().FA.no > .9", "(C11().HO.f = 1, C11().radio.raz(), C11().HO.t = 9.6)"), ("r().et === 4 && C11().figs.l.length > 0", "(r().j = .665)"), ("r().et === 5", "(C11().radio.raz(), C11().HO.f = 2, C11().HO.att = 0)"), ("r().et === 6", "(C11().HO.pro = 1e9, r().j = .9985)"), ("r().et === 7", "0")):
        j.js("() => { " + fait + "; }")
        for _ in range(170):
            j.js("() => pasx(18)")
            if j.js("() => " + but): break
        else: raise AssertionError('jamais atteint chez soi : ' + but)
        if 'FA.no' in but: no = j.js("() => { let m = 0; for (let i = 0; i < 40; i++) { pasx(1); m = Math.max(m, C11().CC.ombre.visible ? C11().CC.ombre.material.uniforms.k.value : 0); } return m; }"); verifie(no > .9, f'la vraie pièce ne s\'éteint pas : {no}')
    j.js("() => { const p = C11().L.por; X.t = [p.x, 1.6, p.z + .55]; pasx(20); }"); verifie(j.js("() => !!JEU.P.dehors11"), 'on ne saute pas dans le vrai mur')
    for _ in range(80):
        j.js("() => pasx(18)"); j.page.wait_for_timeout(40)
        if j.js("() => JEU.G.ph !== 'c11'"): break
    else: raise AssertionError('le chapitre 12 ne vient pas')
    verifie(not j.erreurs, f'erreurs : {j.erreurs[:2]}'); return f'machine, Léa et caisse à {p[2]} m les unes des autres, pièce éteinte à {no * 100:.0f} %, saut dans le vrai mur'


ROUTE12 = """async () => { window.C12 = (await import('./chap12.js')).essai(); window.HOTE = (await import('./reseau.js')).hote; window.AU = await import('./autre.js'); window.EPI = await import('./epilogue.js'); window.CHN = (await import('./chasse.js')).chNoirs; JEU.P.max = JEU.P.hp = 9999;
  window.prendre12 = (p, dx = 0, dz = 1.2) => { va(p.x + dx, p.z + dz, p.y + .4); };
  window.relais12 = i => JEU.V(C12.REL[i][1], C12.REL[i][2] + 1.42, C12.REL[i][3]); }"""


def toucher12(g, j, ou, dx=0, dz=1.2):
    """j s'approche de la chose, l'hôte voit qu'il y est, puis il la touche"""
    j.js("([o, dx, dz]) => { const p = eval(o); prendre12(p, dx, dz); }", [ou, dx, dz]); avancer(g, 4); j.js("o => { const p = eval(o); E_(p.x, p.y, p.z); }", ou); avancer(g, 2)


def relais(g, j, i, dx=0, dz=1.2):
    """touche le relais i ; recommence si l'hôte ne l'avait pas encore vu arriver"""
    for _ in range(5):
        if rc(g[0])['et'] >= i + 2: return
        toucher12(g, j, f'relais12({i})', dx, dz)
        for q in range(12):  # rester immobile, c'est se faire prendre par sa doublure
            for o in g: o.js("q => { const t = JEU.P.tete.p; JEU.teleporter(t.x + (q % 6 < 3 ? .3 : -.3), t.z + (q % 4 < 2 ? .25 : -.25), 0, t.y); }", q)
            avancer(g, 2)
    if rc(g[0])['et'] < i + 2: raise AssertionError(f'le relais {i} ne part pas : ' + str([q.js("([i]) => JSON.stringify([rc(), JEU.P.tete.p.toArray().map(v => +v.toFixed(1)), relais12(i).toArray(), JEU.P.terre, !!JEU.P.tenu, JEU.P.mortCh, C12.X().BN.e, C12.inter().map(o => [o.mot, +o.p.distanceTo(JEU.P.tete.p).toFixed(1)]), document.getElementById('msg').textContent])", [i]) for q in g]))


def chap12(L):
    """chapitre 12 à deux : les relais qui retournent la carte, les doublures foudroyées, la roche cassée par DARKMONKEY, les trois visages, la verte, la pierre d'argent, l'épilogue"""
    a, b = g = L.groupe(2); lancer(g, 12, 'autre')
    for j in g: j.js(ROUTE12)
    ba, bb = a.js("() => JEU.N.moi"), b.js("() => JEU.N.moi"); tete = "() => JEU.P.tete.p.toArray()"
    # tomber ramène au dernier rocher, et le relais vert retourne la carte chez les deux
    avancer(g, 20); b.js("() => { JEU.teleporter(-26.5, 25, 0, 9); JEU.cam.parent.position.y = 3; }"); avancer(g, 14); jusque(g, "() => JEU.P.tete.p.y > 4", 40, 'la chute ramène sur un rocher'); jusque(g, "() => !JEU.N.hote || C12.HO.tombe === 1", 20, "l'hôte sait que quelqu'un est tombé")
    relais(g, b, 0); jusque(g, "() => rc().et === 2 && AU.estEnvers() === 1", 30, 'la pesanteur se retourne chez les deux'); avancer(g, 12); p = [j.js(tete) for j in g]; verifie(all(abs(q[0] + 20.5) < 3 and abs(q[2] - 8.2) < 3 and q[1] > 5.5 for q in p), f'mauvaise arrivée au temple : {p}')
    # les doublures : à la même place chez les deux, trois secondes derrière ; la foudre les brise
    a.js("() => va(-9.6, 6.4, 9.2)"); b.js("() => va(-3.6, 1.2, 9.2)"); jusque(g, "() => rc().dou === 1", 60, 'les doublures arrivent'); besoin = a.js("() => C12.besoin()"); ec = []
    for k in range(9):
        i = [0, 2, 1, 3][k % 4]; toucher12(g, b, f'C12.CC.bor[{i}].p', .7, .7); jusque(g, "() => !JEU.N.hote || !!C12.HO.bo[%d]" % i, 12, 'la borne se charge')
        for q in range(9):
            b.js("([i, q]) => { const p = C12.CC.bor[i].p, s = p.x < -6 ? 1 : -1; va(p.x + s * (1.4 + q * .32), p.z + .7 - q * .1, p.y + .4); }", [i, q]); a.js("q => va(-9.6 + q * .25, 6.4, 9.2)", q); avancer(g, 2)
            if q == 4:
                d = [j.js("i => { const d = C12.DO.get(i); return d && d.vis > .5 ? d.o.tete.p.toArray() : null; }", bb) for j in g]
                if all(d): ec.append(sum((x - y) ** 2 for x, y in zip(*d)) ** .5)
        for q in range(26):
            a.js("q => va(-9.6 + (q % 9) * .25, 6.4, 9.2)", q); b.js("q => va(-3.4 + (q % 9) * .25, 5.6, 9.2)", q); avancer(g, 2)
            if a.js("i => !C12.HO.bo[i]", i): break
        if rc(a)['nd'] >= besoin: break
        avancer(g, 30)
    verifie(rc(b)['nd'] >= besoin, f"doublures foudroyées : {rc(b)['nd']} sur {besoin}"); verifie(ec and max(ec) < 2.2, f'doublure pas au même endroit chez les deux : {ec}')
    relais(g, a, 1); jusque(g, "() => rc().et === 3 && rc().cp === 1 && AU.estEnvers() === 0", 30, 'retour dans notre sens, premier point de reprise')
    # la cour : le gong frappé par l'invité, DARKMONKEY fend la roche
    jusque(g, "() => C12.X().BN.e !== 'absent'", 60, 'DARKMONKEY arrive'); cog = a.js("() => C12.D().cog")
    for k in range(cog):
        for e in range(4):
            toucher12(g, b, 'C12.CC.gong.c', -.7, -.8)
            for q in range(70):
                b.js("q => va(-2.6 + (q % 9) * .3, 13.6, 7.2)", q); a.js("q => va(-2.6 + (q % 9) * .3, 16.4, 7.2)", q); avancer(g, 2)
                if rc(a)['mur'] > k: break
            if rc(a)['mur'] > k: break
    verifie(rc(b)['mur'] == cog, f"la roche tient : {rc(b)['mur']} sur {cog}"); avancer(g, 60); essais = 0
    while rc(a)['et'] < 4 and essais < 4: essais += 1; relais(g, b, 2, -.9, -.9); avancer(g, 24)  # DARKMONKEY peut le tenir à ce moment-là
    if rc(a)['et'] < 4: raise AssertionError('le relais rouge ne part pas : ' + str([j.js("() => JSON.stringify([rc(), JEU.P.tete.p.toArray(), JEU.P.terre, !!JEU.P.tenu, C12.X().BN.e])") for j in g]))
    # le tronc, puis l'arène
    avancer(g, 10); relais(g, a, 3, 0, -1.1); jusque(g, "() => rc().et === 5 && rc().cp === 2", 40, 'le relais bleu'); jusque(g, "() => !JEU.N.hote || C12.PRETS.size >= 2", 260, 'les trois visages chargés chez les deux')
    for f, i in enumerate((2, 1, 3)):
        a.js("() => { C12.radio.raz(); C12.HO.mf.length = 0; C12.HO.ml = 0; }"); jusque(g, "() => rc().ph === 1", 160, f'visage {f + 1}'); avancer(g, 8); m = [j.js("() => JEU.G.ch.monstre") for j in g]; verifie(m[0] == m[1] == ['ecorche', 'traqueuse', 'recousu'][f], f'pas le même visage : {m}')
        a.js("() => va(6, -5, 7.2)"); b.js("i => { const p = C12.CC.soc[i].p; prendre12(p, 0, p.z < -15 ? -1.1 : 1.1); }", i); avancer(g, 3); a.js("i => { const s = C12.CC.soc[i].p; CHN.B.p.set(s.x + (s.x > 8 ? -1.5 : 1.5), 6.8, s.z); CHN.B.et = 'rode'; CHN.B.l = []; CHN.B.r = null; }", i); b.js("i => { const p = C12.CC.soc[i].p; E_(p.x, p.y, p.z); }", i); jusque(g, "() => rc().fo === %d" % (f + 1), 30, f'le visage {f + 1} se brise'); b.js("() => va(8, -5, 7.2)")
    a.js("() => { C12.radio.raz(); C12.HO.mf.length = 0; C12.HO.ml = 0; }"); jusque(g, "() => rc().et === 6 && rc().cp === 3", 120, 'dernier point de reprise'); avancer(g, 30)
    toucher12(g, a, 'C12.CC.soc[0].p'); jusque(g, "() => rc().vt === 1", 20, 'la verte'); a.js("() => va(12, -6, 7.2)"); jusque(g, "() => rc().et === 7", 200, 'DARKMONKEY tient Morvan, la pierre tombe'); avancer(g, 16)
    toucher12(g, b, 'C12.CC.pa.position'); jusque(g, "() => rc().by === %d" % bb, 20, "l'invité porte la pierre"); toucher12(g, b, 'C12.SLOT', .3, 1.3); jusque(g, "() => rc().et === 8", 20, "l'anneau s'ouvre")
    jusque(g, "() => JEU.G.ph === 'planque' && JEU.P.zone === 'planque'", 260, 'retour à la planque'); avancer(g, 20); verifie(all(j.js("() => EPI.enEpilogue() && JEU.P.tete.p.z > 15") for j in g), "l'épilogue ne se joue pas chez les deux"); verifie(all(j.js("() => !!(HI.bits() & 1 << 11)") for j in g), 'le chapitre 12 n\'est pas gardé'); jusque(g, "() => !EPI.enEpilogue() && JEU.P.tete.p.z < 4", 260, "fin de l'épilogue"); verifie(not any(j.js("() => VOI.estNoir()") for j in g), "l'écran reste noir"); verifie(all(j.js("() => AU.estEnvers()") == 0 for j in g), 'la carte reste à l\'envers')
    e = [x for j in g for x in j.erreurs]; verifie(not e, f'erreurs : {e[:2]}'); return f'chute rattrapée, {besoin} doublures foudroyées (écart entre écrans {max(ec):.1f} m), roche fendue en {cog} coups, trois visages, pierre posée par l\'invité, épilogue'


def casque12(L):
    """chapitre 12 au casque simulé : un relais et une borne touchés du bout des doigts, la doublure foudroyée, le gong frappé d'un vrai coup, un visage brisé, la pierre d'argent portée jusqu'à l'anneau"""
    j = L.joueur(); j.casque(); j.js(OUTILS); j.js("async () => { window.sim = n => pasx(Math.round(n * 2.4)); J_.phase('c12', { dir: 1, cp: 0 }); }")
    for _ in range(200):
        j.js("() => pasx(4)"); j.page.wait_for_timeout(200)
        if j.js("() => JEU.G.ph === 'chasse' && JEU.G.ch?.e === 'jeu' && !!JEU.G.ch.rc && JEU.P.zone === 'autre'"): break
    else: raise AssertionError('le chapitre ne commence pas au casque')
    j.js(ROUTE12); j.js("""() => { window.pose8 = (x, z, a, y) => { X.yaw = 0; X.t = [0, 1.25, 0]; JEU.teleporter(x, z, a, y); JEU.P.vel.set(0, 0, 0); X.g = [0, 0]; X.d = [0, 0]; X.m = [[-.25, 1.0, -.3], [.25, 1.0, -.3]]; pasx(3); };
      window.doigt = (p, n = 10) => { for (let i = 0; i < n; i++) { mainA(1, p); pasx(1); } X.m[1] = [.25, 1.0, -.3]; pasx(2); }; pasx(80); }""")
    etat = lambda: rc(j)
    def attendre(cond, n, quoi, pas=18):
        for _ in range(n):
            if j.js(cond): return
            j.js("n => pasx(n)", pas); j.page.wait_for_timeout(20)
        raise AssertionError('jamais atteint au casque : ' + quoi)
    # le relais vert, sans serrer la main
    j.js("() => { const p = relais12(0); pose8(p.x, p.z + .72, 0, p.y + .3); pasx(6); doigt(p); }"); attendre("() => rc().et === 2 && AU.estEnvers() === 1", 20, 'le relais touché retourne la carte'); j.js("() => pasx(60)")
    # une borne, puis trois pas de côté : la doublure prend la foudre à ma place
    j.js("() => { rc().dou = 1; const p = C12.CC.bor[2].p; pose8(p.x + .1, p.z + 3.2, 0, p.y + .3); pasx(230); pose8(p.x + .05, p.z + .62, 0, p.y + .3); pasx(20); doigt(p, 14); }"); verifie(j.js("() => !!C12.HO.bo[2]"), 'la borne ne répond pas à la main'); j.js("() => { const p = C12.CC.bor[2].p; pose8(p.x - 2.2, p.z + 2.4, 0, p.y + .3); }"); attendre("() => rc().nd >= 1", 40, 'la doublure foudroyée')
    # le gong : une main posée ne suffit pas, un vrai coup le fait sonner
    j.js("() => { C12.passer(3, 1); pasx(260); const p = C12.CC.gong.c; pose8(p.x - .42, p.z - .52, -Math.PI * .75, p.y + .1); pasx(6); for (let i = 0; i < 30; i++) { mainA(1, p); pasx(1); } }"); lent = j.js("() => C12.HO.gong > 0"); j.js("() => { X.m[1] = [.2, 1.1, -.1]; pasx(12); const p = C12.CC.gong.c, V = JEU.V; for (let i = 0; i < 12; i++) { const t = JEU.P.tete.p; mainA(1, V(t.x + (p.x - t.x) * i / 9, p.y, t.z + (p.z - t.z) * i / 9)); pasx(1); } }"); verifie(j.js("() => C12.HO.gong > 0"), 'le gong ne sonne pas sous le coup')
    # la roche cédée, la rouge, puis la bleue
    j.js("() => { rc().mur = C12.D().cog; C12.X().absent(); C12.HO.vu.dk = 1; pasx(90); const p = relais12(2); pose8(p.x - .5, p.z - .55, -Math.PI * .75, p.y + .2); pasx(6); doigt(p); }"); attendre("() => rc().et === 4", 20, 'la pierre rouge touchée'); j.js("() => { pasx(60); const p = relais12(3); pose8(p.x, p.z - .72, Math.PI, p.y + .3); pasx(6); doigt(p); }"); attendre("() => rc().et === 5", 20, 'la pierre bleue touchée')
    # un visage, brisé à la main
    j.js("() => { JEU.P.protege = J_.temps + 999; }"); attendre("() => !!C12.FA.foOk", 200, 'les visages chargés', 6); j.js("() => { C12.radio.raz(); C12.HO.mf.length = 0; C12.HO.ml = 0; C12.HO.tP = 3; }"); attendre("() => rc().ph === 1", 120, 'le premier visage')
    j.js("() => { const s = C12.CC.soc[2].p; pose8(s.x, s.z + .7, 0, s.y + .3); pasx(6); CHN.B.p.set(s.x + 1.7, 6.8, s.z - 1.2); CHN.B.et = 'rode'; CHN.B.l = []; CHN.B.r = null; doigt(s, 8); }"); verifie(etat()['fo'] == 1, f'le visage ne se brise pas : {etat()}')
    # la pierre d'argent, prise au grip et posée dans l'anneau
    j.js("() => { const r = rc(); r.fo = 3; C12.passer(6); pasx(30); r.vt = 2; C12.HO.s = ''; C12.passer(7); pasx(40); const p = C12.CC.pa.position; pose8(p.x, p.z + .62, 0, p.y + .3); pasx(6); for (let i = 0; i < 6; i++) { mainA(1, C12.CC.pa.position); pasx(1); } X.g[1] = 1; for (let i = 0; i < 8; i++) { mainA(1, C12.CC.pa.position); pasx(1); } X.g[1] = 0; pasx(4); }"); verifie(etat()['by'] == 0, f"la pierre d'argent ne se prend pas : {etat()}")
    j.js("() => { const p = C12.SLOT; pose8(p.x + .1, p.z + .72, 0, p.y + .6); pasx(70); doigt(p, 14); }"); attendre("() => rc()?.et === 8", 20, "l'anneau s'ouvre"); attendre("() => JEU.G.ph === 'planque'", 160, 'retour à la planque')
    verifie(not j.erreurs, f'erreurs : {j.erreurs[:2]}'); return f"relais, borne et pierres du bout des doigts, doublure foudroyée, gong {'sonné même en douceur' if lent else 'frappé d un vrai coup'}, pierre posée"


def renfort(L):
    """un ami arrive en plein chapitre : son écran s'allume et il est au bon endroit, à l'endroit comme à l'envers"""
    a = L.groupe(1)[0]; lancer([a], 12, 'autre'); a.js(ROUTE12); a.js("() => { C12.passer(2, 0); sim(30); }"); b = L.arrivant(); b.page.click('#ec'); b.arreter(); g = [a, b]; b.js(OUTILS)
    for _ in range(220):
        avancer(g, 3); b.page.wait_for_timeout(120)
        if b.js("() => JEU.P.zone === 'autre' && JEU.G.ch?.e === 'jeu' && !!JEU.G.ch.rc"): break
    else: raise AssertionError("l'ami n'arrive jamais")
    b.js(ROUTE12); avancer(g, 30); e = json.loads(b.js("() => JSON.stringify({ noir: VOI.estNoir(), env: AU.estEnvers(), p: JEU.P.tete.p.toArray(), et: rc().et })")); verifie(not e['noir'], "son écran reste noir"); verifie(e['env'] == 1 and abs(e['p'][0] + 20.5) < 3 and e['p'][1] > 5, f'mauvais endroit : {e}'); e = a.erreurs + b.erreurs; verifie(not e, f'erreurs : {e[:2]}'); return "écran allumé, à sa place dans la carte retournée"
