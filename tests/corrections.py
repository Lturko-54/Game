"""Les corrections du rapport du 25 décembre 2026 : pause, décor caché hors de sa pièce, tunnel, mains arrachées, aides."""
from commun import *


def verifie(ok, texte):
    if not ok: raise AssertionError(texte)


BOUCLE = "async ([n, ms]) => { for (let i = 0; i < n; i++) { JEU.boucle(performance.now()); await new Promise(r => setTimeout(r, ms)); } }"
ETAT = "() => JSON.stringify([+JEU.G.t.toFixed(2), JEU.P.hp, [...JEU.ZS.values(), ...JEU.ZJ.values()].map(z => [z.id, +z.x.toFixed(2), +z.z.toFixed(2), z.et])])"


def pause(L):
    """seul : ouvrir les options, ou libérer la souris, arrête la partie dans toute l'histoire ; refermer la relance"""
    import json
    L.neuf(); j = L.joueur(); j.seul(); jusque([j], "() => JEU.G.ph === 'planque' && JEU.P.zone === 'planque'", quoi='la planque'); vus = []
    for nom, code, pret in (('chapitre 1', "JEU.phase('salon1')", "JEU.G.ph === 'salon1'"), ('laboratoire', "JEU.phase('labo', { dir: 1 })", "JEU.P.zone === 'labo'"), ('canopée', "JEU.phase('j1', { dir: 1 })", "JEU.P.zone === 'jungle'"), ('Backroom', "JEU.phase('chasse', { jeu: 'recit', niveau: 'couloirs', chap: 9, cp: 0 })", "JEU.P.zone === 'couloirs' && JEU.G.ch?.e === 'jeu'")):
        j.js(f"() => {{ {code}; }}"); jusque([j], f"() => {pret}", 260, nom); avancer([j], 30); j.js("() => { if (!document.pointerLockElement) document.getElementById('pause').hidden = true; }")
        t0 = j.js("() => JEU.G.t"); j.js(BOUCLE, [14, 45]); t1 = j.js("() => JEU.G.t"); j.js("() => { JEU.basculerMenu(); }"); j.js(BOUCLE, [3, 20]); a = j.js(ETAT); j.js(BOUCLE, [30, 45]); b = j.js(ETAT); j.js("() => { JEU.basculerMenu(); document.getElementById('pause').hidden = false; }"); j.js(BOUCLE, [3, 20]); c = j.js(ETAT); j.js(BOUCLE, [16, 45]); d = j.js(ETAT); j.js("() => { document.getElementById('pause').hidden = true; }"); j.js(BOUCLE, [14, 45]); t2 = j.js("() => JEU.G.t")
        verifie(t1 - t0 > .3, f'{nom} : le jeu ne tourne pas ({t1 - t0:.2f} s)'); verifie(a == b, f'{nom}, options ouvertes : {a[:160]} puis {b[:160]}'); verifie(c == d, f'{nom}, souris libérée : {c[:160]} puis {d[:160]}'); verifie(t2 - json.loads(d)[0] > .3, f'{nom} : la partie ne repart pas'); vus.append(nom)
    verifie(not j.erreurs, f'erreurs : {j.erreurs[:3]}'); return 'figé puis relancé : ' + ', '.join(vus)


def corrections(L):
    """rideau du couloir invisible ailleurs qu'à la planque ; zombie intouchable dans le tunnel ; sans mains, il ne blesse plus ; aucune flèche sans les aides"""
    L.neuf(); j = L.joueur(); j.seul(); jusque([j], "() => JEU.G.ph === 'planque' && JEU.P.zone === 'planque'", quoi='la planque')
    PLAQUE = "() => JEU.S.children.filter(o => o.visible && o.isMesh && o.geometry.type === 'BoxGeometry' && o.material.map?.image?.height === 256 && o.material.map.image.width === 16).length"
    j.js("() => { JEU.phase('j1', { dir: 1 }); }"); jusque([j], "() => JEU.P.zone === 'jungle'", 200, 'la canopée'); j.js("() => { JEU.teleporter(-9, 14, 0); }"); avancer([j], 12); verifie(j.js(PLAQUE) == 0, 'le rideau de la planque est planté dans la canopée')
    # sans aides : ni flèches, ni losange ; avec : un repère lumineux, et le chemin seulement à la demande
    F = "() => { const l = []; JEU.S.traverse(o => { if (o.visible && o.isInstancedMesh && o.geometry.type === 'ShapeGeometry' && o.count === o.count && o.material.color?.getHexString() === '7dffb8') l.push('flèches'); if (o.visible && o.isMesh && o.name === 'phare') l.push('phare'); }); return l.join(); }"
    verifie(j.js("() => JEU.OPT.aide") is False, "les aides doivent être coupées d'office"); j.js("() => { JEU.basculerTrace(); }"); avancer([j], 6); verifie(j.js(F) == '', f'sans aides, on voit : {j.js(F)}'); j.js("() => { JEU.OPT.aide = true; }"); avancer([j], 6); verifie(j.js(F) == 'phare', f'aides activées, en forêt : {j.js(F)}'); j.js("() => { JEU.basculerTrace(); }"); avancer([j], 6); verifie('flèches' in j.js(F), 'chemin demandé, rien au sol'); j.js("() => { JEU.OPT.aide = false; }")
    # le tunnel du salon : un zombie derrière le mur n'est ni touché, ni blessé
    j.js("() => { JEU.phase('salon1'); }"); jusque([j], "() => JEU.G.ph === 'salon1'", 80, 'chapitre 1'); j.js("() => { JEU.hote({ k: 'arme' }); }"); jusque([j], "() => [...JEU.ZS.values()].some(z => z.et === 's' && z.trou)", 260, 'un zombie dans le tunnel'); r = j.js("() => { const z = [...JEU.ZS.values()].find(z => z.et === 's' && z.trou), a = z.hp, c = z.cou; JEU.toucherZ(z, 3, 99, [0, 0, 1], 0, 1, undefined, 'hache'); JEU.toucherZ(z, 8, 99, [0, 0, 1], 0, 1, undefined, 'arrache'); return [z.hp === a, z.cou === c, z.et]; }"); verifie(r == [True, True, 's'], f'zombie touché dans le tunnel : {r}')
    jusque([j], "() => [...JEU.ZS.values()].some(z => z.et === 'm')", 200, 'il en sort'); r = j.js("() => { const z = [...JEU.ZS.values()].find(z => z.et === 'm'), a = z.hp; JEU.toucherZ(z, 2, 3, [0, 0, 1], 0, 1, undefined, 'lame'); return z.hp < a; }"); verifie(r, 'sorti du tunnel, il doit prendre des coups')
    # les deux mains arrachées : il te suit, mais ne blesse plus ; avec une main, si
    MAIN = """n => { const t = JEU.P.tete.p; JEU.ZS.clear(); JEU.P.hp = JEU.P.max; JEU.P.protege = 0; const z = JEU.creerZ('marcheur', t.x, 0, t.z - .5, 0, JEU.ZS, { et: 'm', zone: 'salon' }); sim(4); z.cou |= n; z.saigne = 0; z.hp = 999; for (let i = 0; i < 240; i++) { z.x = t.x; z.z = t.z - .55; z.et === 'x' && 0; sim(1); } return JEU.P.max - JEU.P.hp; }"""
    a, b = j.js(MAIN, 1 << 7), j.js(MAIN, 1 << 7 | 1 << 10); verifie(a > 0, f'avec une main, il doit blesser : {a}'); verifie(b == 0, f'sans mains, il blesse encore : {b}')
    verifie(not j.erreurs, f'erreurs : {j.erreurs[:3]}'); return f'rideau caché, tunnel protégé, une main : -{a:.0f}, aucune : 0, aides coupées d\'office'
