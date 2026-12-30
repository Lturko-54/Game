"""Le stand de tir, les ballons du décor et les bruits d'impact."""
import json
from commun import *



def verifie(ok, texte):
    if not ok: raise AssertionError(texte)


def stand(L):
    """le stand à deux : on prend la carabine sur le comptoir, le bouton lance la séance, mêmes cibles, mêmes scores, la vraie arme touche"""
    L.neuf(); g = L.groupe(2); a, b = g; dedans(g)
    for j in g: j.js("async () => { JEU.P.protege = 1e9; window.ST = (await import('./stand.js')).essaiStand; }")
    b.js("() => { JEU.teleporter(-25.4, 14.4, Math.PI, 1.5); }"); a.js("() => { JEU.teleporter(-23.4, 14.4, Math.PI, 1.5); }"); avancer(g, 30)
    m = b.js("async () => { const D = await import('./ballons.js'); return D.interDecor().map(o => o.mot); }"); verifie('prendre la carabine' in m and 'prendre le pistolet' in m and 'lancer la séance de tir' in m, f'sur le comptoir : {m}')
    b.js("async () => { const D = await import('./ballons.js'); D.interDecor().find(o => /carabine/.test(o.mot)).agir(JEU.H[1]); }"); avancer(g, 20); verifie(b.js("() => JEU.H[1].objet?.a") == 'carabine', 'la carabine ne vient pas en main')
    b.js("async () => { const D = await import('./ballons.js'); D.interDecor().find(o => /séance/.test(o.mot)).agir(); }"); jusque(g, "() => ST.E.t0 >= 0", 30, 'la séance commence chez les deux'); s = [j.js("() => JSON.stringify(ST.E.l.map(q => [q.t, q.c, q.k, q.z]))") for j in g]; verifie(s[0] == s[1], 'pas les mêmes cibles'); jusque(g, "() => ST.tps() > .2", 90, 'le compte à rebours')
    viser = "() => { const c = [...ST.debout()].find(c => c.a > .95 && !c.q.h && c.q.k !== 3); if (!c) return 0; const t = JEU.P.tete.p, x = c.x - t.x, y = 1.375 - t.y, z = c.z - t.z; JEU.vue(Math.atan2(-x, -z), Math.atan2(y, Math.hypot(x, z))); return 1; }"
    for k in range(120):
        for j in g: j.js(viser)
        b.js("() => { JEU.H[1].tir = true; }"); avancer(g, 1); b.js("() => { JEU.H[1].tir = false; }"); avancer(g, 3)
        if len(b.js("() => Object.values(ST.E.pts).filter(v => v > 30)")): break
    p = [j.js("() => JSON.stringify(ST.E.pts)") for j in g]; verifie(json.loads(p[0]) and p[0] == p[1], f'scores différents ou vides : {p}')
    n = b.js("() => { const q = ST.E.l.findIndex(q => q.k === 3); return q; }"); jusque(g, "() => ST.E.t0 < 0", 900, 'la séance finit'); verifie(b.js("() => ST.E.rec") > 0, 'pas de record')
    for j in g: verifie(not j.erreurs, f'erreurs : {j.erreurs[:2]}')
    return f'{len(json.loads(s[0]))} cibles, scores {p[0]}, singe ami en position {n}'


def ballons(L):
    """la Backroom à deux : un ballon gonflé se pousse, se prend, s'envole, éclate sous une balle ; un ballon de cuir roule ; pareil chez l'autre"""
    L.neuf(); g = L.groupe(2); a, b = g
    a.js("() => { const c = JEU.choix(); c.jeu = 'chabot'; c.niveau = 'couloirs'; JEU.hote({ k: 'lancer' }); }"); jusque(g, "() => JEU.P.zone === 'couloirs' && JEU.G.ch?.e === 'jeu'", 260, 'la Backroom')
    for j in g: j.js("async () => { JEU.P.protege = 1e9; window.BL = await import('./ballons.js'); window.B_ = () => BL.essaiDecor.ici(); }")
    n = [j.js("() => [B_().length, B_().filter(b => b.fil).length]") for j in g]; verifie(n[0] == n[1] and n[0][1] == 23, f'ballons : {n}')
    pr = "i => { const b = B_()[i]; JEU.teleporter(b.o.x + .5, b.o.z, Math.PI / 2, 1.4); }"; i = b.js("() => B_().findIndex(b => b.fil)")
    b.js(pr, i); a.js("i => { const b = B_()[i]; JEU.teleporter(b.o.x + 2.5, b.o.z, Math.PI / 2, 1.4); }", i); avancer(g, 10)
    b.js("i => { const b = B_()[i]; b.v.set(-2, 0, 0); b.t = -9; }", i); avancer(g, 6); d = b.js("i => { const b = B_()[i]; return Math.hypot(b.c.x - b.o.x, b.c.z - b.o.z); }", i); verifie(.05 < d < 1.35, f'poussé, il penche : {d}')
    b.js("i => { const p = B_()[i]; BL.interDecor().filter(o => /ficelle/.test(o.mot)).sort((x, y) => x.p.distanceTo(p.c) - y.p.distanceTo(p.c))[0].agir(JEU.H[1]); }", i); avancer(g, 12); e = [j.js("() => B_().filter(b => b.et === 'main').map(b => b.i)") for j in g]; verifie(e[0] == e[1] and len(e[0]) == 1, f'pris, vu par les deux : {e}'); k = e[0][0]
    b.js("() => JEU.lacher(JEU.H[1], 1)"); avancer(g, 60, 3); y = [j.js("k => { const b = B_()[k]; return [b.et, b.c.y]; }", k) for j in g]; verifie(all(v[0] == 'libre' and v[1] > 1.7 for v in y), f'lâché, il monte : {y}')
    b.js("k => { const p = B_()[k].c, o = JEU.P.tete.p.clone(), d = p.clone().sub(o).normalize(); window.touche = !!BL.tirDecor(o, d, 40); }", k); avancer(g, 8); x = [j.js("k => B_()[k].et", k) for j in g]; verifie(x == ['mort', 'mort'], f'une balle le fait éclater : {x}')
    c = b.js("() => B_().findIndex(b => !b.fil)"); b.js("i => { const b = B_()[i]; JEU.teleporter(b.o.x, b.o.z + 1.2, 0, 1.4); const o = JEU.P.tete.p.clone(); BL.tirDecor(o, b.c.clone().sub(o).normalize(), 9); }", c); avancer(g, 40, 2); r = [j.js("i => { const b = B_()[i]; return b.c.distanceTo(b.o); }", c) for j in g]; verifie(min(r) > .3, f'le ballon de cuir ne roule pas : {r}')
    for j in g: verifie(not j.erreurs, f'erreurs : {j.erreurs[:2]}')
    return f'{n[0][1]} gonflés, penché de {d:.2f} m, monté à {y[0][1]:.1f} m, éclaté, ballon de cuir roulé à {r[0]:.1f} m'


def impacts(L):
    """dans la sandbox : métal, bois et béton ne rendent pas le même son"""
    L.neuf(); j = L.joueur(); j.seul(); dedans([j]); j.js("async () => { window.IM = await import('./impact.js'); window.MO = await import('./monde.js'); window.SO = await import('./son.js'); }")
    r = j.js("""() => { const V = JEU.V, t = (o, d) => { const v = V(...d).normalize(), p = V(...o), l = MO.rayon(p, v, 60); return IM.nature(p.addScaledVector(v, l)); }; const t0 = performance.now(), l = { comptoir: t([-27.6, 1.4, 15.35], [0, -1, 0]), sol: t([-26, 1.4, 12], [0, -1, 0]), mur: t([-33, 1.5, 18], [0, 0, 1]), tole: t([-50, 6, 15], [0, 0, 1]), poutre: t([-25.4, 1.2, 35], [0, 0, 1]) }; l.ms = (performance.now() - t0) / 5; return l; }""")
    verifie(r['comptoir'] == 'bois' and r['sol'] == 'beton' and r['mur'] == 'beton' and r['tole'] == 'metal' and r['poutre'] in ('bois', 'metal'), f'matières : {r}'); verifie(not j.erreurs, f'erreurs : {j.erreurs[:2]}'); return str(r)
