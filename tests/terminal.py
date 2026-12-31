"""Le terminal au poignet : pages, achats, options, carte de chaque niveau, et le doigt sur le bracelet au casque."""


def verifie(ok, texte):
    if not ok: raise AssertionError(texte)


def sain(*joueurs):
    for i, j in enumerate(joueurs): verifie(not j.erreurs, f'erreur chez le joueur {i + 1} : {j.erreurs[:2]}')


OUTILS = """() => { const J = JEU, T = J.terminal; window.TT = {
  /* regarde une zone de la fenêtre puis clique, comme avec la souris */
  clic: (texte) => { const z = T.Z.find(z => z.nom === texte) || T.Z[texte]; if (!z) return 'zone absente : ' + texte; const [x, y, w, h] = z.b; T.E.tir = 0; z.glisse ? z.glisse.poser(z.x ?? x + w / 2) : z.agir?.(z.x ?? x + w / 2, z.y ?? y + h / 2); if (T.E.page) T.redessiner(); return 'ok'; },
  zone: (x, y) => T.Z.findIndex(z => x >= z.b[0] && x <= z.b[0] + z.b[2] && y >= z.b[1] && y <= z.b[1] + z.b[3]) }; }"""


def terminal(L):
    """V ouvre le dépôt ; acheter marche en plein chapitre, pas dans la planque ; le son se règle ; rien ne s'ouvre à la fin d'un chapitre"""
    j = L.joueur(avant=lambda p: p.add_init_script("localStorage['hm-histoire'] ||= JSON.stringify({ v: 2, f: { 1: { d: 0, t: 0 } } })")).seul(); j.js(OUTILS); r = j.js("""() => { const J = JEU, T = J.terminal, r = {}, V = c => dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyV', key: 'v', bubbles: true })) || dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyV' })); const touche = () => { V(); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyV', key: 'v' })); sim(3); };
      J.phase('planque'); sim(10); J.P.pts = 9999; J.ouvrirTerminal('depot'); r.planque = T.Z.length; T.E.choix = null; J.acheter({ k: 'hache', prix: 1200 }); r.pasIci = J.P.pts === 9999; r.ph = [J.G.ph, J.P.pts]; J.fermerTerminal();
      J.phase('labo', { dir: 1 }); sim(20); J.P.pts = 2650; r.suite = []; for (let i = 0; i < 4; i++) { touche(); r.suite.push(T.E.page); } r.pause = !!J.G.menu;
      J.ouvrirTerminal('depot'); r.pauseD = !!J.G.menu; sim(3); const k = TT.zone(130 + 224, 106 + 248 + 50); TT.clic(k); r.choix = T.E.choix.k; TT.clic(TT.zone(1150, 430)); r.pts = J.P.pts; r.a = J.P.sac.has('katana'); TT.clic(TT.zone(1150, 430)); r.pts2 = J.P.pts;
      r.sauve = JSON.parse(localStorage['hm-histoire'] || '{}').r?.s?.s?.includes('katana'); TT.clic(TT.zone(300, 505)); r.rayon = T.E.rayon; T.E.rayon = 0; J.fermerTerminal();
      J.ouvrirTerminal('sac'); r.sac = J.P.sac.size; T.E.sac = 'katana'; T.redessiner(); TT.clic(TT.zone(1150, 430)); r.main = J.H[1].objet?.a; J.fermerTerminal(); r.ferme = !T.F.g.visible && !J.G.menu;
      J.ouvrirTerminal('menu'); T.E.ong = 1; T.redessiner(); r.regle = T.Z.filter(z => z.glisse).length; const z = T.Z.find(z => z.glisse?.nom === 'Musique'); z.glisse.poser(440); r.mus0 = J.OPT.mus; z.glisse.poser(1190); r.mus1 = J.OPT.mus; J.basculerMenu(); return r; }""")
    verifie(r['pasIci'], f'achat accepté dans la planque : {r}'); verifie(r['suite'] == ['depot', 'carte', 'sac', ''], f'la touche V : {r}'); verifie(not r['pause'] and r['pauseD'], f'pause : {r}')
    verifie(r['choix'] == 'katana' and r['a'] and r['pts'] == 850 and r['pts2'] == 850, f'achat du katana : {r}'); verifie(r['sauve'], f"l'achat n'est pas dans la sauvegarde : {r}"); verifie(r['rayon'] == 1, r); verifie(r['main'] == 'katana' and r['ferme'], f'sac : {r}'); verifie(r['regle'] == 4 and r['mus0'] == 0 and r['mus1'] == 1, f'réglages du son : {r}'); sain(j)
    return f"katana acheté au laboratoire, sauvegardé et pris en main, {r['regle']} réglages de son"


def cartesterminal(L):
    """la carte de chaque niveau se relève ; un point touché devient un repère au bon endroit"""
    j = L.joueur().seul(); t = []
    for z in ('labo', 'jungle', 'arene', 'planque', 'couloirs', 'ecole', 'complexe', 'epave'):
        r = j.js("""async z => { const J = JEU; if (['couloirs', 'ecole', 'complexe'].includes(z)) await (await import('./niveau.js')).chargerNiveau(z, J.S); if (z === 'epave') await (await import('./chap7.js')).preparer(); J.phase(z === 'labo' ? 'labo' : 'j1', { dir: 1 }); J.allerZone(z); sim(30); J.ouvrirTerminal('carte'); const t0 = performance.now(); let c, n = 0; do { sim(6); c = J.carteRelevee(); n++; } while (c && c.reste > 0 && performance.now() - t0 < 9000);
          const T = J.terminal.E; T.nord = 1; T.zoom = 1; J.terminal.redessiner(); const m = J.terminal.Z.find(q => q.plat); m.agir(m.b[0] + 352 + 176, m.b[1] + 352); const p = J.pointsCarte(), q = p.find(q => q.t === 'mien')?.p, e = q ? [q.x - J.P.tete.p.x, q.z - J.P.tete.p.z] : null; T.nord = 0; J.fermerTerminal(); return { c, n, e, noms: p.filter(q => q.t === 'nom').length, zone: J.P.zone }; }""", z)
        verifie(r['c'] and r['c']['sol'] > 900 and r['c']['mur'] > 60 and (z != 'planque' or r['c']['sol'] > 9000), f'{z} : carte vide {r}'); verifie(r['e'] and abs(r['e'][0] - 8) < .1 and abs(r['e'][1]) < .1, f'{z} : repère mal placé {r}'); t.append(f"{z} {r['c']['sol'] / 16:.0f} m²" + (f" ({r['noms']} noms)" if r['noms'] else ''))
    sain(j); return ', '.join(t)


def casqueterminal(L):
    """au casque : l'index droit touche SHOP, la fenêtre s'ouvre et reste fixe, l'index y choisit et achète ; un doigt venu de derrière n'appuie pas et la main s'arrête sur l'écran"""
    j = L.joueur(); j.casque(); r = j.js("""async () => { const J = JEU, T = J.terminal, V = J.V, Q = J.P.tete.q.constructor, r = {}, dors = ms => new Promise(f => setTimeout(f, ms)); J.OPT.dep = 'marche'; J.phase('labo', { dir: 1 }); pasx(30); J.teleporter(0, -6, 0); J.ZS.clear(); J.P.pts = 2650; for (const h of J.H) J.enMain(h, null);
      /* bras gauche en travers, dos de la main vers les yeux */ X.t = [0, 1.6, 0]; const M4 = J.rig.matrix.constructor, q = new Q().setFromRotationMatrix(new M4().makeBasis(V(0, -.84, .54), V(0, .54, .84), V(-1, 0, 0))); X.q[0] = [q.x, q.y, q.z, q.w]; X.m = [[.1, 1.3, -.36], [.4, 1.2, -.2]]; pasx(40); r.bracelet = T.B.g.visible;
      const doigt = p => { const o = V(-.032, .045, -.096).applyQuaternion(J.H[1].q); mainA(1, p.clone().sub(o)); }, taper = async (f, l = [.09, .05, .025, -.004, -.004, .05, .09]) => { await dors(400); for (const d of l) { doigt(f(d)); pasx(4); } };
      const bouton = k => { const [, , x, y] = T.TOUCHES.find(t => t[0] === k); return taper(d => T.B.v.localToWorld(V(((x + 120) / 512 - .5) * .092, d, ((y + 58) / 356 - .5) * .064))); }, C = T.F.g;
      const pt = (x, y, d) => { const W = T.F.e.c.width, H = T.F.e.c.height; return C.localToWorld(V((x - W / 2) / 1000, (H / 2 - y) / 1000, d / C.scale.x)); }, fen = (x, y, l) => taper(d => pt(x, y, d), l);
      await bouton('depot'); r.page = T.E.page; pasx(30); r.dist = C.position.distanceTo(J.P.tete.p); r.dessus = C.position.y - T.B.g.position.y;
      /* le poignet tremble, la tête bouge un peu : l'écran ne bouge pas */ const c0 = C.position.clone(), g = [...X.m[0]]; let b = 0; for (let i = 0; i < 40; i++) { X.m[0] = [g[0] + .04 * Math.sin(i), g[1] + .03 * Math.cos(i * 1.7), g[2]]; X.t = [.03 * Math.sin(i * .3), 1.6, 0]; pasx(1); b = Math.max(b, C.position.distanceTo(c0)); } X.m[0] = g; X.t = [0, 1.6, 0]; pasx(4); r.bouge = b;
      const a0 = T.E.choix.k; r.avant = a0; await fen(130 + 224, 404, [-.05, -.03, -.01, .05, .09]); r.derriere = T.E.choix.k === a0; await fen(130 + 224, 404); r.choix = T.E.choix?.k;
      /* la main s'arrête sur l'écran */ await dors(400); for (const d of [.09, .04, -.05, -.05, -.05]) { doigt(pt(300, 60, d)); pasx(2); } const e = V(-.032, .045, -.096).applyMatrix4(J.moi().M[12]); r.main = C.worldToLocal(e).z * C.scale.x; doigt(pt(300, 60, .09)); pasx(4);
      /* dix points à côté du bouton : pris quand même */ await fen(1150, 408 - 10); r.pts = J.P.pts; r.a = J.P.sac.has('katana'); doigt(pt(1000, 300, .07)); pasx(20); r.index = J.moi().poing[4]; return r; }""")
    verifie(r['bracelet'] and r['page'] == 'depot', f'le bracelet : {r}'); verifie(.55 < r['dist'] < .7 and r['dessus'] > .05, f'la fenêtre est mal placée : {r}'); verifie(r['bouge'] < .002, f'la fenêtre tremble avec le poignet : {r}')
    verifie(r['derriere'], f'un doigt venu de derrière a appuyé : {r}'); verifie(abs(r['main']) < .012, f"la main traverse l'écran : {r}"); verifie(r['index'] > .9, f"l'index ne se tend pas en pause : {r}"); verifie(r['choix'] == 'katana' and r['a'] and r['pts'] == 850, f'achat au doigt : {r}')
    s = j.js("""() => { const T = JEU.terminal; JEU.fermerTerminal(); pasx(6); X.b[0] = 1; pasx(3); X.b[0] = 0; const p = T.E.page; pasx(3); const loin = T.F.g.visible; X.b[0] = 1; pasx(3); X.b[0] = 0; pasx(2); return { p, loin, fin: T.E.page }; }"""); verifie(s == {'p': 'menu', 'loin': True, 'fin': ''}, f'le bouton Y : {s}')
    m = j.js("""async () => { const J = JEU, C = J.terminal.F.g; J.ouvrirTerminal('carte'); pasx(10); const d0 = C.position.distanceTo(J.P.tete.p), a = C.position.clone(); J.rig.position.x += .3; pasx(3); const suit = C.position.distanceTo(J.P.tete.p), dep = C.position.distanceTo(a); X.yaw = 2.6; for (let i = 0; i < 45; i++) { await new Promise(f => setTimeout(f, 40)); pasx(1); } const f = J.V(0, 0, -1).applyQuaternion(J.P.tete.q), v = C.position.clone().sub(J.P.tete.p).normalize(); X.yaw = 0; J.fermerTerminal(); return { d0, suit, dep, face: f.dot(v) }; }""")
    verifie(abs(m['d0'] - m['suit']) < .03 and m['dep'] > .15, f'la carte ne suit pas le joueur : {m}'); verifie(m['face'] > .85, f'la fenêtre reste dans le dos : {m}'); sain(j); return f"SHOP à l'index, écran à {r['dist'] * 100:.0f} cm, fixe à {r['bouge'] * 1000:.1f} mm près"


def casquecoude(L):
    """au casque : le poignet fait un tour complet, bras devant puis en travers ; le coude garde son épaisseur et rien ne saute d'une image à l'autre"""
    j = L.joueur(); j.casque(); r = j.js("""async () => { const J = JEU, V = J.V, Q = J.P.tete.q.constructor, { VARIANTES } = await import(performance.getEntriesByType('resource').map(r => r.name).find(n => /persos\\.js/.test(n))), K = VARIANTES[5]; J.OPT.dep = 'marche'; J.phase('labo', { dir: 1 }); pasx(30); J.teleporter(0, -6, 0); J.ZS.clear(); for (const h of J.H) J.enMain(h, null); X.t = [0, 1.6, 0];
      let mince = 9, saut = 0, tour = 0, tours = 0, PL = 0; const E = V(.357, 1.217, .019), ax = (m, o) => V(m.elements[o], m.elements[o + 1], m.elements[o + 2]).normalize();
      /* un anneau de peau autour du coude, moitié à chaque os */ const mesure = s => { let m = 9; for (const i of [0, 1]) { let mi = 9; const k = i ? 5 : 3, e = E.clone(); if (i) e.x *= -1; const y3 = ax(K.C[k], 4), y4 = ax(K.C[k + 1], 4), x = ax(K.C[k + 1], 0), z = ax(K.C[k + 1], 8), T1 = s.M.tw[i * 2], T2 = -s.M.tw[i * 2 + 1], A = s.M[k].clone().multiply(K.inv[k]), B = s.M[k + 1].clone().multiply(K.inv[k + 1]), c = e.clone().applyMatrix4(A); for (let n = 0; n < 12; n++) { const v = x.clone().multiplyScalar(Math.cos(n * .5236)).addScaledVector(z, Math.sin(n * .5236)).multiplyScalar(.05), a = v.clone().applyAxisAngle(y3, T1).add(e).applyMatrix4(A), b = v.clone().applyAxisAngle(y4, T2).add(e).applyMatrix4(B); mi = Math.min(mi, a.add(b).multiplyScalar(.5).distanceTo(c) / .05); } /* un coude plié s'amincit un peu, c'est normal : on ne juge que la torsion */ const pli = ax(s.M[k], 4).angleTo(ax(s.M[k + 1], 4)); m = Math.min(m, mi / Math.cos(pli / 2)); PL = Math.max(PL, pli); } return m; };
      for (const pos of [[[-.2, 1.3, -.38], [.22, 1.3, -.38]], [[.08, 1.35, -.34], [-.05, 1.42, -.42]], [[-.25, 1.75, -.3], [.25, 1.75, -.3]], [[-.3, .95, -.05], [.3, .95, -.05]]]) { let av = null; for (let a = -170; a <= 170; a += 4) { const q = (g, s) => { const o = new Q().setFromAxisAngle(V(1, 0, 0), .3).multiply(new Q().setFromAxisAngle(V(0, 0, 1), s * g * Math.PI / 180)); return [o.x, o.y, o.z, o.w]; }; X.m = pos; X.q = [q(a, -1), q(a, 1)]; pasx(a === -170 ? 60 : 2); const s = J.moi(); mince = Math.min(mince, mesure(s)); const w = [...s.M.tw]; if (av) for (const i of [0, 2]) { const d = Math.abs(w[i] + w[i + 1] - av[i] - av[i + 1]); /* un tour entier d'un coup : le bras repart de l'autre côté */ if (d > 5.5) tours++; else saut = Math.max(saut, d); } av = w; tour = Math.max(tour, ...w.map(Math.abs)); } }
      return { mince, saut, tour, tours, pli: PL }; }""")
    verifie(r['mince'] > .55, f"le coude s'étrangle : {r}"); verifie(r['saut'] < .5, f'le bras saute : {r}'); sain(j); return f"coude à {r['mince'] * 100:.0f} % de son épaisseur au pire, torsion la plus vive {r['saut'] * 57:.0f}° par pas"
