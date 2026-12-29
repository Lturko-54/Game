"""Le vestiaire, et les monstres qu'un joueur incarne : chacun son corps, son atout, et tout le monde voit pareil."""
import math
from commun import *

LIBRE = """async () => { const M = await import('./monde.js'), N = await import('./nav.js'), V = JEU.V, g = N.nav('couloirs'), l = []; let s = 7; const al = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let e = 0; e < 20000 && l.length < 24; e++) { const k = al() * g.t.length | 0; if (g.t[k] !== 1) continue; const o = V(); N.centre(g, k, o); if (o.y > 1.5 || Math.abs(M.appui(o.x, 1, o.z)) > .06) continue; const n = JEU.NIVEAUX.couloirs.lumiere(o.x, o.z), li = n.r + n.g + n.b;
    for (let q = 0; q < 8; q++) { const t = q * Math.PI / 4, d = V(Math.sin(t), 0, Math.cos(t)), p = o.clone().setY(1), c = V(-d.z, 0, d.x); if ([.4, .7, 1].some(y => M.rayon(p.clone().setY(y), d, 9) < 8) || [.7, -.7].some(w => M.rayon(p.clone().addScaledVector(c, w), d, 9) < 8 || M.distance(p.x + c.x * w, 1, p.z + c.z * w) < .3)) continue; if ([1.1, 3, 6, 7.2].some(L => Math.abs(M.appui(o.x + d.x * L, 1, o.z + d.z * L)) > .08)) continue; l.push([li, o.x, o.z, t, c.x, c.z]); } }
  l.sort((a, b) => b[0] - a[0]); return l[0]; }"""
PRET = "() => JEU.P.zone === 'couloirs' && ['pret', 'jeu'].includes(JEU.G.ch?.e)"


def verifie(ok, texte):
    if not ok: raise AssertionError(texte)


def sain(*js):
    for i, j in enumerate(js): verifie(not j.erreurs, f'erreurs chez le joueur {i} : {j.erreurs[:3]}')


def traque(g, jeu, monstre, mon, qui=1):
    """lance le jeu ; le joueur qui est le monstre, tout de suite"""
    g[qui].js("m => { JEU.OPT.mon = m; }", mon); avancer(g, 40)
    g[0].js("j => { const c = JEU.choix(); c.jeu = j; c.niveau = 'couloirs'; JEU.hote({ k: 'lancer' }); }", jeu); jusque(g, PRET, 200, 'tout le monde est dans la Backroom')
    g[0].js("i => { const C = JEU.G.ch; C.m = [i]; for (const k of [0, ...JEU.autres.keys()]) C.vies[k] = C.jeu === 'monstre' ? 1 : 99; C.t = .2; }", qui); jusque(g, f"() => JEU.G.ch?.e === 'jeu' && JEU.G.ch.m.length === 1 && JEU.G.ch.m[0] === {qui}", 60, 'le monstre est désigné'); g[qui].js("() => { JEU.G.gele = 0; JEU.G.etourdi = 0; }")


def poser(j, Q, L, vers=0, cote=0):
    """à L mètres du début du couloir ; vers 0 : regarde le fond, 1 : regarde le début"""
    t = Q[3]; j.js("([x, z, a]) => { JEU.P.vel.set(0, 0, 0); JEU.teleporter(x, z, a, 1.4); JEU.vue(a, -.05); }", [Q[1] + math.sin(t) * L + Q[4] * cote, Q[2] + math.cos(t) * L + Q[5] * cote, t if vers else t + math.pi])


def clic(j, g, n=1): j.js("() => { JEU.H[1].tir = true; }"); avancer(g, n, 1); j.js("() => { JEU.H[1].tir = false; }"); avancer(g, 2)


def attendre(g, qui, condition, essais, quoi):
    """tout le monde avance ; on attend que ce soit vrai chez ceux de la liste qui"""
    for _ in range(essais):
        if all(j.js(condition) for j in qui): return
        avancer(g, 2); g[0].page.wait_for_timeout(60)
    raise AssertionError('jamais atteint : ' + quoi)


def vestiaire(L):
    """le mur des skins : chaque carte porte le bon personnage, les anciens numéros retrouvent leur skin, le monstre choisi est retenu"""
    L.neuf(); j = L.joueur(avant=lambda p: p.add_init_script("if (!localStorage.getItem('vu')) { localStorage.setItem('vu', 1); const k = Object.keys(localStorage).find(k => /reglages|canopee|hm/i.test(k)); }")); j.seul()
    jusque([j], "() => JEU.G.ph === 'planque' && JEU.P.zone === 'planque'", quoi='la planque'); j.js("async () => { window.PQ = await import('./planque.js'); window.SK = await import('./skins.js'); }"); j.page.wait_for_function("() => PQ.boutonsP.filter(b => b.k === 'skin' || b.k === 'mon').length === 24", timeout=60000)
    r = j.js("""() => { const l = []; const E_ = PQ.boutonsP.find(b => b.k === 'essayer'); for (const b of PQ.boutonsP.filter(b => b.k === 'skin' || b.k === 'mon')) { PQ.presserPlanque(b); if (b.k === 'skin') { PQ.presserPlanque(E_); if (JEU.OPT.skin !== b.v) PQ.presserPlanque(E_); } sim(1); l.push(b.k === 'skin' ? JEU.OPT.skin === b.v && JEU.OPT.sk === SK.SKINS[b.v].id : JEU.OPT.mon === b.v); } return [l.length, l.every(Boolean), SK.NSK, new Set(SK.SKINS.map(s => s.id)).size, SK.SKINS.length]; }"""); verifie(r == [24, True, 20, 24, 24], f'cartes : {r}')
    n = j.js("() => ['broussard', 'mousse', 'cosmo'].filter(i => SK.SKINS.some(s => s.id === i))"); verifie(not n, f'skins supprimés encore là : {n}')
    a = j.js("() => SK.ANCIENS.map(i => SK.indexSkin(i))"); verifie(a[1] == 2 and a[5] == 18 and a[7] == 19 and a[2] == a[3] == a[4] == 0, f'anciens numéros : {a}')
    # le double sur l'estrade montre le monstre choisi, puis revient au singe
    j.js("() => { PQ.presserPlanque(PQ.boutonsP.find(b => b.k === 'mon' && b.v === 'recousu')); }"); avancer([j], 10); j.page.wait_for_timeout(1500); avancer([j], 10); sain(j); return '20 skins et 4 monstres, chaque carte à sa place'


def incarne(L):
    """La Chasse et Contagion : les quatre monstres, vus pareil par les autres ; liane, décharge, vitesse, prise, membre arraché"""
    L.neuf(); g = L.groupe(3); a, b, c = g; jusque(g, "() => JEU.autres.size === 2", quoi='les trois se voient'); a.js("() => { JEU.OPT.skin = 9; }"); c.js("() => { JEU.OPT.skin = 13; }"); dit = []; Q = None; K = {'gorille': (20, 1.24), 'ecorche': (21, 1.18), 'traqueuse': (22, 1.14), 'recousu': (23, 1.2)}; vit = {}
    for m, (sk, ech) in K.items():
        traque(g, 'monstre', None, m); Q = Q or a.js(LIBRE); poser(a, Q, 0); poser(c, Q, .4, cote=.65); poser(b, Q, 6, 1); avancer(g, 30); b.page.wait_for_timeout(600); avancer(g, 8)
        v = [q.js("() => { const s = JEU.autres.get(1).s; return [s.skin, s.ech]; }") for q in (a, c)]; verifie(v == [[sk, ech]] * 2, f'{m} vu par les autres : {v}'); h = [q.js("async () => (await import('./tetes.js')).tetesVues()") for q in g]; verifie(h == [[m], [], [m]], f'{m} : sa vraie tête, vue par les autres et pas par lui : {h}'); verifie(b.js("() => JEU.moi().skin") == sk, f'{m} : son propre corps'); oe = b.js("() => JEU.P.tete.p.y"); verifie(.9 < oe < 1.1, f'{m} : ses yeux à {oe:.2f} m')
        m == 'traqueuse' and (poser(b, Q, 6, 1), clic(b, g))
        x = b.js("() => { JEU.K.KeyW = true; const p = JEU.P.tete.p.clone(); sim(24); JEU.K.KeyW = false; const d = Math.hypot(JEU.P.tete.p.x - p.x, JEU.P.tete.p.z - p.z); sim(20); return d; }"); vit[m] = x; poser(b, Q, 6, 1); avancer(g, 10)
        if m == 'ecorche':
            clic(b, g); attendre(g, [a], "() => !!JEU.P.tenu", 30, 'la liane ligote la proie'); d = a.js("() => JEU.P.tete.p.distanceTo(JEU.autres.get(1).tete.p)"); verifie(d < 1.9, f'liane : la proie reste à {d:.2f} m'); verifie(a.js("() => JEU.P.tenu.ral") == .7, 'ligoté : se libérer doit être plus long'); dit.append(f'liane {d:.1f} m')
        if m == 'gorille':
            poser(b, Q, 6, 1); avancer(g, 6); clic(b, g); avancer(g, 6); r = [q.js("async () => (await import('./incarne.js')).echoVu()") for q in g]; verifie(r[0][0] == 2 and r[1][0] == 2 and r[2][0] == 2, f'silhouettes {r}'); verifie(r[1][1] < 60 and r[1][1] > 50, f'recharge {r}'); avancer(g, 100); r2 = [q.js("async () => (await import('./incarne.js')).echoVu()") for q in g]; verifie([i[0] for i in r2] == [0, 0, 0], f'elles disparaissent {r2}'); dit.append('écho : vraies silhouettes des deux côtés')
        if m == 'recousu':
            clic(b, g); attendre(g, [a, c], "() => JEU.P.chocT > 0", 30, 'la décharge touche les deux proies'); dit.append('décharge : 2 proies')
            poser(b, Q, 5, 1); poser(c, Q, 7.7, 1); b.js("async () => { const I = await import('./incarne.js'); I.oublierPouvoirs(); }"); [q.js("async () => { (await import('./incarne.js')).oublierPouvoirs(); JEU.P.chocT = 0; }") for q in (a, c)]; avancer(g, 12); clic(b, g); avancer(g, 14); r = [q.js("() => JEU.P.chocT > 0") for q in (a, c)]; verifie(r == [True, False], f'décharge : devant {r[0]}, derrière lui {r[1]}')
        if m != 'ecorche':
            poser(b, Q, 1.1, 1); poser(c, Q, 3.5, cote=.65); avancer(g, 10); clic(b, g); attendre(g, [a], "() => !!JEU.P.tenu", 20, f'{m} attrape à la main')
        if m in ('ecorche', 'traqueuse'):   # vise un bras, garde le clic
            a.js("() => { JEU.P.tenu.eff = 0; }"); b.js("() => { const a = JEU.autres.get(0), t = JEU.P.tete.p, q = a.s.ep[1], d = q.clone().sub(t); JEU.vue(Math.atan2(-d.x, -d.z), Math.atan2(d.y, Math.hypot(d.x, d.z))); sim(2); JEU.H[1].tir = true; }"); avancer(g, 14); b.js("() => { JEU.H[1].tir = false; }"); avancer(g, 6)
            r = [a.js("() => JEU.P.perdu"), b.js("() => JEU.autres.get(0).perdu"), c.js("() => JEU.autres.get(0).perdu")]; verifie(r[0] and r[0] == r[1] == r[2], f'{m} : membre arraché {r}'); dit.append(f'{m} : membre {r[0]}')
        for q in g: q.js("() => JEU.phase; 0")
        a.js("() => JEU.phase('planque')"); jusque(g, "() => JEU.P.zone === 'planque'", 100, 'retour à la planque'); avancer(g, 16); sain(*g)
    r = vit['traqueuse'] / vit['gorille']; verifie(1.2 < r < 1.42, f'vitesse de MORDÉLIA : {r:.2f}'); dit.append(f'MORDÉLIA x{r:.2f}')
    # Contagion : l'attrapé devient le monstre qu'il a choisi, lui
    a.js("() => { JEU.OPT.mon = 'traqueuse'; }"); traque(g, 'contagion', None, 'recousu'); poser(a, Q, 0); poser(b, Q, 1.1, 1); poser(c, Q, 5, cote=.6); avancer(g, 12); clic(b, g); attendre(g, [a], "() => !!JEU.P.tenu", 20, 'contagion : attrapé'); a.js("() => JEU.hote({ k: 'cprise', a: 0 })"); b.js("() => JEU.hote({ k: 'carr', a: 0, os: 0 })"); avancer(g, 6); b.js("() => JEU.hote({ k: 'carr', a: 0, os: 1 })"); avancer(g, 6); b.js("() => JEU.hote({ k: 'carr', a: 0, os: 2 })")
    jusque(g, "() => JEU.G.ch?.m.includes(0)", 80, 'il devient monstre à son tour'); attendre(g, [a], "() => !JEU.P.mortCh && !JEU.P.terre", 100, 'il se relève'); avancer(g, 20); r = [b.js("() => JEU.autres.get(0).s.skin"), c.js("() => JEU.autres.get(0).s.skin"), a.js("() => JEU.moi().skin")]; verifie(r == [22, 22, 22], f'contagion : son monstre à lui {r}'); sain(*g); return ', '.join(dit) + ', contagion : chacun son monstre'


def casqueincarne(L):
    """au casque : la main serre la proie, l'autre arrache ; la gâchette lance la liane"""
    L.neuf(); a = L.joueur(); a.page.click('#cr'); a.page.wait_for_function("/<b>[A-Z]{4}</.test(document.getElementById('et').innerHTML)", timeout=90000); L.code = re.search(r'<b>([A-Z]{4})<', a.page.inner_html('#et'))[1]; b = L.arrivant(); a.page.click('#ec'); a.arreter(); b.casque(seul=False); b.js("() => { window.sim = n => pasx(Math.round(n * 2.4)); }"); g = [a, b]; avancer(g, 25); dit = []
    for m in ('ecorche', 'gorille'):
        traque(g, 'monstre', None, m); Q = a.js(LIBRE); poser(a, Q, 0); t = Q[3]; b.js("([x, z, a]) => { JEU.teleporter(x, z, a); X.t = [0, 1.3, 0]; X.m = [[-.25, 1.0, -.3], [.25, 1.0, -.3]]; X.g = [0, 0]; pasx(30); }", [Q[1] + math.sin(t) * (5 if m == 'ecorche' else 1.0), Q[2] + math.cos(t) * (5 if m == 'ecorche' else 1.0), t]); avancer(g, 20)
        d = b.js("() => { const a = JEU.autres.get(0).tete.p, t = JEU.P.tete.p, f = JEU.V(0, 0, -1).applyQuaternion(JEU.P.tete.q); return [a.distanceTo(t), f.dot(a.clone().sub(t).normalize()), t.y]; }")
        if m == 'ecorche':
            r = b.js("""() => { const J = JEU, V = J.V, a = J.autres.get(0).tete.p, h = J.H[1], Q = J.P.tete.q.constructor, d = a.clone().sub(h.ext); d.y -= .15; d.normalize(); const q = new Q().setFromUnitVectors(V(0, -.119, -.993).normalize(), d), ri = J.rig.quaternion.clone().invert(); ri.multiply(q); X.q[1] = [ri.x, ri.y, ri.z, ri.w]; pasx(6); return V(0, -.12, -1).applyQuaternion(h.q).normalize().dot(a.clone().sub(h.ext).normalize()); }"""); verifie(r > .97, f'la main vise la proie : {r:.2f}')
            b.js("() => { X.d[1] = 1; pasx(4); X.d[1] = 0; }"); attendre(g, [a], "() => !!JEU.P.tenu", 40, 'au casque : la liane ligote'); b.js("() => { X.g[1] = 1; pasx(6); }"); avancer(g, 20); verifie(a.js("() => !!JEU.P.tenu"), 'main refermée : la proie reste'); b.js("() => { X.g[1] = 0; pasx(20); }"); avancer(g, 6); verifie(not a.js("() => !!JEU.P.tenu"), 'main ouverte : la proie tombe'); dit.append('liane, main refermée puis ouverte')
        else:
            b.js("""() => { const a = JEU.autres.get(0).tete.p.clone(); a.y -= .2; mainA(0, a); pasx(4); X.g[0] = 1; pasx(3); }"""); attendre(g, [a], "() => !!JEU.P.tenu", 20, 'au casque : la main serre'); avancer(g, 8)
            b.js("""() => { const s = JEU.autres.get(0).s, V = JEU.V, m = V().setFromMatrixPosition(s.M[6]); mainA(1, m); pasx(6); X.g[1] = 1; pasx(4); window.T0 = m; }"""); avancer(g, 3)
            for i in range(8): b.js("i => { const f = JEU.P.tete.p.clone().sub(T0).setY(0).normalize(), c = JEU.V(-f.z, 0, f.x); mainA(1, T0.clone().addScaledVector(c, .08 * (i + 1)).addScaledVector(JEU.V(0, 1, 0), .02 * i)); pasx(3); }", i); avancer([a], 1)
            avancer(g, 8); r = a.js("() => JEU.P.perdu"); verifie(r, f'au casque : rien ne cède ({r})'); dit.append(f'membre {r}')
            y = b.js("() => { X.g = [0, 0]; pasx(30); return JEU.P.tete.p.y; }"); dit.append(f'yeux à {y:.2f} m')
        a.js("() => JEU.phase('planque')"); jusque(g, "() => JEU.P.zone === 'planque'", 100, 'retour'); avancer(g, 16); sain(*g)
    return ', '.join(dit)


def bureau(L):
    """le bureau de la planque : code, vérification avant de quitter, groupe complet, portraits, liste à trois puis à deux"""
    L.neuf(); g = L.groupe(2); a, b = g; jusque(g, "() => JEU.autres.size === 1", quoi='les deux se voient'); c = L.joueur().seul(); tous = [a, b, c]
    for j in tous: j.js("async () => { window.PQ = await import('./planque.js'); window.appuie = (k, v) => PQ.presserPlanque(PQ.boutonsP.find(b => b.k === k && (v === undefined || b.v === v))); window.tape = s => { appuie('eff'); for (const l of s) appuie('let', l); }; }")
    jusque([c], "() => JEU.G.ph === 'planque'", quoi='la planque'); code = a.js("() => JEU.N.code"); ecran = "() => PQ.boutonsP.find(b => b.k === 'monGroupe').etat()"
    a.js("() => { JEU.OPT.skin = 18; }"); avancer(g, 20); verifie('"s":18' in b.js(ecran), 'le skin de l\'ami'); verifie('"chef":1' in b.js(ecran), 'le chef')
    # mauvais code : on confirme, on vérifie, on garde son groupe
    b.js("() => { tape('ZZZZ'); appuie('rejoindre'); }"); avancer(g, 4); verifie(b.js("() => PQ.aConfirmer('rejoindre')") == 1, 'demande de confirmation'); verifie(b.js("() => JEU.N.code") == code, 'encore dans son groupe')
    b.js("() => appuie('rejoindre')"); attendre(g, [b], "() => /Aucun groupe/.test(JEU.G.co?.t || '')", 60, 'le code n\'existe pas'); avancer(g, 6); verifie(b.js("() => JEU.N.code") == code and a.js("() => JEU.autres.size") == 1, 'le mauvais code ne fait pas perdre le groupe')
    # un groupe complet, puis une place : il change de groupe
    c.js("() => { appuie('creer'); }"); attendre(tous, [c], "() => !JEU.N.seul && JEU.N.code.length === 4", 80, 'il crée son groupe'); autre = c.js("() => { JEU.N.max = 1; return JEU.N.code; }"); b.js("s => { tape(s); appuie('rejoindre'); appuie('rejoindre'); }", autre); attendre(tous, [b], "() => /complet/.test(JEU.G.co?.t || '')", 60, 'groupe complet'); avancer(tous, 6)
    verifie(b.js("() => JEU.N.code") == code and c.js("() => JEU.autres.size") == 0, 'groupe complet : rien ne change, et personne n\'est entré'); c.js("() => { JEU.N.max = 4; }"); b.js("() => { appuie('rejoindre'); appuie('rejoindre'); }"); attendre(tous, [b, c], "() => JEU.autres.size === 1", 90, 'il change de groupe'); verifie(b.js("() => JEU.N.code") == autre, 'le nouveau groupe'); avancer(tous, 30); verifie(a.js("() => JEU.autres.size") == 0, 'l\'ancien groupe l\'a vu partir'); sain(*tous); return 'mauvais code et groupe complet : il garde son groupe, puis il en change'
