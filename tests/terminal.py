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
    """au casque : le doigt droit touche SHOP sur le bracelet, la fenêtre s'ouvre au-dessus, le doigt y choisit une arme, l'achète, puis ferme"""
    j = L.joueur(); j.casque(); r = j.js("""async () => { const J = JEU, T = J.terminal, V = J.V, Q = J.P.tete.q.constructor, r = {}; J.OPT.dep = 'marche'; J.phase('labo', { dir: 1 }); pasx(30); J.teleporter(0, -6, 0); J.ZS.clear(); J.P.pts = 2650; for (const h of J.H) J.enMain(h, null);
      /* bras gauche en travers, dos de la main vers les yeux */ X.t = [0, 1.6, 0]; const M4 = J.rig.matrix.constructor, q = new Q().setFromRotationMatrix(new M4().makeBasis(V(0, -.84, .54), V(0, .54, .84), V(-1, 0, 0))); X.q[0] = [q.x, q.y, q.z, q.w]; X.m = [[.1, 1.3, -.36], [.4, 1.2, -.2]]; pasx(40); r.bracelet = T.B.g.visible;
      const doigt = p => { const o = V(-.032, .045, -.096).applyQuaternion(J.H[1].q); mainA(1, p.clone().sub(o)); }, taper = f => { for (const d of [.09, .05, .025, -.004, -.004, .05, .09]) { doigt(f(d)); pasx(4); } };
      const bouton = k => { const [, , x, y] = T.TOUCHES.find(t => t[0] === k); taper(d => T.B.v.localToWorld(V(((x + 120) / 512 - .5) * .092, d, ((y + 58) / 356 - .5) * .064))); }, C = T.F.g;
      const fen = (x, y) => { taper(d => { const W = T.F.e.c.width, H = T.F.e.c.height; return C.localToWorld(V((x - W / 2) / 1000, (H / 2 - y) / 1000, d / C.scale.x)); }); };
      bouton('depot'); r.page = T.E.page; pasx(60); r.dist = C.position.distanceTo(J.P.tete.p); r.dessus = C.position.y - T.B.g.position.y; fen(130 + 224, 404); r.choix = T.E.choix?.k; fen(1150, 432); r.pts = J.P.pts; r.a = J.P.sac.has('katana'); window.photo = 1; doigt(C.localToWorld(V(.3, -.2, .3))); pasx(4); return r; }""")
    verifie(r['bracelet'] and r['page'] == 'depot', f'le bracelet : {r}'); verifie(.25 < r['dist'] < .9 and r['dessus'] > .05, f'la fenêtre est mal placée : {r}'); verifie(r['choix'] == 'katana' and r['a'] and r['pts'] == 850, f'achat au doigt : {r}')
    s = j.js("""() => { const T = JEU.terminal; JEU.fermerTerminal(); pasx(6); X.b[0] = 1; pasx(3); X.b[0] = 0; const p = T.E.page; pasx(3); const loin = T.F.g.visible; X.b[0] = 1; pasx(3); X.b[0] = 0; pasx(2); return { p, loin, fin: T.E.page }; }"""); verifie(s == {'p': 'menu', 'loin': True, 'fin': ''}, f'le bouton Y : {s}'); sain(j); return f"SHOP au doigt, fenêtre à {r['dist'] * 100:.0f} cm des yeux, katana acheté"
