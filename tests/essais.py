"""Essais de non-régression de Hard Monkey.

    pip install playwright && playwright install chromium
    python3 tests/essais.py                 tout
    python3 tests/essais.py decoupe quatre  seulement ceux-là
    python3 tests/essais.py --en-ligne      sur le jeu publié

Chaque essai s'arrête avec une explication si quelque chose a changé. Le faux casque vérifie les règles et les gestes,
jamais la fluidité d'un vrai Quest : pour ça, il faut le rapport technique d'un vrai casque.
"""
import json, re, sys, time, traceback
from commun import RACINE, Labo, avancer, dedans, jusque
from bloc import bloc, casquebloc
from appareil import veille, gardien
from incarne import vestiaire, incarne, casqueincarne, bureau
from corrections import pause, corrections
from decor import stand, ballons, impacts
from canopee import casquechute, chapitres, canopee, canopee2, casquecanopee, treuil, casquetreuil, casquenage
from laboratoire import laboratoire, casquelabo, casquelevier, labo2, rondes, relief
from terminal import terminal, cartesterminal, casqueterminal, casquecoude
from histoire import chap8, casque8, chap9, casque9, chap10, casque10, chap11, casque11, mixte11, chap12, casque12, renfort

EN_LIGNE = 'https://lturko-54.github.io/Game/canopee/index.html'


def verifie(ok, texte):
    if not ok: raise AssertionError(texte)


def sain(*joueurs):
    for i, j in enumerate(joueurs): verifie(not j.erreurs, f'erreur chez le joueur {i + 1} : {j.erreurs[:2]}')


def demarrage(L):
    """la page se lance sans erreur et tous les modules portent le même numéro"""
    j = L.joueur(); mods = j.js("() => performance.getEntriesByType('resource').map(r => new URL(r.name)).filter(u => /canopee\\/[\\w]+\\.js$/.test(u.pathname)).map(u => u.pathname.split('/').pop() + u.search)")
    nums = {m.split('?b=')[1] if '?b=' in m else 'sans numéro' for m in mods}; verifie(len(mods) > 40 and len(nums) == 1 and 'sans numéro' not in nums, f'modules de versions mélangées : {nums}')
    j.page.click('#so'); j.page.click('#ec'); j.page.wait_for_timeout(4000); n = j.js("() => JEU.R.info.render.frame"); j.page.wait_for_timeout(2500); verifie(j.js("() => JEU.R.info.render.frame") > n + 3, "la boucle du jeu ne tourne pas")
    v = j.js("async () => (await (await fetch('version.json')).json()).b"); verifie({v} == nums, f'version.json dit {v}, les modules {nums}'); sain(j); return f'{len(mods)} modules, version {v}'


def cartes(L):
    """chaque carte se charge et on y tient debout"""
    j = L.joueur().seul(); r = []
    for z in ('couloirs', 'ecole', 'complexe', 'epave', 'jungle', 'arene', 'labo', 'planque'):
        j.js("async z => { if (['couloirs', 'ecole', 'complexe'].includes(z)) await (await import('./niveau.js')).chargerNiveau(z, JEU.S); if (z === 'epave') await (await import('./chap7.js')).preparer(); JEU.allerZone(z); }", z); j.js("() => { sim(60); JEU.rendu(); }")
        p = j.js("() => JEU.P.tete.p.toArray()"); verifie(all(abs(v) < 400 for v in p) and p[1] > -3, f'{z} : le joueur est en {p}'); r.append((z, j.js("() => JEU.R.info.memory.textures")))
    sain(j); return ', '.join(f'{z} {n} textures' for z, n in r)


def deplacement(L):
    """plus les bras poussent vite, plus on va vite ; les mains posées ne font pas bouger"""
    j = L.joueur(); j.casque(); lent, vite = (j.js("T => poussee(T)", t) for t in (.6, .2))
    verifie(1 < lent['vitesse'] < 3.2, f"poussée lente : {lent}"); verifie(vite['vitesse'] > lent['vitesse'] * 1.8 and vite['distance'] > lent['distance'] * 2, f'lente {lent}, vive {vite}')
    d = j.js("""() => { const J = JEU; J.teleporter(-4.6, -3, -1.57); X.m = [[-.25, 1.05, -.2], [.25, 1.05, -.2]]; pasx(40); const b = 1.25 - (J.P.tete.p.y - .02) / 1.18, a = J.P.tete.p.clone(); for (let i = 0; i < 200; i++) { const t = () => Math.sin(i * 2.3) * .002; X.m = [[-.25 + t(), b - .01 + t(), -.25], [.25 + t(), b - .01 - t(), -.25]]; pasx(1); } return J.P.tete.p.distanceTo(a); }""")
    verifie(d < .12, f'mains posées : dérive de {d:.2f} m'); sain(j); return f"poussée lente {lent['vitesse']:.1f} m/s, vive {vite['vitesse']:.1f} m/s, mains posées {d * 100:.0f} cm"


def arme(L):
    """une arme se prend, se lance en ouvrant la main, et se rattrape en l'air"""
    j = L.joueur(); j.casque(); r = j.js("""() => { const J = JEU, V = J.V, o = J.armes().find(o => o.a === 'machette'), h = J.H[1], t = J.P.tete.p, r = {}; mainA(1, V(t.x + .3, t.y - .3, t.z - .4)); pasx(5); J.enMain(h, o); X.g[1] = 1; pasx(8); r.tenue = o.et;
      for (let i = 0; i < 8; i++) { mainA(1, V(t.x + .3, t.y - .3 + .035 * i, t.z - .4)); pasx(1); } X.g[1] = 0; pasx(4); r.lancee = o.et; r.v = o.v.length(); for (let i = 0; i < 30 && o.v.y > 0; i++) pasx(1); mainA(1, o.p.clone().add(V(0, .02, 0))); pasx(1); X.g[1] = 1; pasx(4); r.rattrapee = o.et; r.main = h.objet?.a || null;
      X.g[1] = 0; pasx(3); mainA(1, V(t.x + .3, t.y - .2, t.z - .3)); pasx(260); r.sol = o.et; r.y = o.p.y; return r; }""")
    verifie(r['tenue'] == 'main' and r['lancee'] == 'libre' and r['v'] > .8, f'lancer : {r}'); verifie(r['rattrapee'] == 'main' and r['main'] == 'machette', f'rattraper : {r}'); verifie(r['sol'] == 'libre' and r['y'] < 1.2, f'elle ne retombe pas : {r}'); sain(j); return f"lancée à {r['v']:.1f} m/s, rattrapée, posée au sol"


def fusils(L):
    """chacun son rôle : le pistolet baisse avec la distance, la carabine non ; à deux mains elle est précise, traverse, et frappe plus fort un géant"""
    j = L.joueur(); j.casque(); j.attendre_sandbox(); r = j.js("""async () => { const J = JEU, V = J.V, M = await import('./monde.js'), h = J.H[1], lib = [];
      /* une ligne droite de 27 mètres, à hauteur d'épaule */ M.aller('bac'); let li = null; for (let x = -70; x < -16 && !li; x += 3) for (let z = -18; z < 19 && !li; z += 3) for (let k = 0; k < 16 && !li; k++) { const a = k * Math.PI / 8, d = V(-Math.sin(a), 0, -Math.cos(a)), p = V(x, 1.2, z); if (M.distance(x, 1.2, z) > .8 && M.appui(x, 1.2, z) < .1 && M.rayon(p, d, 29) > 28) li = { x, z, a, d }; }
      if (!li) return { erreur: 'pas de ligne droite' }; const r = { ligne: [li.x, li.z, +li.a.toFixed(2)] };
      const tir = (a, d, deux, s = 1, n = 1, fois = 1) => { for (const k of [...J.ZJ.keys()]) J.ZJ.delete(k); X.g = [0, 0]; X.d = [0, 0]; X.yaw = 0; X.t = [0, 1.25, 0]; J.teleporter(li.x, li.z, li.a, 1.25); J.P.vel.set(0, 0, 0); pasx(4); const o = J.armes().find(o => o.a === a); if (!o) return 'absente'; const t = J.P.tete.p.clone(), y = 1.2, l = [];
        for (let i = 0; i < n; i++) { const c = V(li.x, 0, li.z).addScaledVector(li.d, d + i * 1.1), av = new Set(J.ZJ.keys()); J.creerZ('marcheur', c.x, 0, c.z, 0, J.ZJ); const q = [...J.ZJ.values()].find(z => !av.has(z.id)); q.zone = 'bac'; q.vit = 0; q.et = 'm'; q.s = s; q.yaw = li.a + Math.PI; q.surCoup = (z, os, dg) => { l.push([i, +dg.toFixed(2)]); }; q.maj = 0; }
        mainA(1, t.clone().addScaledVector(li.d, .35).setY(y)); pasx(2); J.enMain(h, o); X.g[1] = 1; const but = V(li.x, y, li.z).addScaledVector(li.d, d); for (let i = 0; i < 6; i++) { mainA(1, t.clone().addScaledVector(li.d, .35).setY(y)); viser(1, but); pasx(1); }
        if (deux) { const p = V(0, .015, -.36).applyQuaternion(o.q).add(o.p); for (let i = 0; i < 6; i++) { mainA(0, p); pasx(1); } X.g[0] = 1; for (let i = 0; i < 8; i++) { mainA(0, p); viser(1, but); pasx(1); } }
        const g2 = !!o.g2; let e = 0; for (let f = 0; f < fois; f++) { o.char = 5; h.cad = 0; for (const z of J.ZJ.values()) { const i = [...J.ZJ.values()].indexOf(z), c = V(li.x, 0, li.z).addScaledVector(li.d, d + i * 1.1); z.x = c.x; z.z = c.z; z.y = 0; } X.d[1] = 1; pasx(2); X.d[1] = 0; pasx(3); } return { g2, l, cad: +h.cad.toFixed(2) }; };
      r.pp = tir('pistolet', 4, 0); r.pl = tir('pistolet', 22, 0, 1, 1, 14); r.cp = tir('carabine', 4, 1); r.cl = tir('carabine', 22, 1); r.file = tir('carabine', 4, 1, 1, 3, 5); r.geant = tir('carabine', 5, 1, 1.5); r.une = tir('carabine', 4, 0); return r; }""")
    verifie('erreur' not in r, r); d = lambda k: max([x[1] for x in r[k]['l']] or [0]) if isinstance(r[k], dict) else 0
    verifie(d('pp') > 1.4 * max(d('pl'), .01), f'le pistolet ne baisse pas avec la distance : {r}'); verifie(r['cp']['g2'] and d('cl') >= .99 * d('cp') > 0, f'la carabine baisse avec la distance, ou ne se tient pas à deux mains : {r}'); verifie(len({x[0] for x in r['file']['l']}) >= 2, f'elle ne traverse pas : {r}'); verifie(d('geant') > 1.5 * d('cp'), f'elle ne fait pas plus mal à un géant : {r}'); verifie(r['une']['cad'] > r['cp']['cad'] * 1.2, f'une seule main ne coûte rien : {r}'); sain(j)
    return f"pistolet {d('pp')} de près, {d('pl')} à 22 m ; carabine {d('cp')} de près, {d('cl')} à 22 m, {d('geant')} sur un géant, elle traverse"


def decoupe(L):
    """un coup de hache franc tranche le bras, un coup mou ne le tranche pas"""
    j = L.joueur(); j.casque(); j.attendre_sandbox()
    def coup(n):
        verifie(any(j.js("() => pose(1.0)") for _ in range(4)), 'pas de mannequin'); return j.js("""n => { const V = JEU.V, bras = () => Z.pv[8] + Z.pv[9] + Z.pv[10], a = bras(); coup('hache', cible(9), V(0, .15, -1), V(0, -1, -.2), n); return { coupe: Z.cou, touche: bras() < a - .01 }; }""", n)
    # le mannequin bouge les bras : un coup dans le vide, ou qui tombe sur le torse, ne compte pas, on recommence
    franc = next((c for c in (coup(16) for _ in range(14)) if c['touche']), None); verifie(franc, 'quatorze coups dans le vide'); verifie(franc['coupe'], f"le coup franc touche sans couper : {franc}")
    mous = [coup(120) for _ in range(3)]; verifie(not any(c['coupe'] for c in mous), f"un coup mou coupe : {mous}"); sain(j); return f"franc : os {[i for i in range(18) if franc['coupe'] >> i & 1]} ; mou : rien"


def crane(L):
    """à la tête, une lame ne tue plus d'un coup : elle mord, reste parfois prise dans l'os, et il en faut plusieurs ; un bras se tranche toujours d'un coup franc"""
    j = L.joueur(); j.casque(); j.attendre_sandbox(); r = {}
    for arme, mini in (('machette', 3), ('hache', 2)):
        verifie(any(j.js("() => pose(1.0)") for _ in range(4)), 'pas de mannequin')
        l = j.js("""k => { const V = JEU.V, l = []; let pris = 0; for (let i = 0; i < 30 && !Z.teteM; i++) { const a = Z.pv[3]; const o = JEU.armes().find(o => o.a === k); coup(k, cible(3), V(0, .15, -1), V(0, -1, -.2), 16); if (o.pl) { pris++; o.pl = null; } if (Z.pv[3] < a - .01) l.push(+Z.pv[3].toFixed(2)); } return { l, pris, mort: !!Z.teteM }; }""", arme)
        r[arme] = l; verifie(l['mort'] and len(l['l']) >= mini, f'{arme} : {l}')
    sain(j); return r


def piece(L):
    """en réalité mixte, une arme lancée ne traverse pas les vrais murs"""
    j = L.joueur(); m = j.casque(piece=True); verifie(m == 'immersive-ar', f'mode {m}')
    j.js("async () => { FRX.detectedPlanes = new Set(); for (let i = 0; i < 300; i++) { X.yaw = i / 300 * 6.4; pasx(1); if (i % 50 === 0) await new Promise(r => setTimeout(r, 5)); } X.yaw = 0; pasx(40); }")
    p = j.js("""() => { const J = JEU, V = J.V, h = J.H[1], o = J.armes().find(o => o.a === 'machette'); mainA(1, V(0, 1.3, -.8)); pasx(6); J.enMain(h, o); X.g[1] = 1; pasx(6); J.lacherArme(h, o, { v: V(0, 1, -7), w: V(3, 1, -2) }); X.g[1] = 0; mainA(1, V(.2, 1, .2)); let z = 9; for (let i = 0; i < 260; i++) { pasx(1); z = Math.min(z, o.p.z); } return { z, y: o.p.y, et: o.et, mur: X.salle[1] }; }""")
    verifie(p['z'] > p['mur'] - .15 and p['et'] == 'libre' and p['y'] < .3, f'elle a traversé : {p}'); sain(j); return f"arrêtée à {p['z']:.2f} m, mur à {p['mur']} m"


def rapport(L):
    """les erreurs sont notées, le rapport se lit, et il ne contient ni nom ni code"""
    j = L.joueur(); j.js("() => { JEU.OPT.nom = 'Zorglub'; }"); j.seul(); n = len(j.erreurs); j.js("() => { setTimeout(() => { throw new TypeError('essai volontaire'); }, 0); }"); j.page.wait_for_timeout(400); j.erreurs[n:] = []
    j.js("() => { for (let i = 0; i < 900; i++) { JEU.Dg.cadence(1000 + i * 13.9, true, false, 'couloirs', 2, 6); JEU.Dg.cout(4, 3, 190, 400000); } }"); t = j.js("async () => (await import('./jeu.js')).rapportTexte()")
    for m in ('HARD MONKEY', 'Mémoire', 'Backroom, 2 joueurs', '72 images/s', 'essai volontaire'): verifie(m in t, f'il manque « {m} » dans :\n{t}')
    verifie('Zorglub' not in t, 'le nom du joueur est dans le rapport'); c = j.js("() => { const n = 1e5, a = performance.now(); let t = a; for (let i = 0; i < n; i++) { t += 13.9; JEU.Dg.cadence(t, true, false, 'ecole', 1, 3); JEU.Dg.cout(4, 3, 190, 4e5); } return (performance.now() - a) / n * 1000; }"); verifie(c < 20, f'mesurer coûte {c:.1f} microsecondes par image'); sain(j); return f'{len(t)} caractères, {c:.2f} microseconde par image'


def salon(L):
    """deux joueurs se rejoignent par le code, se voient, et l'hôte qui part ne bloque personne"""
    a, b = L.groupe(2); jusque([a, b], "() => JEU.autres.size === 1 && [...JEU.autres.values()][0].zone === 'planque'", quoi='les deux joueurs se voient')
    a.js("() => { const c = JEU.choix(); c.jeu = 'chabot'; c.niveau = 'ecole'; JEU.hote({ k: 'choix', c }); JEU.diffuser?.({ k: 'choix', c }); }"); avancer([a, b], 10); t0 = time.time(); a.page.goto('about:blank'); jusque([b], "() => JEU.autres.size === 0 && JEU.N.hote", 60, "l'ami resté seul retrouve son propre groupe"); sain(b); return f"l'ami est libre {time.time() - t0:.0f} s après le départ de l'hôte"


def versions(L):
    """une version incompatible est refusée avec un message clair, des deux côtés"""
    a = L.joueur(); a.page.click('#cr'); a.page.wait_for_function("/<b>[A-Z]{4}</.test(document.getElementById('et').innerHTML)", timeout=90000); code = re.search(r'<b>([A-Z]{4})<', a.page.inner_html('#et'))[1]; a.page.click('#ec'); a.arreter()
    faux = (RACINE / 'canopee/version.js').read_text(encoding='utf8'); faux = re.sub(r'PROTO = \d+', 'PROTO = 1', faux); b = L.joueur(avant=lambda p: p.route('**/version.js*', lambda r: r.fulfill(body=faux, content_type='text/javascript')))
    b.page.fill('#code', code); b.page.click('#re'); b.page.wait_for_function("/rechargez/.test(document.getElementById('et').textContent)", timeout=60000)
    for _ in range(12): a.js("() => sim(5)"); a.page.wait_for_timeout(250)
    m = a.js("() => document.getElementById('msg').textContent"); verifie('pas pu entrer' in m, f"l'hôte lit : {m}"); verifie(a.js("() => JEU.autres.size") == 0, 'il est entré quand même'); sain(a, b); return "refusé, et chacun sait pourquoi"


def quatre(L):
    """quatre joueurs : même partie, même zombie coupé au même endroit, et le départ d'un ami ne gêne pas les autres"""
    L.neuf(); g = L.groupe(4); jusque(g, "() => JEU.autres.size === 3", quoi='chacun voit les trois autres'); a = g[0]
    a.js("async () => { const c = JEU.choix(); c.jeu = 'chabot'; c.niveau = 'couloirs'; c.monstre = 'gorille'; JEU.hote({ k: 'lancer' }); }"); jusque(g, "() => JEU.P.zone === 'couloirs' && ['pret', 'jeu'].includes(JEU.G.ch?.e)", 160, 'les quatre sont dans la Backroom')
    for j in g: j.js("() => { JEU.P.protege = 1e9; }")
    p = [j.js("() => [...JEU.autres.values()].filter(a => a.zone === 'couloirs').length") for j in g]; verifie(p == [3] * 4, f'joueurs vus sur la carte : {p}')
    a.js("() => { const t = JEU.P.tete.p, z = JEU.creerZ('marcheur', t.x + 1.2, 0, t.z, 0, JEU.ZJ); window.ZE = z?.id ?? [...JEU.ZJ.keys()].pop(); const q = JEU.ZJ.get(ZE); q.zone = 'couloirs'; q.vit = 0; q.et = 'm'; }"); avancer(g, 12); i = a.js("() => ZE"); vus = [j.js("i => !!JEU.ZJ.get(i)", i) for j in g]; verifie(all(vus), f'zombie vu : {vus}')
    g[1].js("i => { const z = JEU.ZJ.get(i); JEU.frapperZ(z, 6, 99, JEU.V(0, -1, 0), 1, undefined, 'hache', 1, { kf: 2, im: 4 }); }", i); avancer(g, 25); c = [j.js("i => { const z = JEU.ZJ.get(i) || JEU.CORPS.find(c => c.ori === i); return z ? z.cou : -1; }", i) for j in g]; verifie(len(set(c)) == 1 and c[0] > 0, f'coupe vue différemment : {c}')
    g[3].fermer(); reste = g[:3]; jusque(reste, "() => [...JEU.autres.values()].filter(a => !a.absent).length === 2", 200, 'le départ du quatrième est vu'); avancer(reste, 20); e = [j.js("() => JEU.G.ch?.e") for j in reste]; verifie(all(e), f'la partie des autres : {e}'); sain(*reste); return f'coupe identique chez les quatre (os {[k for k in range(18) if c[0] >> k & 1]}), partie continuée à trois'


def bac(L):
    """la sandbox à deux : même monstre, mêmes coupes, même vie ; pièges, horde qui attaque, soins, remise à neuf"""
    L.neuf(); g = L.groupe(2); a, b = g; dedans(g)
    bouton = lambda j, k: j.js("k => JEU.hote({ k: 'sbb', b: k })", k); dit = "() => { const M = JEU.bac.BA.mo; return [M.pv.toFixed(1), M.z.cou, !!M.z.fini]; }"
    for j in g: j.js("() => { JEU.P.protege = 1e9; }")
    bouton(b, 'calme'); avancer(g, 12); bouton(b, 'recousu'); jusque(g, "() => !!JEU.bac.BA.mo", 300, 'le monstre entre chez les deux'); avancer(g, 20)
    taper = """([os, j2, d]) => { const J = JEU, z = J.bac.BA.mo.z, V = J.V, e = z.M[os].elements, f = z.M[j2].elements, p = V(e[12] + (f[12] - e[12]) * .4, e[13] + (f[13] - e[13]) * .4, e[14] + (f[14] - e[14]) * .4), pl = J.planNet(z, os, p, V(0, 1, 0)); J.frapperZ(z, os, d, V(-1, 0, -.3), 1, p, 'hache', 1, { kf: 1.2, im: 4, pl: pl.p }); }"""
    for _ in range(3): a.js(taper, [9, 10, 8]); b.js(taper, [12, 13, 9]); avancer(g, 6)
    avancer(g, 12); r = [j.js(dit) for j in g]; verifie(r[0] == r[1] and r[0][1] & 1 << 9 and r[0][1] & 1 << 12 and not r[0][2], f'monstre vu différemment, ou membres pas coupés : {r}')
    for _ in range(8):
        if a.js("() => !!JEU.bac.BA.mo.z.fini"): break
        b.js(taper, [17, 3, 30]); avancer(g, 6)
    avancer(g, 20); r = [j.js("() => [!!JEU.bac.BA.mo.z.fini, JEU.CORPS.filter(c => c.type === 'bete').length]") for j in g]; verifie(r[0] == r[1] and r[0][0] and r[0][1] == 4, f'mort et morceaux : {r}')
    avancer(g, 60); h = [j.js("() => Math.min(...JEU.CORPS.filter(c => c.type === 'bete').flatMap(c => c.pan.cap.map(([i, f, l, R]) => l.clone().applyMatrix4(c.pan.M[i]).y - R)))") for j in g]; verifie(min(h) > -.04, f'un corps de monstre s\'enfonce dans le sol : {h}')
    bouton(b, 'vider'); avancer(g, 14); r = [j.js("() => [!!JEU.bac.BA.mo, JEU.ZJ.size, JEU.CORPS.length]") for j in g]; verifie(r == [[False, 0, 0]] * 2, f"l'arène n'est pas vide : {r}")
    bouton(a, 'calme'); bouton(b, 'horde'); avancer(g, 30); n = [j.js("() => JEU.ZJ.size") for j in g]; verifie(n == [5, 5], f'zombies : {n}')
    a.js("() => { JEU.P.protege = 0; JEU.teleporter(-43.2, 1, 0, 1.7); }"); vie = 100
    for _ in range(40):
        avancer(g, 8); vie = min(vie, a.js("() => JEU.P.hp"))
        if vie < 70: break
    verifie(vie < 95, f'la horde ne fait rien : vie {vie}'); bouton(b, 'calme'); avancer(g, 20); bouton(b, 'soin'); avancer(g, 8); verifie(a.js("() => JEU.P.hp") > 95, 'pas soigné')
    bouton(b, 'lames'); avancer(g, 20); e = [j.js("() => JEU.bac.PG.lames[0].a") for j in g]; verifie(abs(e[0]) + abs(e[1]) > .01 and abs(e[0] - e[1]) < .12, f'lames : {e}'); sain(*g); return f'membres 9 et 12 coupés pareil chez les deux, tête tranchée, horde qui attaque (vie {vie:.0f})'


def bras2(L):
    """les deux autres bras de MORDÉLIA : ils se coupent, tombent avec elle, restent à l'épaule et s'arrachent, pareil chez les deux"""
    L.neuf(); g = L.groupe(2); a, b = g; dedans(g); bouton = lambda j, k: j.js("k => JEU.hote({ k: 'sbb', b: k })", k)
    for j in g: j.js("async () => { JEU.P.protege = 1e9; window.ZO = await import('./zombis.js'); }")
    bouton(b, 'calme'); avancer(g, 12); bouton(b, 'traqueuse'); jusque(g, "() => !!JEU.bac.BA.mo?.z?.x2", 300, 'MORDÉLIA et ses quatre bras chez les deux'); avancer(g, 20)
    taper = """([w, os, j2, d]) => { const J = JEU, z0 = J.bac.BA.mo.z, z = w ? z0.x2 : z0, V = J.V, e = z.M[os].elements, f = z.M[j2].elements, p = V(e[12] + (f[12] - e[12]) * .4, e[13] + (f[13] - e[13]) * .4, e[14] + (f[14] - e[14]) * .4), pl = J.planNet(z, os, p, V(0, 1, 0)); J.frapperZ(z, os, d, V(-1, 0, -.3), 1, p, 'hache', 1, { kf: 1.2, im: 4, pl: pl.p }); }"""
    for _ in range(6):
        if b.js("() => !!(JEU.bac.BA.mo.z.x2.cou >> 5 & 1)"): break
        b.js(taper, [1, 5, 6, 12]); avancer(g, 6)
    avancer(g, 10); r = [j.js("() => { const z = JEU.bac.BA.mo.z; return [z.x2.cou, z.cou, !!z.fini]; }") for j in g]; verifie(r[0] == r[1] and r[0][0] >> 5 & 1 and not r[0][1] and not r[0][2], f'son second bras se coupe mal : {r}')
    for _ in range(12):
        if a.js("() => !!JEU.bac.BA.mo.z.fini"): break
        a.js(taper, [0, 17, 3, 30]); avancer(g, 6)
    avancer(g, 90); etat = "() => JEU.CORPS.filter(c => c.type === 'bete').map(c => [c.va, c.r, c.lie ? 1 : 0].join(':')).sort()"
    r = [j.js(etat) for j in g]; verifie(r[0] == r[1] and r[0].count('bras2:8:1') == 1 and r[0].count('bras2:5:0') == 1, f'morceaux : {r}')
    trou = "() => { const p = JEU.CORPS.find(c => c.lie), c = p.lie.c; return Math.max(...p.lie.o.map(([i, o]) => { const w = o.clone().applyMatrix4(c.pan.M[2]), k = i * 3; return Math.hypot(w.x - p.pan.p[k], w.y - p.pan.p[k + 1], w.z - p.pan.p[k + 2]); })); }"
    t = [j.js(trou) for j in g]; verifie(max(t) < .03, f"le bras n'est plus à l'épaule : {t}")
    b.js("() => { const c = JEU.CORPS.find(c => c.lie); ZO.detacher(c, 8, JEU.V(1, 0, 0), null, 1); }"); avancer(g, 20); r = [j.js(etat) for j in g]; verifie(r[0] == r[1] and r[0].count('bras2:8:0') == 1, f'arraché : {r}')
    bouton(b, 'vider'); avancer(g, 14); r = [j.js("() => JEU.CORPS.length") for j in g]; verifie(r == [0, 0], f'il reste des morceaux : {r}'); sain(*g); return f"coupé, tombé avec elle (écart à l'épaule {max(t):.3f} m), puis arraché"


def physique(L):
    """deux mains sur un corps, arme plantée dans un mur, lame vers le sol, bras arraché à mains nues ; à deux joueurs, seule la rupture passe"""
    L.neuf(); j = L.joueur(760, 440); j.casque(); j.attendre_sandbox()
    j.js("() => { JEU.teleporter(-43.2, 17.6, 0, 2.4); pasx(40); JEU.P.protege = 1e9; JEU.bac.BA.calme = 1; }"); j.js((RACINE / 'tests' / 'mains.js').read_text(encoding='utf8'))
    nu, sol = j.js("() => versLeSol(null)"), {k: j.js("k => versLeSol(k)", k) for k in ('katana', 'machette', 'hache', 'masse')}; verifie(nu > .1, f'à main nue, le poing doit porter le corps : {nu}'); verifie(max(sol.values()) < .01, f'une lame vers le sol soulève le joueur : {sol}')
    lent, m = j.js("() => planterEtMonter(1.2, .4)"), j.js("() => planterEtMonter(3.6, .4)"); verifie(not lent['plante'], 'un simple contact plante la lame'); verifie(not m['plante'] and not m['prise'], f'une lame ne doit plus se planter dans un mur : {m}')
    b = j.js("() => arracherBras()"); verifie(b['tenu'] == 8 and b['cou'] == 1 << 8 and b['vivant'] and b['debout'] and b['hp'][1] > b['hp'][0] * .6 and b['enMain'] == 8, f'bras arraché : {b}')
    c, t = j.js("() => ecarteler(2, 9)"), j.js("() => ecarteler(2, 3)"); verifie(c['deux'] and c['cou'] == 1 << 8 and c['mains'] == [-1, 8] and c['k'] >= 1, f'épaule : {c}'); verifie(t['cou'] == 1 << 3 and t['mains'] == [-1, 3], f'cou : {t}'); mou = j.js("() => ecarteler(2, 9, .12)"); verifie(mou['deux'] and not mou['cou'], f'sans vraie traction, rien ne doit céder : {mou}'); sain(j)
    j.fermer(); L.neuf(); g = L.groupe(2); a, i = g; dedans(g)
    for q in g: q.js("async () => { JEU.P.protege = 1e9; window.ZO = await import('./zombis.js'); }")
    i.js("() => JEU.hote({ k: 'sbb', b: 'calme' })"); avancer(g, 40); i.js("() => JEU.hote({ k: 'sbb', b: 'neufs' })"); avancer(g, 60); n = a.js("() => { const z = [...JEU.ZJ.values()][0]; ZO.mourir(z, [0, 0, 1], 2, 2); return z.id; }"); avancer(g, 60)
    i.js("n => { const c = JEU.CORPS.find(c => c.ori === n); ZO.detacher(c, 5, JEU.V(1, 0, 0), null, 1); }", n); avancer(g, 14); a.js("n => { const c = JEU.CORPS.find(c => c.ori === n && c.r < 0); ZO.eclaterCrane(c, JEU.V(1, 0, 0)); }", n); avancer(g, 14)
    r = [q.js("() => JEU.CORPS.map(c => c.r + ':' + c.cou).sort().join(' ')") for q in g]; verifie(r[0] == r[1] == '-1:40 5:32', f'ruptures vues différemment : {r}')
    i.js("() => JEU.hote({ k: 'sbb', b: 'imm' })"); avancer(g, 20); i.js("() => { for (const z of JEU.ZJ.values()) JEU.frapperZ(z, 3, 999, JEU.V(1, 0, .3), 1, JEU.moignon(z, 3).p, 'arrache'); }"); avancer(g, 150); r = [q.js("() => [JEU.ZJ.size, [...JEU.ZJ.values()].every(z => z.cou >> 3 & 1)]") for q in g]; verifie(r == [[2, True]] * 2, f'zombies immortels : {r}'); i.js("() => JEU.hote({ k: 'sbb', b: 'neufs' })"); avancer(g, 60); r = [q.js("() => [JEU.ZJ.size, [...JEU.ZJ.values()].some(z => z.cou), JEU.CORPS.length]") for q in g]; verifie(r == [[3, False, 0]] * 2, f'remise à neuf : {r}'); sain(*g)
    return f"lame vers le sol {max(sol.values()):.2f} m (main nue {nu:.2f}), rien ne se plante dans un mur, épaule cède à {c['a']:.2f} m, cou à {t['a']:.2f} m"


def portes(L):
    """de la salle de vote à la sandbox à pied : la porte bat, aucun chargement, et les règles changent en la passant"""
    L.neuf(); g = L.groupe(2); a, b = g; jusque(g, "() => JEU.bac.BA.pret === 1", 300, 'la sandbox est prête chez les deux')
    for q in g: q.js("async () => { window.PT = (await import('./portes.js')).essaiPortes; window.VU = await import('./passage.js'); JEU.P.protege = 1e9; }")
    verifie(a.js("() => PT.L.length") == 4, "il faut quatre battants : deux à l'entrée, deux à la salle d'opération"); cache = a.js("async () => { const n = (await import('./niveau.js')).NIVEAUX; return [n.bac.groupe.visible, n.planque.groupe.visible]; }"); verifie(cache == [True, True], f'la sandbox et la salle de vote forment une seule carte, toutes deux dessinées : {cache}')
    a.js("() => JEU.teleporter(-10.2, 12.7, 1.57)"); b.js("() => JEU.teleporter(-9.4, 13.3, 1.57)"); avancer(g, 60); mx = [0, 0]; arr = 0; ph = a.js("() => JEU.G.ph"); suite = []
    for _ in range(26):
        a.js("() => { JEU.rig.position.x -= .17; }"); avancer(g, 1); e = [q.js("() => PT.etat().slice(0, 2)") for q in g]; mx = [max(m, max(abs(x) for x in v)) for m, v in zip(mx, e)]; arr = max(arr, -min(e[0])); suite.append(a.js("() => [JEU.P.zone, +JEU.P.tete.p.x.toFixed(2)]"))
    verifie(mx[0] > .5 and mx[1] > .2, f'les battants ne s\'ouvrent pas chez les deux : {mx}'); verifie(arr > .1, f'ils ne balancent pas au retour : {arr}'); sauts = [round(p[1] - q[1], 2) for p, q in zip(suite, suite[1:])]; verifie(max(sauts) < .5 and suite[-1][0] == 'bac' and a.js("() => JEU.G.ph") == ph == 'planque', f'passer la porte doit se faire en marchant : {suite[-1]}, sauts {max(sauts)}')
    avancer(g, 70); r = [q.js("() => PT.etat().slice(0, 2)") for q in g]; verifie(r == [[0, 0]] * 2, f'ils ne se referment pas : {r}'); vu = b.js("() => [...JEU.autres.values()][0].zone"); verifie(vu == 'bac', f'son ami le voit dans : {vu}')
    for q in g: q.js("() => { JEU.P.protege = 0; }")
    d = [q.js("() => { const h = JEU.P.hp; JEU.subirT(20); return h - JEU.P.hp; }") for q in g]; verifie(d[0] > 10 and d[1] == 0, f'dégâts dedans, puis dans le couloir : {d}'); ami = [q.js("() => { const o = [...JEU.autres.values()][0], V = JEU.V, t = o.tete.p; return !!JEU.testerAmi(V(t.x - .5, t.y, t.z), V(t.x + .5, t.y, t.z), .1); }") for q in g]; verifie(ami == [False, False], f'un coup passe la porte entre deux amis : {ami}')
    a.js("() => { JEU.vue(-1.57, 0); }"); 
    for _ in range(30): a.js("() => { JEU.rig.position.x += .17; }"); avancer(g, 1)
    verifie(a.js("() => JEU.P.zone") == 'planque', 'on ne ressort pas'); sain(*g); return f'ouverture {mx[0]:.2f} et {mx[1]:.2f} rad, retour {arr:.2f} rad, plus grand pas {max(sauts):.2f} m, dégâts {d}'


def foule(L):
    """seize zombies au plus, le même nombre chez les deux, et ils restent dans la sandbox"""
    L.neuf(); g = L.groupe(2); a, b = g; dedans(g); 
    for j in g: j.js("() => { JEU.P.protege = 1e9; }")
    for _ in range(5): b.js("() => JEU.hote({ k: 'sbb', b: 'horde' })"); avancer(g, 14)
    n = [j.js("() => [...JEU.ZJ.values()].filter(z => !z.dum).length") for j in g]; verifie(n == [16, 16], f'zombies : {n}'); a.js("() => JEU.teleporter(-10.5, 12.85, 1.57)"); b.js("() => JEU.teleporter(-13.2, 12.85, 1.57)"); avancer(g, 260)
    x = [j.js("() => Math.max(...[...JEU.ZJ.values()].map(z => z.x))") for j in g]; verifie(max(x) < -12.1, f'un zombie est sorti : {x}'); pres = a.js("() => Math.min(...[...JEU.ZJ.values()].map(z => Math.hypot(z.x + 13.2, z.z - 12.85)))"); verifie(pres < 4, f'ils ne viennent pas jusqu\'à la porte : {pres:.1f} m')
    a.js("async () => { const c = JEU.choix(); c.jeu = 'chabot'; c.niveau = 'couloirs'; JEU.hote({ k: 'lancer' }); }"); jusque(g, "() => JEU.P.zone === 'couloirs'", 200, 'la partie part, même pour celui qui était dans la sandbox'); r = [j.js("() => [JEU.ZJ.size, JEU.bac.BA.pret]") for j in g]; verifie(r == [[0, 0]] * 2, f'restes de la sandbox : {r}')
    a.js("() => JEU.hote({ k: 'rentrer' })"); jusque(g, "() => JEU.G.ph === 'planque' && JEU.bac.BA.pret === 1 && JEU.P.zone === 'planque'", 200, 'retour au mur de vote'); sain(*g); return f'16 zombies chez les deux, le plus près à {pres:.1f} m du joueur devant la porte, départ et retour propres'


def retard(L):
    """un ami arrive alors que la sandbox tourne déjà : il voit le même monstre, les mêmes coupes et les mêmes zombies"""
    L.neuf(); g = L.groupe(1); a = g[0]; dedans(g); a.js("() => { JEU.P.protege = 1e9; }"); bouton = lambda k: a.js("k => JEU.hote({ k: 'sbb', b: k })", k)
    bouton('calme'); avancer(g, 8); bouton('gorille'); jusque(g, "() => !!JEU.bac.BA.mo", 300, 'le monstre entre'); bouton('horde'); avancer(g, 20)
    a.js("""() => { const J = JEU, z = J.bac.BA.mo.z, V = J.V, e = z.M[9].elements, f = z.M[10].elements, p = V(e[12] + (f[12] - e[12]) * .4, e[13] + (f[13] - e[13]) * .4, e[14] + (f[14] - e[14]) * .4), pl = J.planNet(z, 9, p, V(0, 1, 0)); for (let i = 0; i < 6; i++) J.frapperZ(z, 9, 14, V(-1, 0, -.3), 1, p, 'hache', 1, { kf: 1.2, im: 4, pl: pl.p }); }"""); avancer(g, 12)
    b = L.arrivant(); b.page.click('#ec'); b.arreter(); g.append(b); avancer(g, 25); jusque(g, "() => JEU.bac.BA.pret === 1 && !!JEU.bac.BA.mo", 300, 'l\'arrivant voit le monstre'); verifie(b.js("() => JEU.P.zone") == 'planque', 'il doit arriver dans la salle de vote'); dedans(g); avancer(g, 40)
    r = [j.js("() => [JEU.bac.BA.mo.k, JEU.bac.BA.mo.z.cou, Math.round(JEU.bac.BA.mo.pv), [...JEU.ZJ.values()].filter(z => !z.dum).length, JEU.bac.BA.calme, JEU.autres.size]") for j in g]; verifie(r[0] == r[1] and r[0][3] == 5, f'vu différemment : {r}'); d = max(abs(x - y) for x, y in zip(*[j.js("() => { const z = JEU.bac.BA.mo.z; return [z.x, z.z]; }") for j in g])); verifie(d < 1, f'monstre à {d:.1f} m de sa place')
    b.fermer(); g.pop(); L.joueurs.remove(b) if b in L.joueurs else 0; avancer(g, 60); a.page.wait_for_timeout(1500); avancer(g, 20); verifie(a.js("() => !!JEU.bac.BA.mo && JEU.P.zone === 'bac'"), 'son départ a tout arrêté'); sain(a); return f'monstre, coupes et zombies identiques : {r[0]}, écart {d:.2f} m'


def fond(L):
    """le fond du couloir est muré tant que l'hôte n'a pas fini le chapitre 7 ; après, il mène à la salle de l'anneau, pour tous"""
    fini = lambda p: p.add_init_script("localStorage.setItem('hm-histoire', JSON.stringify({ f: Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map(i => [i, { d: 0, t: 9 }])), i: {}, r: null }))")
    marche = "() => { JEU.teleporter(0, 12.4, Math.PI); for (let i = 0; i < 60; i++) { JEU.rig.position.z += .12; JEU.pas(1 / 60); JEU.pas(1 / 60); } return +JEU.P.tete.p.z.toFixed(2); }"; r = []
    for hote_, ami in ((None, fini), (fini, None)):
        L.neuf(); g = [L.joueur(avant=hote_)]; a = g[0]; a.page.click('#cr'); a.page.wait_for_function("/<b>[A-Z]{4}</.test(document.getElementById('et').innerHTML)", timeout=90000); L.code = re.search(r'<b>([A-Z]{4})<', a.page.inner_html('#et'))[1]
        g.append(L.arrivant(avant=ami)); [(j.page.click('#ec'), j.arreter()) for j in g]; avancer(g, 60)
        ouvert = [j.js("async () => (await import('./anneau.js')).fondOuvert()") for j in g]; verifie(ouvert == [1 if hote_ else 0] * 2, f'fond du couloir : {ouvert}'); z = [j.js(marche) for j in g]; verifie(all(q > 18 for q in z) if hote_ else all(q < 13.95 for q in z), f'on avance jusqu\'à z = {z}'); r.append(z)
    # l'hôte s'en va : son ami, qui n'a pas fini, se retrouve dans son propre groupe et ne reste pas enfermé derrière le mur
    b = g[1]; a.page.goto('about:blank'); jusque([b], "() => JEU.autres.size === 0 && JEU.N.hote", 80, 'l\'ami a son propre groupe'); avancer([b], 40); e = b.js("async () => [(await import('./anneau.js')).fondOuvert(), +JEU.P.tete.p.z.toFixed(2)]"); verifie(not e[0] and e[1] < 5, f'il devrait être revenu devant le mur de vote : {e}'); sain(b); return f'fermé : {r[0]}, ouvert : {r[1]}, après le départ de l\'hôte : {e}'


def balancer(L):
    """au casque, d'anneau en anneau du cube à la cloche ; au clavier, anneaux et trapèzes ; la prise se balance aussi chez les amis"""
    j = L.joueur(); j.casque(); j.attendre_sandbox(); j.js("async () => { window.BL = (await import('./balance.js')).essaiBalance; }")
    r = j.js("""() => { const J = JEU, V = J.V, DX = -43.2, an = BL.L.filter(b => b.k === 'anneau' && Math.abs(b.o.x - DX) < .1).sort((a, c) => a.o.z - c.o.z), st = () => J.P.tete.p;
      X.t = [0, 1.25, 0]; X.m = [[-.25, 1.05, -.1], [.25, 1.05, -.1]]; X.g = [0, 0]; J.teleporter(DX, .2, Math.PI, 8.9); pasx(20); J.P.vel.set(0, 2.4, 2.6); J.P.sol = false; let main = 1, k = 0, tient = null, haut = 0;
      for (let i = 0; i < 72 * 30 && k < 5; i++) { const p = st(), s = an[k]; if (s && s.p.distanceTo(p) < .95) { mainA(main, s.p); pasx(1); X.g[main] = 1; pasx(1); if (J.H[main].bal) { X.g[1 - main] = 0; tient = main; main = 1 - main; k++; pasx(1); continue; } X.g[main] = 0; } else X.m[main] = [main ? .18 : -.18, 1.35, -.5];
        if (tient !== null) { const vz = J.P.vel.z, t = X.m[tient][2], bu = vz > .12 ? .16 : vz < -.12 ? -.3 : t; X.m[tient][2] += Math.max(-.012, Math.min(.012, bu - t)); if (vz > 1.5 && p.z - an[k - 1].o.z > .7 && J.P.vel.y > -.2) { X.g[tient] = 0; tient = null; } } pasx(1); haut = p.y; if (p.y < 6) break; }
      X.g = [0, 0]; pasx(30); return { anneaux: k, haut }; }""")
    verifie(r['anneaux'] >= 4 and r['haut'] > 7, f"au casque : {r}"); sain(j); L.neuf(); g = L.groupe(2); a, b = g; dedans(g)
    for q in g: q.js("async () => { window.BL = (await import('./balance.js')).essaiBalance; JEU.P.protege = 1e9; }")
    c = a.js("""() => { const J = JEU, K = J.K, DX = -43.2, fait = (x, z, y, but) => { J.teleporter(x + DX, z, Math.PI, y); J.vue(Math.PI, 0); sim(20); K.KeyW = 1; let n = 0, av = 0, t = 0, ok = 0; for (let i = 0; i < 60 * 14 && !ok; i++) { const p = J.P.tete.p; if (p.z > z + .4) K.Space = 1; J.pas(1 / 60); const q = J.H[1].bal; if (q && q.b !== av) { av = q.b; n++; } if (q) { if (++t > 20 && J.P.vel.z > 1.4 && p.z - q.b.o.z > q.b.L * .42) { K.Space = 0; J.pas(1 / 60); K.Space = 1; t = 0; } } else t = 0; ok = p.z > but && p.y > 6; if (p.y < 4) break; } K.KeyW = K.Space = 0; sim(20); return { n, ok, z: +J.P.tete.p.z.toFixed(1) }; }; return [fait(0, -.6, 8.9, 18.4), fait(18, -19.5, 7, 13)]; }""")
    verifie(c[0]['ok'] and c[0]['n'] >= 6, f"anneaux au clavier : {c[0]}"); verifie(c[1]['ok'] and c[1]['n'] >= 9, f"trapèzes au clavier : {c[1]}")
    a.js("() => { const J = JEU; J.teleporter(-43.2, -.6, Math.PI, 8.9); J.vue(Math.PI, 0); sim(20); J.K.KeyW = 1; for (let i = 0; i < 200 && !J.H[1].bal; i++) { if (J.P.tete.p.z > -.2) J.K.Space = 1; J.pas(1 / 60); } }"); vu = 0
    for _ in range(14): avancer(g, 1); vu = max(vu, b.js("() => Math.max(...BL.L.map(b => Math.hypot(b.p.x - b.o.x, b.p.z - b.o.z)))"))
    a.js("() => { JEU.K.KeyW = JEU.K.Space = 0; }"); verifie(vu > .25, f"son ami ne voit pas l'anneau bouger : {vu:.2f} m"); sain(*g); return f"casque : {r['anneaux']} anneaux de suite ; clavier : {c[0]['n']} anneaux jusqu'au balcon, {c[1]['n']} trapèzes ; l'ami voit l'anneau s'écarter de {vu:.2f} m"


def grimpe(L):
    """le mur d'escalade : la main glisse partout, sauf sur les prises"""
    j = L.joueur(); j.casque(); j.attendre_sandbox(); j.js("async () => { window.MO = await import('./monde.js'); window.PRI = (await import('./niveau.js')).NIVEAUX.bac.pts.prises; }")
    r = j.js("""() => { const J = JEU, V = J.V, DX = -43.2, t = (p, z) => { X.t = [0, 1.25, 0]; X.g = [0, 0]; X.m = [[-.25, 1.05, -.1], [.25, 1.05, -.1]]; J.teleporter(p.x - .2, -16.75, 0, 1); pasx(20); for (let k = 0; k < 20; k++) { mainA(1, V(p.x, p.y, p.z + z - k * .012)); pasx(1); } X.g[1] = 1; pasx(3); const y = J.P.tete.p.y, tenu = !!J.H[1].prise; for (let k = 0; k < 40; k++) { X.m[1][1] -= .012; pasx(1); } const d = J.P.tete.p.y - y; X.g[1] = 0; pasx(30); return { tenu, monte: +d.toFixed(2) }; };
      let nu = null; for (let x = -4.6; x < 4.6 && !nu; x += .1) { const p = V(DX + x, 1.9, -17.3); let ok = 1; for (let d = .2; d > -1; d -= .1) if (MO.presPrise(p.x, p.y + d, p.z) < .3) ok = 0; if (ok) nu = p; } const c = PRI.map(c => V((c[0] + c[3]) / 2, (c[1] + c[4]) / 2, (c[2] + c[5]) / 2)).sort((a, b) => Math.abs(a.y - 1.9) - Math.abs(b.y - 1.9))[0]; return { nu: t(nu, .2), prise: t(c, .3), n: PRI.length }; }""")
    verifie(not r['nu']['tenu'] and r['nu']['monte'] < .05, f"on tient sur le mur nu : {r['nu']}"); verifie(r['prise']['tenu'] and r['prise']['monte'] > .4, f"on ne tient pas sur la prise : {r['prise']}"); sain(j); return f"{r['n']} prises ; mur nu : {r['nu']}, prise : {r['prise']}"


def rapides(L):
    """zombies rapides : x2, x3, puis arrêt, la même chose chez les deux ; ils ne traversent rien"""
    L.neuf(); g = L.groupe(2); a, b = g; dedans(g)
    for q in g: q.js("async () => { JEU.P.protege = 1e9; window.MO = await import('./monde.js'); }")
    for _ in range(3): b.js("() => JEU.hote({ k: 'sbb', b: 'horde' })"); avancer(g, 14)
    b.js("() => JEU.teleporter(-2, 0, 0)"); avancer(g, 60); course = """() => { const J = JEU, Z = [...J.ZJ.values()].filter(z => !z.dum), D = Z.map(z => [z.x, z.z, 0, 0]); let mur = 0, a = window.AN ||= 0; for (let i = 0; i < 60 * 6; i++) { a += .007; if (i % 6 === 0) J.teleporter(-43.2 + Math.cos(a) * 19, Math.sin(a) * 8 - 1, 0, 1); J.pas(1 / 60); Z.forEach((z, k) => { const d = Math.hypot(z.x - D[k][0], z.z - D[k][1]); D[k][0] = z.x; D[k][1] = z.z; if (z.et === 'm' && d < 1) { D[k][2] += d; D[k][3] += 1 / 60; } if (MO.distance(z.x, z.y + 1, z.z) < 0) mur++; }); } window.AN = a; const v = D.filter(d => d[3] > .5).map(d => d[2] / d[3]); return [v.reduce((x, y) => x + y, 0) / v.length, mur]; }"""; v = []
    for k in (0, 1, 2, 0):
        verifie([q.js("() => JEU.bac.BA.vite") for q in g] == [k, k], 'le réglage doit être le même chez les deux'); v.append(a.js(course)); b.js("() => JEU.hote({ k: 'sbb', b: 'vite' })"); avancer(g, 14)
    verifie(1.6 < v[1][0] / v[0][0] < 2.4 and 2.2 < v[2][0] / v[0][0] < 3.5 and .75 < v[3][0] / v[0][0] < 1.3, f'vitesses : {v}'); verifie(all(x[1] == 0 for x in v), f'dans un mur : {v}'); sain(*g); return 'vitesse moyenne ' + ', '.join(f'{x[0]:.1f}' for x in v) + ' m/s'


def morvan(L):
    """Morvan : ses cinq pustules, ses bras, son ventre, son cœur ; pareil chez les deux"""
    L.neuf(); g = L.groupe(2); a, b = g; dedans(g); [q.js("() => { JEU.P.protege = 1e9; }") for q in g]; b.js("() => JEU.hote({ k: 'sbb', b: 'morvan' })"); avancer(g, 60); B = "[...JEU.ZJ.values()].find(z => z.type === 'boss')"; etat = f"() => {{ const z = {B}; return [JEU.G.barre?.e, JEU.G.barre?.pus, z ? z.cou : -1]; }}"
    verifie(b.js(f"() => !!{B}"), "l'ami ne voit pas Morvan"); suite = []
    for i in range(5): a.js(f"i => {{ const z = {B}, p = JEU.pustuleT(z, i); JEU.toucherZ(z, [2, 2, 11, 2, 1][i], 60, [0, 0, 1], 0, undefined, [0, 0, 0], 'coup', p.toArray()); }}", i); avancer(g, 6); suite.append(b.js(etat)[1])
    verifie(suite[:4] == [30, 28, 24, 16], f'pustules vues chez son ami : {suite}'); verifie(a.js(etat)[0] == 1, 'il doit passer aux bras')
    for os in (6, 9):
        for _ in range(6): a.js(f"os => {{ const z = {B}; if (z) JEU.toucherZ(z, os, 45, [0, 0, 1], 0, undefined, [0, 0, 0], 'hache'); }}", os); avancer(g, 4)
        a.js(f"os => {{ const z = {B}; if (z && !(z.cou >> (os - 1) & 1)) JEU.toucherZ(z, os, 999, [0, 0, 1], 0, undefined, [0, 0, 0], 'arrache'); }}", os); avancer(g, 8)
    e = [q.js(etat) for q in g]; verifie(e[0] == e[1] and e[0][0] == 2 and e[0][2] >> 5 & 1 and e[0][2] >> 8 & 1, f'les deux bras doivent être tombés : {e}')
    for _ in range(12):
        if a.js(etat)[0] != 2: break
        a.js(f"() => JEU.toucherZ({B}, 1, 60, [0, 0, 1], 0, undefined, [.01, 1.06, .15], 'hache')"); avancer(g, 4)
    verifie(a.js(etat)[0] == 3, f'ventre : {a.js(etat)}'); avancer(g, 10)
    for _ in range(20):
        if not a.js(f"() => !!{B}"): break
        a.js(f"() => {{ const z = {B}; JEU.toucherZ(z, 2, 60, [0, 0, 1], 0, undefined, [.02, 1.31, .1], 'coup', JEU.coeurZT(z).toArray()); }}"); avancer(g, 4)
    avancer(g, 20); r = [q.js(f"() => [!!{B}, JEU.CORPS.length]") for q in g]; verifie(r[0] == r[1] and not r[0][0] and r[0][1] >= 4, f'mort et morceaux : {r}'); sain(*g); return f'cinq pustules, deux bras, ventre, cœur ; {r[0][1]} morceaux chez les deux'


TOUS = [demarrage, casquelevier, casquechute, casquenage, relief, terminal, cartesterminal, casqueterminal, casquecoude, bureau, cartes, deplacement, arme, fusils, decoupe, crane, piece, rapport, salon, versions, bac, bras2, physique, balancer, grimpe, rapides, morvan, portes, foule, retard, fond, bloc, casquebloc, veille, gardien, chap8, casque8, chap9, casque9, chap10, casque10, chap11, casque11, mixte11, chap12, casque12, renfort, vestiaire, incarne, casqueincarne, pause, corrections, chapitres, canopee, canopee2, casquecanopee, treuil, casquetreuil, laboratoire, casquelabo, casquelevier, labo2, rondes, stand, ballons, impacts, quatre]

if __name__ == '__main__':
    mots = [a for a in sys.argv[1:] if not a.startswith('--')]; choix = [t for t in TOUS if not mots or t.__name__ in mots]; L, rates = Labo(EN_LIGNE if '--en-ligne' in sys.argv else None), 0
    for t in choix:
        d = time.time()
        try: r = t(L); print(f'OK     {t.__name__:12} {time.time() - d:4.0f} s   {r}', flush=True)
        except Exception as e: rates += 1; print(f'ÉCHEC  {t.__name__:12} {time.time() - d:4.0f} s   {e if isinstance(e, AssertionError) else traceback.format_exc()[-900:]}', flush=True)
        finally: L.fermer_joueurs()
    L.fermer(); print('\nTout est bon.' if not rates else f'\n{rates} essai(s) raté(s) sur {len(choix)}.'); sys.exit(1 if rates else 0)
