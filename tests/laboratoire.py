"""Le chapitre 2 : de la cage à la jungle, les cuves qui cèdent, le fusible arraché du corps ; seul, au casque simulé, à deux."""
from commun import *
from canopee import verifie

JEU_ = """async () => { window.LB = await import('./labo.js'); window.CV = await import('./cuvees.js'); window.EX = await import('./extraire.js'); window.JJ = await import('./jeu.js'); window.RS = await import('./reseau.js');
  window.calme = () => { for (const z of [...JEU.ZJ.values()]) if (z.type !== 'docteur' && !z.decor) JEU.ZJ.delete(z.id); }; window.inter = f => LB.interLabo().filter(f);
  window.ouvrirVentre = () => { const z = [...JEU.ZJ.values()].find(z => z.decor && z.ti === JEU.G.lab.bon); for (let i = 0; i < 12 && JEU.G.lab.fus[2] === 'corps'; i++) JEU.frapperZ(z, 0, 2, JEU.V(0, -1, 0), 1, JEU.V(z.x, 1.1, z.z), 'lame'); return z; }; }"""


def laboratoire(L):
    """seul : tout le chapitre, chaque énigme"""
    L.neuf(); j = L.joueur().seul(); j.js("() => { JEU.phase('labo', { dir: 1 }); sim(120); }"); j.js(JEU_); jusque([j], "() => CV.essai().pret", 100, 'les Ratés sont chargés')
    r = j.js("""async () => { const G = JEU.G, P = JEU.P, l = [], v = (n, c) => { if (!c) l.push(n); }, va = (x, z) => { JEU.teleporter(x, z, 0); P.hp = 100; P.protege = 1e9; }, R = CV.essai().R;
      for (let i = 0; i < 2; i++) { inter(q => q.frappe)[0].agir(); sim(5); } v('cage', G.lab.cages[0] <= 0); calme();
      inter(q => q.mot === 'ouvrir le tiroir ' + G.lab.nt)[0].agir(); sim(3); v('tiroir', G.lab.fus[0] === 'libre'); calme();
      va(-8.2, -13); sim(3); v('fusible au fond', G.lab.pos[1][1] < .5); inter(q => q.son === 'verre')[0].agir(); sim(3); v('un seul coup ne suffit pas', G.lab.cuve === 1); inter(q => q.son === 'verre')[0].agir(); sim(4); v('cuve', G.lab.fus[1] === 'libre'); v('plus de zombie dans la cuve', ![...JEU.ZJ.values()].some(z => z.type === 'cobaye'));
      let n = 0; while (R.vivants() < 5 && n++ < 60) { sim(6); P.hp = 100; } v('les cinq sortis', R.vivants() === 5); sim(70);
      const coup = o => { for (const f of R.l) { if (['tient', 'saute'].includes(f.et)) f.et = 'm'; RS.hote({ k: 'lratf', i: f.i, d: [1, 0, 0], f: 1.5, o, n: 1 }); } sim(16); }; coup(1); v('un coup ne suffit plus', R.vivants() === 5); v('un bras coupé', R.l.every(f => f.cou === 2)); v('les morceaux tombent', R.bouts.length === 5 && R.bouts.every(b => b.p.y < 1.4)); coup(0); v('deux coups les tuent', R.vivants() === 0); v('la tête part au dernier', R.l.every(f => f.cou === 3));
      const z = ouvrirVentre(); sim(4); v('ventre ouvert', G.lab.fus[2] === 'coince'); const p0 = [z.x, z.y, z.z].join(); va(z.x + .8, z.z); sim(3); inter(q => q.mot === 'arracher le fusible')[0].agir(JEU.H[1]); sim(20); v('la chair retient', G.lab.fus[2] === 'coince' && EX.essai().s > .2); sim(60); v('arraché', G.lab.fus[2] === 'pris'); v('le corps ne bouge pas', p0 === [z.x, z.y, z.z].join() && !!z.decor); va(25.9, -13.5); sim(40); calme(); v('posé 2', G.lab.fus[2] === 'pose');
      for (let i = 0; i < 2; i++) { const p = G.lab.pos[i]; va(p[0], p[2] + (i ? -1 : .8)); sim(2); inter(q => q.porte).find(q => Math.abs(q.p.x - p[0]) < .1 && Math.abs(q.p.z - p[2]) < .1).agir(JEU.H[1]); sim(3); va(25.9, -14 + (i - 1) * .48); sim(60); calme(); v('posé ' + i, G.lab.fus[i] === 'pose'); } v('courant', G.lab.g1);
      for (const c of G.lab.code) { RS.hote({ k: 'lcode', c }); sim(5); } RS.hote({ k: 'lmain' }); sim(5); v('sas', G.lab.g2);
      va(-3, -43.5); sim(3); inter(q => q.mot === 'baisser')[0].agir(); sim(60); va(3, -43.5); inter(q => q.mot === 'baisser')[1].agir(); sim(5); for (let k = 0; k < 110 && !G.lab.fin; k++) { sim(15); calme(); va(0, -44); } v('sortie', G.lab.fin); va(0, -58); sim(10); va(0, -64.6); sim(150); v('jungle', P.zone === 'jungle'); return l; }""")
    verifie(not r, f'raté : {r}'); verifie(not j.erreurs, f'erreurs : {j.erreurs[:3]}'); return 'de la cage à la jungle, cinq Ratés tués en deux coups chacun, un bras puis la tête, fusible arraché, corps resté sur sa table'


def casquelabo(L):
    """au casque simulé : la main serre le bout du fusible, lâche (il rentre), puis tire pour de bon"""
    L.neuf(); j = L.joueur(); j.casque(); j.js("() => { JEU.phase('labo', { dir: 1 }); }")
    for _ in range(100):
        j.js("() => pasx(2)"); j.page.wait_for_timeout(40)
        if j.js("() => JEU.P.zone === 'labo'"): break
    j.js(JEU_); r = j.js("""async () => { const G = JEU.G, P = JEU.P, r = []; P.protege = 1e9; pasx(20); calme(); G.lab.cages = [0, 0, 0, 0]; const z = ouvrirVentre(); pasx(6); r.push(G.lab.fus[2]); const p = JEU.V(...G.lab.pos[2]); X.yaw = 0; X.g[1] = 0; JEU.teleporter(p.x, p.z + .62, 0); pasx(12);
      const main = d => { mainA(1, JEU.V(p.x, p.y + .10 + d, p.z)); pasx(2); }; for (let i = 0; i < 12; i++) main(0); X.g[1] = 1; main(0); main(0); r.push(!!EX.essai().h); for (let i = 1; i <= 8; i++) main(i * .03); r.push(+EX.essai().s.toFixed(2)); X.g[1] = 0; for (let i = 0; i < 25; i++) main(0); r.push(G.lab.fus[2], +EX.essai().s.toFixed(2)); X.g[1] = 1; main(0); main(0); for (let i = 1; i <= 24; i++) main(i * .03); r.push(G.lab.fus[2], JEU.H[1].objet?.k); return r; }""")
    verifie(r[0] == 'coince' and r[1] and .15 < r[2] < .9 and r[3] == 'coince' and r[4] < .12 and r[5] == 'pris' and r[6] == 'fusible', f'extraction : {r}'); verifie(not j.erreurs, f'erreurs : {j.erreurs[:3]}'); return f'tiré à {r[2]}, lâché, rentré, puis arraché'


def casquelevier(L):
    """au casque simulé : la main se ferme sur la poignée du disjoncteur, y reste collée, le baisse ; lâché à mi-course il remonte ; tenu en bas il reste"""
    L.neuf(); j = L.joueur(); j.casque(); j.js("() => { JEU.phase('labo', { dir: 1 }); }")
    for _ in range(100):
        j.js("() => pasx(2)"); j.page.wait_for_timeout(40)
        if j.js("() => JEU.P.zone === 'labo'"): break
    j.js(JEU_); r = j.js("""async () => { const J = JEU, V = J.V, LV = await import('./levier.js'), PO = await import('./poigne.js'), D = await import('./labo.js'), G = J.G, r = {}; J.P.protege = 1e9; pasx(20); calme(); G.lab.cages = [0, 0, 0, 0]; G.lab.cour = G.lab.main = G.lab.codeOk = G.lab.g1 = G.lab.g2 = 1; const q = D.LABO.g.lev[0], h = J.H[1]; J.teleporter(-2.95, -43.5, Math.PI / 2); pasx(10);
      const c = q.lev.getWorldPosition(V()), but = a => c.clone().add(V(Math.sin(a) * .45, Math.cos(a) * .45, 0)), main = a => { mainA(1, but(a)); pasx(1); }; for (let i = 0; i < 10; i++) main(.32); X.g[1] = 1; main(.32); main(.32); r.prise = q.h === h;
      for (let i = 0; i < 40; i++) main(.32 + i / 40); r.mi = +q.a.toFixed(2); r.ecart = +PO.visu(h).p.distanceTo(LV.lieuPoignee(q)).toFixed(3); X.g[1] = 0; pasx(3); r.lache = !q.h; pasx(260); r.remonte = +q.a.toFixed(2);
      for (let i = 0; i < 10; i++) main(.32); X.g[1] = 1; main(.32); main(.32); let n = 0; while (!q.enBas && n < 200) { n++; main(Math.min(2.4, .32 + n / 36)); } r.t = +(n / 72).toFixed(2); r.bas = +q.a.toFixed(2); const tt = () => (J.temps ?? 0); for (let i = 0; i < 72 * 11; i++) main(2.35); r.tenu = +q.a.toFixed(2); X.g[1] = 0; pasx(72 * 14); r.fin = +q.a.toFixed(2); r.decon = G.lab.decon; return r; }""")
    ok = r['prise'] and .7 < r['mi'] < 1.5 and r['ecart'] < .08 and r['lache'] and r['remonte'] < .4 and r['bas'] > 2.2 and .3 < r['t'] < 2.5 and r['tenu'] > 2.2 and r['fin'] < .5
    verifie(ok, f'levier : {r}'); verifie(not j.erreurs, f'erreurs : {j.erreurs[:3]}'); return f'{r}'


def labo2(L):
    """à deux : l'invité casse la cuve, voit les mêmes Ratés, en tue un, arrache le fusible"""
    L.neuf(); g = L.groupe(2); a, b = g; a.js("() => { JEU.phase('labo', { dir: 1 }); }"); jusque(g, "() => JEU.G.ph === 'labo' && JEU.P.zone === 'labo'", 200, 'au laboratoire'); [q.js(JEU_) for q in g]; jusque(g, "() => CV.essai().pret", 100, 'Ratés chargés'); avancer(g, 6)
    [q.js("() => { JEU.P.protege = 1e9; JEU.G.lab.cages = [0, 0, 0, 0]; }") for q in g]; a.js("() => { calme(); JEU.teleporter(-6, -17, 0); }"); b.js("() => { JEU.teleporter(-8.2, -13, 0); }"); avancer(g, 4)
    for _ in range(2): b.js("() => inter(q => q.son === 'verre')[0].agir()"); avancer(g, 5)
    jusque(g, "() => CV.essai().R.vivants() === 5", 200, 'les cinq dehors chez les deux'); avancer(g, 12); b.js("() => { window.IR = CV.essai().R.l.find(f => ['m', 'guette', 'fuit', 'saute'].includes(f.et)).i; RS.hote({ k: 'lratf', i: IR, d: [1, 0, 0], f: 1.5, o: 2, n: 1 }); }"); jusque(g, "() => CV.essai().R.l.some(f => f.cou === 4) && CV.essai().R.bouts.length === 1", 80, 'même bras coupé chez les deux'); avancer(g, 5); b.js("() => RS.hote({ k: 'lratf', i: IR, d: [1, 0, 0], f: 1.5, o: 0, n: 1 })"); jusque(g, "() => CV.essai().R.l.filter(f => f.et === 'mort').length === 1", 80, 'même mort chez les deux')
    a.js("() => { ouvrirVentre(); }"); jusque(g, "() => JEU.G.lab.fus[2] === 'coince'", 80, 'ventre ouvert chez les deux'); b.js("() => { const p = JEU.G.lab.pos[2]; JEU.teleporter(p[0] + .8, p[2], 0); }"); avancer(g, 3); b.js("() => inter(q => q.mot === 'arracher le fusible')[0].agir(JEU.H[1])"); avancer(g, 6); s = a.js("() => EX.essai().s"); jusque(g, "() => JEU.G.lab.fus[2] === 'pris' && JEU.G.lab.par[2][0] !== 0", 120, 'arraché par l\'invité'); verifie(s > .08, f'l\'hôte voit la chair s\'étirer : {s}')
    for q in g: verifie(not q.erreurs, f'erreurs : {q.erreurs[:3]}')
    return f'mêmes Ratés, même mort, étirement vu par l\'hôte ({s:.2f})'


def rondes(L):
    """personne n'attend immobile au laboratoire : chacun fait le tour de sa salle ; la porte du tunnel s'ouvre sur le noir, les morts en sortent, elle se referme"""
    L.neuf(); j = L.joueur(400, 240); j.seul(); j.js("() => { JEU.phase('labo', { dir: 1 }); }"); jusque([j], "() => JEU.P.zone === 'labo'", 250, 'le laboratoire'); avancer([j], 3)
    r = j.js("""() => { JEU.P.protege = 1e9; const S = {}, l = () => [...JEU.ZJ.values()].filter(z => z.ronde); for (const z of l()) S[z.id] = { x: z.x, z: z.z, a: 0, m: 0, p: new Set(), n: z.ronde.length };
      for (let i = 0; i < 30 * 60; i++) { JEU.pas(1 / 30); for (const z of l()) { const s = S[z.id]; if (!z.dort) { s.m = 99; continue; } if (Math.hypot(z.x - s.x, z.z - s.z) < .002) s.m = Math.max(s.m, s.a += 1 / 30); else s.a = 0; s.x = z.x; s.z = z.z; z.ronde.forEach((q, k) => Math.hypot(q[0] - z.x, q[1] - z.z) < .6 && s.p.add(k)); } }
      return Object.values(S).map(s => [+s.m.toFixed(1), s.p.size, s.n]); }""")
    # le plus long tour prend 70 s : en une minute, il peut manquer un point
    if len(r) < 14 or any(m > 2 or p < n - 1 for m, p, n in r): raise AssertionError(f'un zombie attend ou se bloque [arrêt, points, sur] : {r}')
    L.neuf(); g = L.groupe(2); a, b = g; a.js("() => { JEU.phase('salon1', { ens: 1 }); }"); jusque(g, "() => JEU.G.ph === 'salon1'", 60, 'le chapitre 1'); [q.js("async () => { window.NR = await import('./noirceur.js'); JEU.P.protege = 1e9; }") for q in g]
    if any(q.js("() => NR.noirOuvert()") for q in g): raise AssertionError('la porte est ouverte trop tôt')
    a.js("() => { JEU.hote({ k: 'arme' }); }"); avancer(g, 4); [q.js("() => { JEU.teleporter(-3, 12.85, Math.PI / 2); }") for q in g]; a.js("() => { JEU.G.prochain = 1; }")
    jusque(g, "() => NR.noirOuvert() && [...JEU.ZJ.values()].some(z => z.x < -12.5)", 60, 'un mort au fond du noir'); x = a.js("() => { const z = [...JEU.ZJ.values()][0], p = z.hp; JEU.frapperZ && 0; return [z.x, z.noir, p]; }")
    if not x[1] or x[0] > -11.78: raise AssertionError(f'il naît devant la porte : {x}')
    jusque(g, "() => [...JEU.ZJ.values()].some(z => z.x > -9)", 90, 'il passe la porte')
    a.js("() => { JEU.ZJ.clear(); JEU.phase('portail1', { ens: 1 }); }"); jusque(g, "() => !NR.noirOuvert()", 60, 'la porte se referme')
    for i, q in enumerate([*g]):
        if q.erreurs: raise AssertionError(f'erreur chez le joueur {i + 1} : {q.erreurs[:2]}')
    return f'{len(r)} rondes, arrêt le plus long {max(m for m, _, _ in r)} s ; un mort sort du noir chez les deux joueurs, puis la porte se referme'


def relief(L):
    """les murs et les sols ont leurs creux dans chaque carte, sans erreur de la carte graphique ; en casque trop lent, le relief s'éteint, et revient s'il n'y était pour rien ; le noir du tunnel s'étale puis se retire"""
    L.neuf(); j = L.joueur(400, 240); m = []; j.page.on('console', lambda c: m.append(c.text) if 'THREE.WebGLProgram' in c.text else None); j.seul()
    j.js("async () => { for (let i = 0; i < 200 && !['couloirs', 'ecole', 'complexe', 'bac'].every(k => JEU.NIVEAUX[k]); i++) await new Promise(f => setTimeout(f, 200)); }")
    r = j.js("""() => { const s = JEU.S.children.map(o => o.visible), f = {}; for (const k in JEU.NIVEAUX) { JEU.S.children.forEach(o => { if (!o.isLight) o.visible = false; }); const N = JEU.NIVEAUX[k]; N.groupe.visible = true; JEU.R.setRenderTarget(null); JEU.R.render(JEU.S, JEU.cam); f[k] = N.coque.material.filter(q => q.defines?.CREUX && q.uniforms.hau.value?.image).length; }
      JEU.S.children.forEach((o, i) => o.visible = s[i]); return f; }""")
    if len(r) < 5 or any(not n for n in r.values()): raise AssertionError(f'pas de relief : {r}')
    if m: raise AssertionError(f'la carte graphique refuse : {m[0][:300]}')
    v = j.js("""() => { const l = [], f = JEU.veillerRelief, va = (s, c) => { for (let i = 0; i < s * c; i++) f(1 / c, true, 72); l.push(+JEU.relief.value.toFixed(2)); }; f(0, false); va(20, 72); va(12, 45); va(12, 45); f(0, false); va(12, 45); va(12, 72); va(12, 72); f(0, false); l.push(JEU.relief.value); return l; }""")
    if v != [1, 0, 1, 0, 0, 0, 1]: raise AssertionError(f'surveillance de la cadence : {v}')
    j.js("async () => { JEU.phase('salon1', { ens: 1 }); window.NI = await import('./niveau.js'); JEU.P.protege = 1e9; }"); avancer([j], 10); a = j.js("() => NI.NOIR.value.w"); j.js("() => { JEU.hote({ k: 'arme' }); JEU.G.prochain = 1; JEU.teleporter(-3, 12.85, Math.PI / 2); }")
    jusque([j], "() => NI.NOIR.value.w > 4", 120, 'le noir s étale'); c = j.js("() => { const l = x => { const c = NI.NIVEAUX.planque.lumiere(x, 12.85); return c.r + c.g + c.b; }; return [l(-11.6), l(-9.9), l(-7)]; }")
    if a or not c[0] < c[1] < c[2]: raise AssertionError(f'fondu : {a} {c}')
    if j.erreurs: raise AssertionError(j.erreurs[:2])
    return f'surfaces en relief {r}, lumière vers la porte {[round(q, 3) for q in c]}'
