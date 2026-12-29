"""La salle d'opération de la sandbox (10.5) : à deux au clavier, puis seul au casque simulé, avec de vrais gestes."""
import json
from commun import avancer, jusque

PRET = "() => JEU.bloc.LB.pret === 1"
INIT = "async () => { JEU.P.protege = 1e9; window.B = JEU.bloc; window.LB = B.LB; window.ZO = await import('./zombis.js'); window.PT = await import('./portes.js'); }"
ETAT = """() => JSON.stringify([LB.k, LB.sj && LB.sj.i, LB.sg, LB.el, LB.lent, LB.sale, B.sujets().map(c => c.r + ':' + c.cou).sort().join(' '), [...B.GELS.values()].map(p => p.i + ' ' + (p.vol * 1000).toFixed(1)).sort(), LB.log.map(l => l.t.replace(/^Joueur \\d : /, '').toUpperCase())])"""


def verifie(ok, texte):
    if not ok: raise AssertionError(texte)


def bloc(L):
    """la salle d'opération à deux, au clavier : on pose, on sangle, on arrache, on tire à la machine ; un ami qui arrive voit la même table"""
    g = L.groupe(2); a, b = g; jusque(g, PRET, 300, 'la salle est prête chez les deux'); [q.js(INIT) for q in g]
    # on entre à pied, par la porte
    a.js("() => { JEU.teleporter(-13.85, 19.6, Math.PI); }"); b.js("() => { JEU.teleporter(-15.2, 18.6, 0); }"); avancer(g, 40); mx = 0; zones = []
    for _ in range(26): a.js("() => { JEU.rig.position.z += .16; }"); avancer(g, 1); mx = max(mx, max(abs(x) for x in b.js("() => PT.essaiPortes.etat()"))); zones.append(a.js("() => JEU.P.zone"))
    verifie(zones[0] == 'bac' and zones[-1] == 'bloc', f'zones traversées : {zones[0]}, {zones[-1]}'); verifie(mx > .4, f"son ami ne voit pas la porte s'ouvrir : {mx}"); verifie(b.js("() => [...JEU.autres.values()][0].zone") == 'bloc', 'son ami le croit ailleurs')
    a.js("() => { JEU.P.protege = 0; }"); d = a.js("() => { const h = JEU.P.hp; JEU.traiter({ k: 'pvp', a: JEU.N.moi, p: 1, d: 30 }, 1); return h - JEU.P.hp; }"); verifie(d == 0, f'règle 4 : un ami me blesse dans la salle : {d}'); a.js("() => { JEU.P.protege = 1e9; }")
    a.js("() => JEU.teleporter(-16.5, 25.7, Math.PI / 2)"); b.js("() => JEU.teleporter(-18.8, 25.7, -Math.PI / 2)"); avancer(g, 30)
    def bouton(j, k, n=30): j.js("k => B.presser(B.CAPS.find(o => o.b === k))", k); avancer(g, n)
    def pareil(quoi):
        e = [q.js(ETAT) for q in g]; verifie(len(set(e)) == 1, f'{quoi}, pas la même table : {e}'); return json.loads(e[0])
    bouton(b, 'ap'); bouton(a, 'av'); bouton(b, 'poser', 130); e = pareil('sujet posé'); verifie(e[0] == 0 and e[1] and e[6] == '-1:0', f'zombie sur la table : {e}')
    bouton(a, 'traction', 20); verifie(a.js("() => !LB.tr"), 'règle 2 : la machine tire sans sangles'); bouton(b, 'sangles', 60); verifie(pareil('sangles')[2] == 1, 'pas sanglé')
    b.js("() => { const c = B.sujets()[0]; ZO.detacher(c, 8, JEU.V(1, 0, 0), null, 1); }"); avancer(g, 30); a.js("() => { const c = B.sujets().find(c => c.r < 0); ZO.detacher(c, 14, JEU.V(1, 0, 0), null, 1); }"); avancer(g, 40); e = pareil('deux ruptures'); verifie(len(e[6].split()) == 3, f'morceaux : {e[6]}')
    bouton(a, 'traction', 20)
    for _ in range(40):
        avancer(g, 14)
        if not a.js("() => !!LB.tr"): break
    e = pareil('traction'); verifie(any(t.startswith('RUPTURE') for t in e[8]) and len(e[6].split()) == 4, f'la machine ne fait rien céder : {e}')
    a.js("() => JEU.hote({ k: 'sbb', b: 'reset' })"); avancer(g, 40); verifie(len(pareil('RESET ARÈNE')[6].split()) == 4, 'RESET ARÈNE a vidé la table')
    c = L.arrivant(); c.js("() => document.getElementById(\"ec\").click()"); c.arreter(); g.append(c); avancer(g, 25); jusque(g, PRET, 300, "la salle est prête chez l'arrivant"); c.js(INIT); avancer(g, 90); pareil("un ami arrive")
    # une main tient le sujet sanglé et s'en va : la chair cède ou la main lâche, elle ne s'étire jamais sur des mètres
    bouton(a, 'net', 30); bouton(a, 'poser', 130); bouton(b, 'sangles', 60); mx = a.js("""() => { const c = B.sujets()[0], h = JEU.H[0]; JEU.teleporter(-16.5, 25.7, Math.PI / 2); sim(4); h.p.setFromMatrixPosition(c.M[2]); h.ext.copy(h.p); ZO.tenirCorps(h, c, 2); let m = 0; for (let i = 0; i < 110; i++) { JEU.rig.position.x += .06; sim(1); for (const q of JEU.CORPS) { const p = q.pan.p; for (const [u, v, , l] of q.pan.li) m = Math.max(m, Math.hypot(p[u * 3] - p[v * 3], p[u * 3 + 1] - p[v * 3 + 1], p[u * 3 + 2] - p[v * 3 + 2]) - l); } } return m; }"""); verifie(mx < 1, f'étirement : {mx:.2f} m'); avancer(g, 40); pareil('après avoir tiré')
    d = L.arrivant(); d.js("() => document.getElementById(\"ec\").click()"); d.arreter(); g.append(d); avancer(g, 25); jusque(g, PRET, 300, 'la salle est prête chez le quatrième'); d.js(INIT); avancer(g, 60); e = pareil('un quatrième ami arrive'); bouton(d, 'net', 30); e = pareil('nettoyage'); verifie(not e[1] and not e[5] and not e[7], f'la salle doit être propre : {e}')
    for i, j in enumerate(g): verifie(not j.erreurs, f'erreur chez le joueur {i + 1} : {j.erreurs[:2]}')
    return f"porte poussée, chair étirée de {mx:.2f} m au plus, quatre joueurs voient la même table"


GESTES = """() => { const V = JEU.V, Q = JEU.P.tete.q.constructor, M = JEU.rig.matrix.constructor;
  window.ou = (x, z, a, y = 1.45) => { X.yaw = 0; X.t = [0, y, 0]; JEU.teleporter(x, z, a); JEU.P.vel.set(0, 0, 0); X.g = [0, 0]; X.d = [0, 0]; X.m = [[-.25, 1.05, -.3], [.25, 1.05, -.3]]; pasx(12); };
  /* le bout du doigt enfonce une vraie touche */
  window.presse = (b, n = 24) => { const o = B.CAPS.find(o => o.b === b); ou(o.p.x + .42, o.p.z, Math.PI / 2); for (let i = 0; i < 10; i++) { mainA(1, o.p.clone().addScaledVector(o.n, .16 * (1 - i / 9))); pasx(1); } pasx(3); X.m[1] = [.25, 1.05, -.3]; pasx(n); };
  window.osP = i => B.sujets().find(c => c.pan.vis[i]).pan.pt(i, V());
  window.lacheT = () => { X.g = [0, 0]; X.d = [0, 0]; pasx(8); };
  window.nouveau = (k, s = 1) => { lacheT(); presse('net', 30); while (LB.k !== k) presse('ap', 22); presse('poser', 110); if (s) presse('sangles', 80); return [LB.sj?.t, LB.sg]; };
  /* attraper une main du sujet par le côté, puis reculer le bras */
  window.saisirPt = (f, s) => { const w = f(); ou(-17.6 + s * .95, w.z, s > 0 ? Math.PI / 2 : -Math.PI / 2, Math.max(.95, Math.min(1.5, w.y + .75))); pasx(10); for (let i = 0; i < 16; i++) { mainA(1, f().add(V(s * .1 * (1 - i / 15), .03 + .3 * (1 - i / 15), 0))); pasx(1); } for (let k = 0; k < 6; k++) { mainA(1, f()); pasx(1); } X.g[1] = 1; pasx(4); return JEU.H[1].objet?.k; };
  window.tirer = (d, n, v) => { const p = JEU.H[1].p.clone(), D = V(...d).normalize(); for (let i = 1; i <= n; i++) { mainA(1, p.clone().addScaledVector(D, v * i)); pasx(1); } return { F: Math.round(LB.Fm), al: LB.alm, c: B.sujets().length, t: LB.log[0].t }; };
  window.prendreScie = () => { const S = B.SCIE; ou(-16.05, 24.7, Math.PI / 2); for (let i = 0; i < 14; i++) { mainA(1, S.p.clone().add(V(.25 * (1 - i / 13), 0, 0))); pasx(1); } mainA(1, S.p); pasx(3); X.g[1] = 1; pasx(4); return JEU.H[1].objet?.k; };
  window.scierOs = (os, fin) => { X.yaw = 0; JEU.teleporter(-16.75, 26.1, Math.PI / 2); JEU.P.vel.set(0, 0, 0); X.t = [0, 1.35, 0]; pasx(6); const c = osP(os).add(osP(os + 1)).multiplyScalar(.5), f = V(-.55, -.83, 0).normalize(), x = V(0, 0, 1), y = V().crossVectors(f.clone().negate(), x).normalize(), qw = new Q().setFromRotationMatrix(new M().makeBasis(x, y, f.clone().negate())), q = qw.clone().premultiply(new Q().setFromAxisAngle(V(0, 1, 0), -JEU.rig.rotation.y)); X.q[1] = [q.x, q.y, q.z, q.w]; const L = V(0, .012, -.262).applyQuaternion(qw), pos = k => c.clone().sub(L).addScaledVector(f, -k); for (let i = 0; i < 20; i++) { mainA(1, pos(.3 * (1 - i / 19) + .05)); pasx(1); } X.d[1] = 1; let i = 0; for (; i < 300 && !fin(); i++) { mainA(1, pos(Math.max(-.01, .05 - .0006 * i))); pasx(1); } X.d[1] = 0; pasx(2); return i; };
}"""


def casquebloc(L):
    """la salle d'opération au casque simulé : touches du bout du doigt, bras arraché à la main, scie, trois décharges, protocole complet"""
    j = L.joueur(760, 440); j.casque()
    for _ in range(240):
        j.js("() => pasx(4)"); j.page.wait_for_timeout(200)
        if j.js("() => JEU.bloc?.LB.pret === 1"): break
    else: raise AssertionError('la salle ne se prépare pas')
    j.js(INIT); j.js("async () => { window.AR = await import('./persos.js'); }"); j.js(GESTES); res = []
    verifie(j.js("() => nouveau(0)") == ['zombie', 1], 'poser et sangler du bout du doigt')
    def arracher(mult):
        verifie(j.js("() => saisirPt(() => osP(20), -1)") == 'membre', "la main ne prend pas celle du sujet")
        for _ in range(16):
            r = j.js("() => tirer([-1, .35, -.12], 20, .006)")
            if r['c'] > 1: return r
        raise AssertionError(f'le bras ne cède jamais : {r}')
    r = arracher(1); verifie(r['F'] > 700 and r['al'] > .1 and r['t'].startswith('Rupture'), f'arraché à la main : {r}'); res.append(f"{r['F']} N à la main"); j.js("() => lacheT()")
    verifie(j.js("() => prendreScie()") == 'scie', 'la scie ne se prend pas'); n = j.js("() => { const n = B.sujets().length; return scierOs(14, () => B.sujets().length > n); }"); t = j.js("() => LB.log[0].t"); verifie(n < 300 and 'scie' in t, f'la scie ne coupe pas : {t}'); res.append(f'cuisse sciée en {n / 72:.1f} s')
    j.js("() => { lacheT(); presse('choc', 60); presse('choc', 60); }"); verifie(j.js("() => LB.sg === 1 && LB.dc === 2"), 'deux décharges doivent le laisser sanglé'); j.js("() => presse('choc', 30)"); e = j.js("() => [LB.sg, LB.log[0].t]"); verifie(e[0] == 0 and 'réveillé' in e[1], f'troisième décharge : {e}')
    j.js("() => { JEU.P.sale = .8; ou(-14.6, 23.6, 0); for (let i = 0; i < 40; i++) { JEU.rig.position.z -= .03; pasx(1); } }"); verifie(j.js("() => JEU.P.sale") == 0, "l'arche ne nettoie pas")
    # le protocole, d'un bout à l'autre
    j.js("() => { lacheT(); presse('net', 30); while (LB.k !== 0) presse('ap', 22); presse('proto', 24); presse('poser', 110); presse('sangles', 80); }"); verifie(j.js("() => LB.pr.e") == 2, f'protocole, étape {j.js("() => LB.pr.e")}')
    j.js("() => saisirPt(() => osP(20), -1)")
    for _ in range(24):
        j.js("() => tirer([-1, .35, -.12], 12, .006)")
        if j.js("() => LB.pr.e") > 2: break
    for _ in range(4):   # une jambe peut pendre hors de la table quand on vient de tirer : on scie l'autre, et on revient à la charge
        j.js("() => { lacheT(); prendreScie(); }"); j.js("() => scierOs([14, 11].find(i => osP(i + 1).y > .76) ?? 14, () => LB.pr.e > 3)")
        if j.js("() => LB.pr.e") > 3: break
    verifie(j.js("() => LB.pr.e") == 4, f'coupe nette : étape {j.js("() => LB.pr.e")}'); j.js("() => { lacheT(); presse('traction', 10); }")
    for _ in range(20):
        j.js("() => pasx(50)")
        if j.js("() => LB.pr.e") > 4: break
    j.js("() => presse('net', 40)"); e = j.js("() => [LB.pr.e, LB.pr.t, LB.pr.note]"); verifie(e[0] == 6, f'protocole pas fini : {e}'); res.append(f'protocole en {e[1]} s, note {e[2]}')
    # chaque monstre tient sur la table
    for k, nom in ((1, 'gorille'), (2, 'ecorche'), (3, 'traqueuse'), (4, 'recousu')):
        j.js("k => { lacheT(); presse('net', 30); while (LB.k !== k) presse('ap', 22); presse('poser', 20); }", k)
        for _ in range(100):
            j.js("() => pasx(6)"); j.page.wait_for_timeout(100)
            if j.js("() => B.sujets().length > 0"): break
        j.js("() => { pasx(110); presse('sangles', 90); }"); p = j.js("() => [LB.sj.t, LB.sg, B.sujets().length, osP(0).y, osP(2).y]"); verifie(p[0] == nom and p[1] == 1 and p[2] == (3 if nom == "traqueuse" else 1) and .81 < p[3] < 1.21 and .81 < p[4] < 1.26, f'{nom} sur la table : {p}')
    verifie(not j.erreurs, f'erreurs : {j.erreurs[:2]}'); return ', '.join(res)
