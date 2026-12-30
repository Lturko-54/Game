"""L'histoire refaite : un chapitre, une carte ; le départ les mains vides ; DARKMONKEY dans la canopée ; Léa aux commandes."""
from commun import *


def verifie(ok, texte):
    if not ok: raise AssertionError(texte)


OUTILS = """async () => { window.RE = (await import('./rencontre.js')).RE; window.CB = (await import('./chabot.js')).B; window.HI = await import('./histoire.js'); window.PI = await import('./pilote.js'); window.LAC = { M: await import('./camp.js') };
  window.touche = (k, n = 4) => { const c = { e: 'KeyE' }[k]; dispatchEvent(new KeyboardEvent('keydown', { code: c, key: k })); sim(n); dispatchEvent(new KeyboardEvent('keyup', { code: c, key: k })); };
  window.versCaisse = () => { const c = JEU.COF[0], t = c.g.position; JEU.teleporter(t.x - .95, t.z - .75, Math.atan2(-.95, -.75), t.y + .3); JEU.vue(Math.atan2(-.95, -.75), -.3); };
  window.taper = (d = 2.4) => { const z = RE.z; if (!z?.M) return; const e = z.M[2].elements; JEU.frapperZ(z, 2, d, JEU.V(.3, 0, 1), 1, JEU.V(e[12], e[13], e[14]), 'pistolet'); }; }"""
ETAT = "() => [JEU.G.ph, JEU.P.zone, RE.e, [...JEU.P.sac].length, JEU.G.pieces.join('')]"


def chapitres(L):
    """neuf chapitres ; les sauvegardes et les codes d'avant se convertissent, sans rien perdre"""
    import json
    def avec(o): return lambda p: p.add_init_script("if (!sessionStorage.getItem('v')) { sessionStorage.setItem('v', 1); localStorage.setItem('hm-histoire', " + json.dumps(json.dumps(o)) + "); }")
    L.neuf(); r = {}
    CAS = {'arrivé au siège': ({'f': {'1': {'d': 1, 't': 300}, '2': {'d': 1, 't': 700}, '3': {'d': 0, 't': 400}, '4': {'d': 0, 't': 200}}, 'i': {'5': {'p': 1300, 's': ['machette', 'pompe']}}, 'r': {'c': 5, 's': None}}, [1, 2], 3, 'siege'),
           'acte 1 fini': ({'f': {str(n): {'d': 2, 't': 100} for n in range(1, 7)}, 'i': {}, 'r': {'c': 7, 's': None, 'cp': 0}}, [1, 2, 3], 7, None),
           'histoire finie': ({'f': {str(n): {'d': 1, 't': 100} for n in range(1, 13)}, 'i': {}, 'r': None, 'sec': {'9': 7}}, [1, 2, 3, 7, 8, 9, 10, 11, 12], 0, None)}
    for nom, (o, finis, suite, et) in CAS.items():
        j = L.joueur(avant=avec(o)); j.js(OUTILS); v = j.js("() => { const b = HI.bits(); return [HI.CLES.filter(n => HI.finiDe(b, n)), HI.prochainDe(b), HI.reprise(3).et || null, HI.secretsDe(9)]; }"); verifie(v[0] == finis and v[1] == suite and (et is None or v[2] == et), f'{nom} : {v}'); r[nom] = v
        code = j.js("() => HI.codeSauve()"); k = L.joueur(); k.js(OUTILS); n = k.js("c => HI.lireCode(c)", code); verifie(n == len(finis) and k.js("() => { const b = HI.bits(); return HI.CLES.filter(n => HI.finiDe(b, n)); }") == finis, f'{nom} : le code {code} rend {n}'); L.fermer_joueurs()
    # un code noté en 10.7 : 12 chapitres finis, puis les trois premiers seulement
    j = L.joueur(); j.js(OUTILS); VIEUX = """f => { const AL = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', bin = (v, n) => Math.floor(v).toString(2).padStart(n, '0').slice(-n), M = '101100111010010110001101011100101001101110010110100011010111'.padEnd(100, '10'), ct = b => { let c = 0x5a; for (let i = 0; i < b.length; i += 5) c = (c * 31 + parseInt(b.slice(i, i + 5).padEnd(5, '0'), 2) * 7 + 13) & 255; return c; }; let b = '010' + bin(f, 12) + '01'.repeat(12) + bin(0, 52); b += bin(ct(b), 8) + '0'; b = [...b].map((x, i) => +x ^ +M[i]).join(''); let s = ''; for (let i = 0; i < 100; i += 5) s += AL[parseInt(b.slice(i, i + 5), 2)]; return s; }"""
    n = j.js("c => HI.lireCode(c)", j.js(VIEUX, 7)); verifie(n == 2, f'ancien code, trois chapitres finis sur la vieille liste : {n} (le 3 était la moitié de la canopée)'); n = j.js("c => HI.lireCode(c)", j.js(VIEUX, 4095)); verifie(n == 9, f'ancien code, histoire finie : {n}')
    verifie(j.js("() => HI.CLES.map(HI.rang)") == list(range(1, 10)), 'les numéros affichés'); return f"{len(CAS)} sauvegardes et 2 vieux codes convertis, 9 chapitres"


def ouvrir_caisse(j):
    """plus de caisse au camp : on arrive avec ses armes"""
    verifie(j.js("() => JEU.P.sac.has('machette') && JEU.P.sac.has('pistolet') && !JEU.P.malle && JEU.H.some(h => h.objet?.a === 'machette')"), f"les armes gardées : {j.js('() => [[...JEU.P.sac], JEU.H.map(h => h.objet?.a), !!JEU.P.malle]')}")


def prendre_machette(j):
    j.js("() => { versCaisse(); sim(3); touche('e'); }"); avancer([j], 24); verifie(j.js("() => JEU.P.sac.size === 1 && JEU.P.sac.has('machette') && JEU.G.arme && JEU.H.some(h => h.objet?.a === 'machette')"), f"machette seule : {j.js('() => [[...JEU.P.sac], JEU.H.map(h => h.objet?.a), JEU.G.arme]')}")


def canopee(L):
    """seul, au clavier : de l'arrivée au vol, avec le combat ; puis la suite démarre au chapitre 4"""
    L.neuf(); j = L.joueur(); j.seul(); jusque([j], "() => JEU.G.ph === 'planque' && JEU.P.zone === 'planque'", quoi='la planque'); j.js(OUTILS)
    # chapitre 1 et 2 : les mains vides aussi
    j.js("() => { JEU.phase('salon1'); }"); jusque([j], "() => JEU.G.ph === 'salon1'", quoi='chapitre 1'); avancer([j], 6); avancer([j], 60); verifie(j.js("() => JEU.ZS.size + JEU.ZJ.size === 0 && !JEU.G.arme"), 'aucun zombie avant la machette'); prendre_machette(j); jusque([j], "() => JEU.ZS.size + JEU.ZJ.size > 0", 200, 'le premier zombie, une fois armé')
    j.js("() => { HI.terminer(1, 1, 300); JEU.phase('labo'); }"); jusque([j], "() => JEU.P.zone === 'labo'", quoi='le laboratoire'); avancer([j], 6); verifie(j.js("() => !JEU.P.malle && JEU.H.some(h => h.objet?.a === 'machette')"), 'la machette doit rester en main au laboratoire')
    # la canopée : le camp, la caisse, une pièce, et il arrive
    j.js("() => { HI.terminer(2, 1, 300); JEU.P.sac.add('pompe'); JEU.phase('j1'); }"); jusque([j], "() => JEU.P.zone === 'jungle'", quoi='la canopée'); avancer([j], 8); x = j.js("() => JEU.P.tete.p.x"); verifie(x < -37, f'on arrive au camp : x = {x:.1f}'); verifie(j.js("() => HI.prochainDe(HI.bits())") == 3, 'chapitre 3 en cours'); ouvrir_caisse(j); verifie(j.js("() => JEU.P.sac.has('pompe')"), 'le fusil acheté avant est resté derrière')
    j.js("() => { JEU.P.protege = 1e9; JEU.teleporter(-9, .6, -1.5); JEU.hote({ k: 'piece', i: 0 }); }"); avancer([j], 4); verifie(j.js(ETAT)[4] == '0', 'première pièce'); jusque([j], "() => RE.e === 2", 260, 'il sort du bois'); jusque([j], "() => Math.hypot(CB.p.x - JEU.P.tete.p.x, CB.p.z - JEU.P.tete.p.z) < 5 || CB.et === 'capture'", 260, 'il vient sur le joueur'); verifie(j.js("() => JEU.ZJ.size") <= 2, 'les zombies le laissent passer')
    pv = j.js("() => RE.pv"); n = 0
    while j.js("() => RE.e") == 2 and n < 90: j.js("() => { taper(); sim(4); }"); n += 1
    verifie(j.js("() => RE.e") >= 3, f"il ne s'enfuit pas : {j.js('() => [RE.e, RE.pv]')}"); jusque([j], "() => RE.e === 4", 200, 'il disparaît'); verifie(j.js("() => !JEU.G.ch"), 'la chasse est rangée'); verifie(j.js("() => { const r = HI.reprise(3); return r.go === 1 && r.pi.join() === '0'; }"), f"point de reprise : {j.js('() => JSON.stringify(HI.reprise(3))')}")
    j.js("() => { JEU.hote({ k: 'piece', i: 1 }); }"); jusque([j], "() => JEU.G.ph === 'j2'", 120, 'deux pièces et lui parti : au temple'); verifie(j.js("() => HI.reprise(3).et") == 'j2', 'reprise au temple'); j.js("() => { JEU.hote({ k: 'piece', i: 2 }); JEU.hote({ k: 'radio' }); }"); jusque([j], "() => JEU.G.ph === 'siege'", quoi='le siège')
    j.js("() => { JEU.G.sig = 99.5; JEU.teleporter(0, JEU.monde().TZ + .9, 0, JEU.monde().sommet + .8); }"); jusque([j], "() => JEU.G.ph === 'fin'", 120, "l'hélico"); jusque([j], "() => PI.pilote()?.g.visible", 120, 'Léa aux commandes'); avancer([j], 30); verifie(j.js("() => LAC.M.fusees()?.visible === true"), 'les fusées rouges'); verifie(j.js("() => PI.pilote().mc.visible"), 'son micro-casque, dans l\'hélico')
    j.js("() => { JEU.teleporter(0, JEU.monde().TZ + 2.6, Math.PI, JEU.monde().sommet + .8); }"); jusque([j], "() => JEU.P.zone === 'vol'", 160, 'on monte à bord'); jusque([j], "() => JEU.G.ph === 'vol'", 60, 'le vol'); verifie(j.js("() => HI.finiDe(HI.bits(), 3) && HI.prochainDe(HI.bits()) === 7"), 'chapitre 3 terminé'); avancer([j], 12); d = j.js("() => { const p = PI.pilote().g.getWorldPosition(JEU.V()), t = JEU.P.tete.p, f = JEU.V(0, 0, -1).applyQuaternion(JEU.P.tete.q); p.y += 1.2; const e = p.sub(t); return [e.length(), e.normalize().dot(f)]; }"); verifie(d[0] < 1.6 and d[1] > .6, f'à bord, on voit Léa : {d}')
    j.js("() => { JEU.hote({ k: 'zap' }); }"); jusque([j], "() => JEU.G.ph === 'gagne'", quoi='fin du chapitre'); avancer([j], 60); j.js("() => { JEU.hote({ k: 'suite' }); }"); jusque([j], "() => JEU.G.ph === 'chute' && PI.pilote().g.visible", quoi='chapitre 4'); avancer([j], 20)
    # rejouer un chapitre fini repart du début ; reprendre au temple y va tout droit
    j.js("() => { JEU.phase('planque'); }"); jusque([j], "() => JEU.G.ph === 'planque' && JEU.P.zone === 'planque'", quoi='retour'); j.js("() => { JEU.phase('j2', { dir: 1, pi: [0, 1], go: 1 }); }"); jusque([j], "() => JEU.G.ph === 'j2' && JEU.P.zone === 'jungle'", quoi='au temple'); avancer([j], 6); r = j.js("() => [JEU.P.sac.size > 1, JEU.H.some(h => h.objet), JEU.P.tete.p.x > -6, !JEU.P.malle]"); verifie(r == [True] * 4, f'reprise au temple, armé : {r}')
    verifie(not j.erreurs, f'erreurs : {j.erreurs[:3]}'); return f'mains vides puis armé aux chapitres 1, 2 et 3 ; DARKMONKEY fuit après {n} coups ({pv:.0f} points) ; temple, siège, Léa pilote, chapitre 4'


def canopee2(L):
    """à deux, puis un troisième arrive en plein combat : même monstre, même vie, chacun sa caisse"""
    L.neuf(); g = L.groupe(2); a, b = g; [q.js(OUTILS) for q in g]; a.js("() => { JEU.phase('j1', { dir: 1 }); }"); jusque(g, "() => JEU.G.ph === 'j1' && JEU.P.zone === 'jungle'", 200, 'la canopée'); avancer(g, 8); ouvrir_caisse(a); ouvrir_caisse(b); d = b.js("() => [...JEU.autres.values()].map(q => Math.hypot(q.tete.p.x - JEU.P.tete.p.x, q.tete.p.z - JEU.P.tete.p.z))"); [q.js("() => { JEU.P.protege = 1e9; }") for q in g]
    b.js("() => { JEU.teleporter(-8, 1, -1.5); JEU.hote({ k: 'piece', i: 0 }); }"); a.js("() => { JEU.teleporter(3, 7, 0); }"); jusque(g, "() => RE.e === 2 && !!RE.z", 300, 'il est là chez les deux'); jusque([a, b], "() => { const n = JEU.S.children.length; return RE.z.M && RE.z.x !== 0; }", 160, 'son corps chez les deux')
    for _ in range(4): b.js("() => { taper(3); }"); avancer(g, 3)
    avancer(g, 10); pa, pb = a.js("() => RE.pv"), b.js("() => RE.pv"); verifie(abs(pa - pb) < .6 and pa < a.js("() => RE.pvm"), f'même vie chez les deux : {pa}, {pb}'); verifie(len(a.js("() => RE.z.pl.map(p => p.length)")) == len(b.js("() => RE.z.pl.map(p => p.length)")), 'mêmes plaies')
    c = L.arrivant(); c.js("() => document.getElementById('ec').click()"); c.arreter(); c.js(OUTILS); g.append(c); jusque(g, "() => JEU.G.ph === 'j1' && JEU.P.zone === 'jungle'", 300, 'le troisième dans la canopée'); jusque(g, "() => RE.e >= 2 && !!RE.z || RE.e === 4", 260, 'il voit le monstre'); avancer(g, 6); verifie(c.js("() => RE.e") == a.js("() => RE.e"), 'même étape'); verifie(c.js("() => JEU.P.sac.has('machette') && !JEU.P.malle"), 'le nouveau arrive armé'); c.js("() => { JEU.P.protege = 1e9; }")
    n = 0
    while a.js("() => RE.e") == 2 and n < 120: c.js("() => { taper(4); }"); avancer(g, 2); n += 1
    jusque(g, "() => RE.e === 4 && !JEU.G.ch", 260, 'parti chez les trois'); c.js("() => { JEU.hote({ k: 'piece', i: 1 }); }"); jusque(g, "() => JEU.G.ph === 'j2'", 160, 'au temple, tous les trois')
    for q in g: verifie(not q.erreurs, f'erreurs : {q.erreurs[:3]}')
    return f'même monstre chez deux puis trois joueurs, parti après {n + 4} coups'


def casquecanopee(L):
    """au casque : armes en main, le monstre attrape, on secoue les bras, il s'enfuit ; à bord de l'hélico"""
    L.neuf(); j = L.joueur(); j.casque(); j.js(OUTILS); j.js("() => { JEU.phase('j1', { dir: 1 }); }")
    for _ in range(160):
        if j.js("() => JEU.G.ph === 'j1' && JEU.P.zone === 'jungle'"): break
        j.js("() => pasx(3)"); j.page.wait_for_timeout(120)
    j.js("() => pasx(20)"); r = j.js("() => [[...JEU.P.sac], JEU.H.map(h => h.objet?.a || null)]"); verifie(r[1][0] == 'pistolet' and r[1][1] == 'machette', f'armes en main à l\'arrivée : {r}')
    j.js("() => { JEU.teleporter(-9, .6, -1.5); JEU.hote({ k: 'piece', i: 0 }); }")
    for _ in range(260):
        if j.js("() => RE.e === 2"): break
        j.js("() => pasx(3)"); j.page.wait_for_timeout(100)
    tenu = 0
    for _ in range(300):
        j.js("() => { JEU.P.hp = 100; pasx(3); }")
        if j.js("() => !!JEU.P.tenu"): tenu = 1; break
        if j.js("() => JEU.G.t") > 200: break
    verifie(tenu, f"il n'attrape pas : {j.js('() => [CB.et, RE.e]')}"); n = 0
    # secouer la tête ne sert à rien, avec ou sans bras ; sans bras, ce sont les gâchettes
    r = j.js("""() => { const P = JEU.P, L = P.tenu, t = [...X.t], r = [], tete = n => { L.eff = .3; for (let i = 0; i < n; i++) { X.t = [t[0] + .12 * Math.sin(i * .6), t[1], t[2]]; JEU.P.hp = 100; pasx(1); } X.t = t; return +(L.eff - .3).toFixed(3); };
      r.push(tete(50)); P.perdu |= 3; r.push(tete(50)); L.eff = .1; for (let i = 0; i < 6; i++) { X.d = [1, 1]; pasx(3); X.d = [0, 0]; pasx(3); } r.push(+(L.eff - .1).toFixed(3), P.tenu === L); P.perdu &= ~3; L.eff = 0; return r; }""")
    verifie(r[0] <= 0 and r[1] <= 0, f'la tête compte encore : {r}'); verifie(r[2] > .15 and r[3], f'les gâchettes ne libèrent pas sans bras : {r}')
    while j.js("() => RE.e") == 2 and n < 90: j.js("() => { taper(3); pasx(4); }"); n += 1
    for _ in range(300):
        if j.js("() => RE.e === 4"): break
        j.js("() => pasx(4)")
    verifie(j.js("() => RE.e === 4 && !JEU.P.tenu"), f"état : {j.js('() => [RE.e, !!JEU.P.tenu]')}"); verifie(not j.erreurs, f'erreurs : {j.erreurs[:3]}'); return f'armes en main, attrapé puis lâché, il fuit après {n} coups'


def treuil(L):
    """à deux : les rondins lâchés ne remontent plus seuls, on les retend à la manivelle, et un ami qui arrive voit le même piège"""
    L.neuf(); g = L.groupe(2); a, b = g; a.js("() => { JEU.phase('j1', { dir: 1 }); }"); jusque(g, "() => JEU.G.ph === 'j1' && JEU.P.zone === 'jungle'", 200, 'la canopée'); [q.js("() => { JEU.P.protege = 1e9; }") for q in g]; avancer(g, 8)
    b.js("() => { JEU.hote({ k: 'cor', i: 0 }); JEU.hote({ k: 'cor', i: 1 }); }"); avancer(g, 60); t = [q.js("() => JEU.piege.tendu") for q in g]; verifie(t == [0, 0], f'lâchés chez les deux : {t}')
    avancer(g, 90); t0 = a.js("() => JEU.piege.t0"); b.js("() => { JEU.hote({ k: 'cor', i: 0 }); JEU.hote({ k: 'cor', i: 1 }); }"); avancer(g, 6); verifie(a.js("() => JEU.piege.tendu") == 0 and a.js("() => JEU.piege.t0") == t0, 'relâché sans être retendu')
    for _ in range(4): b.js("() => { JEU.hote({ k: 'tre', d: .125 }); }"); avancer(g, 3)
    c = L.arrivant(); c.js("() => document.getElementById('ec').click()"); c.arreter(); g.append(c); jusque(g, "() => JEU.G.ph === 'j1' && JEU.P.zone === 'jungle'", 300, 'le troisième'); avancer(g, 6); t = [q.js("() => JEU.piege.tendu") for q in g]; verifie(t == [.5] * 3, f'à moitié tendu chez les trois : {t}')
    for q in (a, b, c, b): q.js("() => { JEU.hote({ k: 'tre', d: .125 }); }"); avancer(g, 4)
    t = [q.js("() => JEU.piege.tendu") for q in g]; verifie(t == [1] * 3, f'tendu chez les trois : {t}'); a.js("() => { JEU.hote({ k: 'cor', i: 0 }); }"); b.js("() => { JEU.hote({ k: 'cor', i: 1 }); }"); avancer(g, 6); t = [q.js("() => JEU.piege.tendu") for q in g]; verifie(t == [0] * 3, f'il ressert : {t}')
    for i, q in enumerate(g): verifie(not q.erreurs, f'erreur chez le joueur {i + 1} : {q.erreurs[:2]}')
    return 'lâché, pas de second lâcher sans treuil, retendu à trois, relâché'


def casquetreuil(L):
    """au casque simulé : la main serre la poignée et tourne ; en arrière le cliquet retient ; en lâchant rien ne redescend"""
    L.neuf(); j = L.joueur(); j.casque(); j.js("() => { JEU.phase('j1', { dir: 1 }); }")
    for _ in range(200):
        j.js("() => pasx(2)"); j.page.wait_for_timeout(60)
        if j.js("() => JEU.G.ph === 'j1' && JEU.P.zone === 'jungle'"): break
    r = j.js("""async () => { const TR = await import('./treuil.js'), J = JEU, V = J.V, C = TR.lieuTreuil(), r = []; J.P.protege = 1e9; pasx(20); J.piege.tendu = 0; J.piege.t0 = -50; X.yaw = 0; J.teleporter(-4.58, C.z + .85, 0); J.P.vel.set(0, 0, 0); pasx(10);
      const main = a => { mainA(1, V(C.x + Math.sin(a) * .27, C.y + Math.cos(a) * .27, C.z + .31)); pasx(1); }; for (let i = 0; i < 8; i++) main(0); X.g[1] = 1; main(0); main(0); r.push(!!J.H[1].treuil);
      let a = 0; const tours = (n, s) => { for (let i = 0; i < 40 * n; i++) { a += s * Math.PI * 2 / 40; main(a); } r.push(+J.piege.tendu.toFixed(2)); }; tours(1, 1); tours(.5, -1); X.g[1] = 0; pasx(60); r.push(+J.piege.tendu.toFixed(2)); return r; }""")
    verifie(r[0], f'la main ne prend pas la poignée : {r}'); verifie(.2 <= r[1] <= .28, f'un tour de manivelle : {r}'); verifie(r[2] >= r[1] and r[3] >= r[2], f'le cliquet ne retient pas : {r}'); verifie(not j.erreurs, j.erreurs[:2]); return f'un tour = {r[1]:.2f}, en arrière {r[2]:.2f}, lâchée {r[3]:.2f}'


def casquechute(L):
    """dans l'hélico, au casque : il se débat et tend un bras ; le pied-de-biche se décroche, la barre monte à chaque coup sur les mains, il saigne sans rien perdre, puis lâche"""
    L.neuf(); j = L.joueur(); j.casque(); j.js("() => { JEU.phase('chute', { dir: 1 }); }"); j.js("async () => { window.CH = (await import('./chute.js')); window.C7 = CH.CHUTE; window.GO = (await import('./chasse.js')).gor; pasx(20); JEU.G.t = 14.5; }")
    for _ in range(30): j.js("() => pasx(6)"); j.page.wait_for_timeout(15)
    r = j.js("""() => { const J = JEU, V = J.V, h = J.H[1], r = {}; const c = CH.interChute()[0]; if (!c) return { erreur: 'pas de pied-de-biche', t: J.G.t }; mainA(1, c.p); pasx(2); mainA(1, CH.interChute()[0].p); X.g[1] = 1; pasx(2); r.pris = h.objet?.k; X.g[1] = 0; pasx(3); r.garde = h.objet?.k;
      /* il bouge : l'amplitude de son torse en 4 secondes, sans frapper */ const mx = [], hel = J.helico_ ? 0 : 0; let bras = 0, hp0 = J.P.hp; for (let i = 0; i < 72 * 9; i++) { pasx(1); const p = GO(9).c.clone(); mx.push(p.y); if (C7.bras) bras = 1; } r.bouge = +(Math.max(...mx) - Math.min(...mx)).toFixed(2); r.bras = bras; r.hp = [hp0, J.P.hp];
      let n = 0, f = 0; const jj = []; while (!C7.l && f < 72 * 30) { const u = (f % 40) / 40, i = C7.bras ? C7.bras.i : (n >> 1) & 1, m = C7.mp[i].clone(), k = u < .5 ? 0 : u < .75 ? (u - .5) / .25 : 1 - (u - .75) / .25; /* le bout de la barre descend sur la main */ const q = new (J.P.tete.q.constructor)().setFromUnitVectors(J.AX, V(.7, 0, 0).applyAxisAngle(V(0, 1, 0), J.rig.rotation.y + Math.PI / 2).normalize()); X.q[1] = [0, 0, 0, 1]; const b = J.AX.clone().multiplyScalar(.43).applyQuaternion(h.q); mainA(1, m.clone().sub(b).add(V(0, .5 * (1 - k), 0))); const a = C7.j; pasx(1); if (C7.j > a + .02) { n++; jj.push(+C7.j.toFixed(2)); } f++; }
      r.coups = n; r.l = C7.l; r.s = +(f / 72).toFixed(1); r.traces = C7.tr.length; r.perdu = GO(9).perdu; pasx(60); return r; }""")
    verifie('erreur' not in r and r['pris'] == r['garde'] == 'pied7' and r['bras'] and r['bouge'] > .25 and r['l'] and 6 <= r['coups'] <= 20 and r['traces'] and not r['perdu'], f'{r}'); verifie(not j.erreurs, j.erreurs[:2]); return f'{r}'


def casquenage(L):
    """au casque simulé, sans joystick : la brasse fait avancer, les bras immobiles non ; les grenouilles préviennent, sautent à l'approche, font du bruit, reviennent, et aucun tir ne les tue"""
    L.neuf(); j = L.joueur(); j.casque(); j.js("() => { JEU.phase('j1', { dir: 1 }); }")
    for _ in range(100):
        j.js("() => pasx(2)"); j.page.wait_for_timeout(40)
        if j.js("() => JEU.P.zone === 'jungle'"): break
    r = j.js("""async () => { const J = JEU, P = J.P, V = J.V, MA = await import('./mare.js'), SO = await import('./son.js'), r = {}, sons = {}; SO.ecouterSons(n => { sons[n] = (sons[n] || 0) + 1; }); P.protege = 1e9;
      const mettre = () => { J.teleporter(30, 3, -Math.PI / 2); pasx(4); for (let i = 0; i < 80 && !P.sous; i++) { P.vel.y = -1.5; pasx(1); } P.vel.set(0, 0, 0); P.air = 30; };
      mettre(); r.bulles = MA.bullesVives(); X.m = [[-.2, 1.3, -.3], [.2, 1.3, -.3]]; pasx(5); P.vel.set(0, 0, 0); const a = P.tete.p.clone(); pasx(120); r.immobile = +Math.hypot(P.tete.p.x - a.x, P.tete.p.z - a.z).toFixed(2);
      mettre(); const b = P.tete.p.clone(), n = 72 * 1.4; for (let k = 0; k < n * 3; k++) { const u = k / n % 1; let x, z; if (u < .45) { const t = u / .45; z = -.62 + .52 * t; x = .12 + .42 * Math.sin(t * 2.6); } else if (u < .62) { const t = (u - .45) / .17; z = -.1 - .06 * t; x = .12 + .217 * (1 - t); } else { z = -.16 - .46 * (u - .62) / .38; x = .12; } X.m = [[-x, 1.3, z], [x, 1.3, z]]; P.air = 30; pasx(1); } r.brasse = +(P.tete.p.x - b.x).toFixed(2);
      J.teleporter(22, 3, -Math.PI / 2); pasx(60); const M = MA.mare(), g = M.gr.find(g => g.et === 'pose'), c0 = sons.coa || 0; r.grenouilles = M.gr.length; r.feuilles = M.F.length; const d = V(25 - g.p.x, 0, 3 - g.p.z).normalize(); J.teleporter(g.p.x + d.x * 2.4, g.p.z + d.z * 2.4, 0); for (let i = 0; i < 40 && g.et === 'pose' && !g.av; i++) pasx(1); r.previent = g.av; r.coa = (sons.coa || 0) - c0; J.teleporter(g.p.x + d.x * .9, g.p.z + d.z * .9, 0); pasx(12); r.saut = g.et; pasx(60); r.eau = g.et;
      J.teleporter(10, 3, 0); g.at = 1; for (let i = 0; i < 40 && g.et !== 'pose'; i++) pasx(20); r.revient = g.et; J.explosion?.(g.p.clone()); MA.effrayer(g.p, 25); pasx(3); r.peur = M.gr.filter(g => g.et === 'saut').length; r.reste = M.gr.length; SO.ecouterSons(null); return r; }""")
    ok = r['immobile'] < .6 and r['brasse'] > 2 and r['bulles'] > 10 and r['previent'] and r['coa'] and r['saut'] == 'saut' and r['eau'] == 'fond' and r['revient'] == 'pose' and r['peur'] > 0 and r['reste'] == r['grenouilles']
    verifie(ok, f'eau : {r}'); verifie(not j.erreurs, f'erreurs : {j.erreurs[:3]}'); return f'{r}'
