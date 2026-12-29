// Hard Monkey — le pelage de DARKMONKEY : de vraies mèches effilées, couchées dans le sens du poil, par-dessus la peau
import * as T from './lib/three.module.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
/* toujours le même tirage : deux joueurs voient le même monstre */
const hasard = g => () => { g = g + 0x6D2B79F5 | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const a = V(), b = V(), c = V(), n = V(), d = V(), l = V(), u = V();
/** une mèche de cinq points : deux à la racine, deux au milieu, la pointe ; elle se lève puis retombe */
function meche(p, n, d, long, large, leve, R) {
  d.addScaledVector(n, -d.dot(n)); if (d.lengthSq() < 1e-6) d.set(1, 0, 0).addScaledVector(n, -n.x); d.normalize(); l.crossVectors(n, d).normalize(); d.addScaledVector(l, (R() - .5) * .55).normalize(); l.crossVectors(n, d).normalize();
  const pt = (t, h, w) => u.copy(p).addScaledVector(d, long * t).addScaledVector(n, long * h).addScaledVector(l, w).toArray(), dv = (R() - .5) * large * 1.4;
  return [pt(0, -.05, -large / 2), pt(0, -.05, large / 2), pt(.48, leve, -large * .36 + dv * .4), pt(.48, leve, large * .36 + dv * .4), pt(.98, leve * .92, dv)];
}
const HAUTEUR = [0, 0, .5, .5, 1], FACES = [0, 1, 2, 1, 3, 2, 2, 3, 4];
/** ajoute les mèches au corps peint : chaque point garde les os de la peau où il est planté. s.nf premiers indices : la peau à poils */
export function mecherCorps(s, combien) {
  const g = s.g, A = g.attributes, P = A.position, N = A.normal, I = g.index.array, R = hasard(7), aire = [], T_ = []; let tot = 0;
  for (let i = 0; i < I.length; i += 3) { const [x, y, z] = [I[i], I[i + 1], I[i + 2]], os = A.aOs.getX(x); if (os > 10 || os === 2 && P.getY(x) > 1.62) continue; const poilu = i < s.nf && A.aCol.getX(x) > .15, torse = os === 1 && P.getZ(x) > .06 && P.getY(x) < 1.4; if (!poilu && !torse) continue; a.fromBufferAttribute(P, x); b.fromBufferAttribute(P, y).sub(a); c.fromBufferAttribute(P, z).sub(a); tot += b.cross(c).length(); aire.push(tot); T_.push(i); }
  const nv = P.count, cles = Object.keys(A), plus = {}; for (const k of cles) plus[k] = []; const ix = []; let q = nv;
  for (let m = 0; m < combien && q < 65500; m++) {
    const r = R() * tot; let lo = 0, hi = aire.length - 1; while (lo < hi) { const mi = lo + hi >> 1; if (aire[mi] < r) lo = mi + 1; else hi = mi; } const i = T_[lo], t = [I[i], I[i + 1], I[i + 2]]; let x = R(), y = R(); if (x + y > 1) { x = 1 - x; y = 1 - y; } const w = [1 - x - y, x, y], mel = (at, o) => { o.set(0, 0, 0); for (let k = 0; k < 3; k++) { o.x += at.getX(t[k]) * w[k]; o.y += at.getY(t[k]) * w[k]; o.z += at.getZ(t[k]) * w[k]; } return o; };
    const p = mel(P, V()); mel(N, n).normalize(); const nn = n.clone(), pr = t[w.indexOf(Math.max(...w))], os = A.aOs.getX(pr), sg = Math.sign(p.x) || 1; if (os > 2) d.set(sg * .62, -.74, .12); else d.set(sg * .22 * Math.min(1, Math.abs(p.x) * 6), -1, 0); if (p.y < .92) d.set(-p.x * 2, -1, -p.z * 2);
    const poignet = os === 4 || os === 6 ? Math.max(0, Math.abs(p.x) - .40) * 6 : 0, long = (.050 + .045 * R()) * (1 - Math.min(.6, poignet)), F = meche(p, nn, d.clone(), long, .0045 + .0045 * R(), .12 + .20 * R(), R), clair = .7 + .6 * R();
    for (let v = 0; v < 5; v++) for (const k of cles) { const at = A[k], e = at.itemSize; if (k === 'position' || k === 'aPoing' || k === 'aMi') { mel(at, u); plus[k].push(u.x + F[v][0] - p.x, u.y + F[v][1] - p.y, u.z + F[v][2] - p.z); } else if (k === 'uv') plus[k].push(...[0, 1].map(c => { let z = 0; for (let j = 0; j < 3; j++) z += at.array[t[j] * 2 + c] * w[j]; return z; })); else if (k === 'aCol') plus[k].push(HAUTEUR[v] * 255, clair * [120, 205, 130, 215, 190][v], 26); else for (let c = 0; c < e; c++) plus[k].push(at.array[pr * e + c]); }
    for (const f of FACES) ix.push(q + f); q += 5;
  }
  for (const k of cles) { const at = A[k], r = new at.array.constructor(at.array.length + plus[k].length); r.set(at.array); r.set(plus[k], at.array.length); g.setAttribute(k, new T.BufferAttribute(r, at.itemSize, at.normalized)); }
  g.setIndex(new T.BufferAttribute(Uint16Array.from([...I, ...ix]), 1)); s.meches = 1; s.nf = 0; /* plus de couches de points : les mèches font tout le pelage */
}
/** le poil ne brille pas comme un plastique : presque aucun reflet, même de côté */
export const matierePoil = () => { const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .75, side: T.DoubleSide, envMapIntensity: .75 }); m.onBeforeCompile = q => { q.fragmentShader = q.fragmentShader.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor=vec3(.010);material.specularF90=.05;'); }; m.customProgramCacheKey = () => 'crin'; return m; };
/** la calotte du crâne et ses mèches, puis les mèches de la nuque et des joues, plantées sur la vraie tête (G) et portées par ses os ; os : le numéro de l'os de la tête */
export function criniere(G, os) {
  const R = hasard(11), P = [], N = [], C = [], J = [], W = [], ix = [], ce = V(0, 1.440, -.455), ra = V(.137, .205, .185), base = new T.Color('#0b090a'), pointe = new T.Color('#393435'), k = new T.Color(), po = (p, n, h, cl, j = [os, 0, 0, 0], w = [1, 0, 0, 0]) => { P.push(p[0], p[1], p[2]); N.push(n.x, n.y, n.z); k.copy(base).lerp(pointe, h * h * cl); C.push(k.r, k.g, k.b); J.push(...j); W.push(...w); };
  const S = new T.SphereGeometry(1, 28, 20), Q = S.attributes.position; for (let i = 0; i < Q.count; i++) { a.fromBufferAttribute(Q, i); n.copy(a).divide(ra).normalize(); po(a.multiply(ra).add(ce).toArray(), n, 0, 1); } const I = S.index.array; for (let i = 0; i < I.length; i += 3) { const y = Math.min(...[0, 1, 2].map(j => Q.getY(I[i + j]))); if (y > -.72) ix.push(I[i], I[i + 1], I[i + 2]); }
  const planter = (p, nn, j, w, e = 1) => { /* du front vers la nuque, puis vers le bas */ d.set(p.x * 1.4, -.30 - 1.3 * Math.max(0, p.z + .50) * 4, 1); const F = meche(p, nn, d.clone(), (.055 + .05 * R()) * e, .005 + .005 * R(), .08 + .16 * R(), R), cl = .45 + .55 * R(), q = P.length / 3; F.forEach((f, v) => po(f, nn, HAUTEUR[v] + [0, .12, 0, .3, 0][v], cl, j, w)); for (const f of FACES) ix.push(q + f); };
  for (let m = 0; m < 2400; m++) { const y = -.62 + 1.6 * R(), an = R() * Math.PI * 2, r = Math.sqrt(Math.max(0, 1 - y * y)); a.set(Math.sin(an) * r, Math.min(1, y), Math.cos(an) * r); /* le visage, devant (-z), reste nu sous le front */ if (a.z < -.30 && a.y < .50 - .4 * a.z * a.z || a.z < .0 && a.y < .05) continue; const nn = a.clone().divide(ra).normalize(); planter(a.clone().multiply(ra).add(ce), nn); }
  const X = G.attributes.position, Y = G.attributes.normal, Gi = G.index.array, sj = G.attributes.skinIndex, sw = G.attributes.skinWeight, aire = [], T_ = []; let tot = 0;
  for (let i = 0; i < Gi.length; i += 3) { a.fromBufferAttribute(X, Gi[i]); b.fromBufferAttribute(X, Gi[i + 1]); c.fromBufferAttribute(X, Gi[i + 2]); const z = (a.z + b.z + c.z) / 3, y = (a.y + b.y + c.y) / 3, x = Math.abs(a.x + b.x + c.x) / 3; n.fromBufferAttribute(Y, Gi[i]); const dehors = n.x * Math.sign(a.x) > -.2; if (!dehors || !(z > -.47 || z > -.56 && x > .085 && y > 1.30 && y < 1.50 && n.x * Math.sign(a.x) > .5)) continue; tot += b.sub(a).cross(c.sub(a)).length(); aire.push(tot); T_.push(i); }
  for (let m = 0; m < 2400; m++) { const r = R() * tot; let lo = 0, hi = aire.length - 1; while (lo < hi) { const mi = lo + hi >> 1; if (aire[mi] < r) lo = mi + 1; else hi = mi; } const t = [0, 1, 2].map(j => Gi[T_[lo] + j]); let x = R(), y = R(); if (x + y > 1) { x = 1 - x; y = 1 - y; } const w = [1 - x - y, x, y], p = V(), nn = V(); t.forEach((q, j) => { p.addScaledVector(u.fromBufferAttribute(X, q), w[j]); nn.addScaledVector(u.fromBufferAttribute(Y, q), w[j]); }); const pr = t[w.indexOf(Math.max(...w))]; planter(p, nn.normalize(), [0, 1, 2, 3].map(q => sj.getComponent(pr, q)), [0, 1, 2, 3].map(q => sw.getComponent(pr, q)), p.z < -.44 ? .6 : 1.15); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('skinIndex', new T.Uint16BufferAttribute(J, 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(W, 4)); g.setIndex(ix); return g;
}

/* ---------- matières : grain, veines, fibres, trame ---------- */
let GRAIN = null;
/** une petite image qui se répète : r nuages, g veines fines, b fibres étirées, a grain */
export function grain() {
  if (GRAIN) return GRAIN; const N_ = 256, D = new Uint8Array(N_ * N_ * 4), R = hasard(23), H = new Float32Array(65536); for (let i = 0; i < 65536; i++) H[i] = R();
  const br = (x, y, px, py, k) => { const X = Math.floor(x), Y = Math.floor(y), f = x - X, e = y - Y, q = (i, j) => H[((i % px + px) % px) * 157 + ((j % py + py) % py) * 311 + k * 7919 & 65535], s = f * f * (3 - 2 * f), t = e * e * (3 - 2 * e); return (q(X, Y) * (1 - s) + q(X + 1, Y) * s) * (1 - t) + (q(X, Y + 1) * (1 - s) + q(X + 1, Y + 1) * s) * t; };
  const fb = (u, v, a, b, k, o) => { let r = 0, w = .5, t = 0; for (let i = 0; i < o; i++) { r += w * br(u * a, v * b, a, b, k + i); t += w; w *= .5; a *= 2; b *= 2; } return r / t; };
  for (let y = 0; y < N_; y++) for (let x = 0; x < N_; x++) { const u = x / N_, v = y / N_, i = (y * N_ + x) * 4, tx = .05 * (fb(u, v, 6, 6, 40, 3) - .5), veine = Math.min(Math.abs(br((u + tx) * 7, (v + tx) * 7, 7, 7, 60) - .5), 1.6 * Math.abs(br((u - tx) * 13, (v + tx) * 13, 13, 13, 70) - .5)); D[i] = 255 * fb(u, v, 5, 5, 1, 5); D[i + 1] = 255 * Math.max(0, 1 - veine * 16); D[i + 2] = 255 * fb(u, v, 48, 4, 20, 3); D[i + 3] = 255 * fb(u, v, 64, 64, 30, 2); }
  GRAIN = new T.DataTexture(D, N_, N_); GRAIN.wrapS = GRAIN.wrapT = T.RepeatWrapping; GRAIN.magFilter = T.LinearFilter; GRAIN.minFilter = T.LinearMipmapLinearFilter; GRAIN.generateMipmaps = true; GRAIN.anisotropy = 4; GRAIN.needsUpdate = true; return GRAIN;
}
/* posées sur le corps au repos : la matière suit la peau sans glisser */
const POSE = `vec3 nG=abs(normalize(cross(dFdx(vRep),dFdy(vRep))));vec2 uG=nG.x>nG.y&&nG.x>nG.z?vRep.zy:nG.y>nG.z?vRep.xz:vRep.xy;vec4 g1=texture2D(uGrain,uG*2.6),g2=texture2D(uGrain,uG*9.);float axG=abs(vRep.x),lG=dot(diffuseColor.rgb,vec3(.3,.55,.15)),roG=clamp((diffuseColor.r-diffuseColor.g)/max(diffuseColor.r,.004)*1.25-.1,0.,1.);`;
export const MATIERE = {
  /* MORDÉLIA : robe de grosse toile usée, peau grise et rosée où courent des veines, mains rougies */
  traqueuse: POSE + `{bool pend=vCol.z>.42&&vCol.z<.48;float vy=pend?mix(.80,1.,vCol.y):vCol.y,pal=smoothstep(.16,.30,lG)*(1.-roG);bool tor=axG<.225&&vRep.y<1.52,man=vRep.y>1.20&&axG<.34&&pal<.4,col=vRep.z>.0&&vRep.y>1.345&&axG<(vRep.y-1.345)*.62+g2.r*.022-.006;
if((tor||man||pend)&&!col){float pl=.5+.5*sin(uG.x*62.+g1.r*9.+vRep.y*3.);vec2 tr=uG*620.;float fw=1.-smoothstep(.6,2.4,fwidth(tr.x)+fwidth(tr.y)),tm=mix(.5,.5+.25*sin(tr.x*3.14)*(mod(floor(tr.y),2.)>.5?1.:-1.)+.25*sin(tr.y*3.14),fw);vec3 to=mix(vec3(.030,.022,.016),vec3(.185,.135,.098),clamp(g1.r*.85+g2.b*.35+pl*.34-.36,0.,1.))*(.60+.80*tm);to=mix(to,vec3(.105,.018,.014)*(.6+.8*g2.r),max(roG*.6,.35*step(.0,vRep.z))*smoothstep(.48,.68,g1.r));to*=mix(.55,1.,smoothstep(.84,1.02,vRep.y+g1.r*.10));diffuseColor.rgb=to*vy;gRu=.97;}
else{float ma=smoothstep(.40,.50,axG)*.8,rg=col?.12:max(roG,ma*.6);vec3 pe=mix(vec3(.60,.46,.41),vec3(.40,.26,.235),g1.r*.9);pe=mix(pe,vec3(.22,.11,.16),max(g1.g*.62,g2.g*.25));float on=(1.-smoothstep(.02,.06,lG))*(1.-roG*.6)*smoothstep(.43,.47,axG);pe=mix(pe,vec3(.150,.022,.018)*(.45+1.*g2.r),rg*.9*smoothstep(.20,.52,g1.r+rg*.35));diffuseColor.rgb=mix(pe,vec3(.030,.018,.016),on)*mix(.7,1.,vy);gRu=mix(.62,.35,on);}}`,
  /* SKINLESS : muscles en fibres, tendons clairs, os ternis ; moins de vernis */
  ecorche: POSE + `{float os=(1.-roG)*smoothstep(.05,.16,lG),nu_=step(1.36,vRep.y)*step(vRep.z,.02)*smoothstep(.028,.045,axG)*(1.-smoothstep(.13,.16,axG));os*=1.-nu_;vec3 mu=mix(vec3(.032,.005,.006),vec3(.175,.020,.020),clamp(g2.b*1.5-.32+g1.r*.35,0.,1.));mu=mix(mu,vec3(.31,.095,.075),smoothstep(.62,.80,g2.b)*.75);mu*=.38+2.*min(lG*4.,.55);vec3 iv=mix(vec3(.26,.18,.115),vec3(.60,.49,.36),clamp(g1.r*1.2+g2.a*.3-.2,0.,1.))*(.45+1.1*min(lG*1.6,.8));iv=mix(iv,vec3(.12,.05,.035),g1.g*.45);if(lu0<.05){diffuseColor.rgb=mix(mix(diffuseColor.rgb,mu,max(nu_*.85,.72*smoothstep(.25,.6,roG))),iv,os*.7);gRu=mix(mix(.58,.74,g2.r),.78,os)+nu_*.2;}}`,
  /* FERROX : peau grise tachée, cuir et acier piqués de rouille, cuivre, cœur violet */
  recousu: POSE + `{float pe=smoothstep(.10,.22,lG)*(1.-gMe)*(1.-roG*.7);bool vio=diffuseColor.b>diffuseColor.g*1.6&&diffuseColor.b>.03&&diffuseColor.b>diffuseColor.r*.9&&axG<.1&&vRep.z>.0&&vRep.y<1.36;if(vio){gLu+=diffuseColor.rgb*vec3(1.5,.7,2.3)+vec3(.16,.020,.34)*smoothstep(.03,.16,diffuseColor.b)*(.8+.2*sin(uT*3.1));}
else if(lu0<.05){vec3 pn=diffuseColor.rgb*mix(vec3(.80,.72,.66),vec3(1.12,1.04,.98),g1.r);pn=mix(pn,pn*vec3(.62,.42,.44),max(g1.g*.55,smoothstep(.55,.75,g1.r)*.5));pn*=.80+.40*g2.a;vec3 cu=mix(diffuseColor.rgb,vec3(.062,.043,.032)*(.35+1.5*g2.r),.38*(1.-gMe));cu=mix(cu,vec3(.15,.066,.032)*g2.a*1.5,smoothstep(.54,.74,g1.r)*.42);diffuseColor.rgb=mix(cu,pn,pe);gRu=mix(mix(.85,.50,gMe),.86,pe);}}`
};
/** lambeaux de toile pendus à l'ourlet, aux manches et au col de MORDÉLIA */
export function lambeaux(s) {
  const g = s.g, A = g.attributes, P = A.position, N = A.normal, I = g.index.array, R = hasard(5), cles = Object.keys(A), plus = {}, ix = []; for (const k of cles) plus[k] = []; let q = P.count;
  const pres = (x, y, z) => { let m = 9, k = 0; for (let i = 0; i < P.count; i++) { const o = A.aOs.getX(i); if (o > 1) continue; const e = (P.getX(i) - x) ** 2 + (P.getY(i) - y) ** 2 + (P.getZ(i) - z) ** 2; if (e < m) { m = e; k = i; } } return k; };
  for (const [y0, rx, rz, cz, nb, l0, l1] of [[1.09, .172, .150, .030, 30, .12, .24], [1.00, .165, .145, .030, 34, .10, .18], [.93, .150, .135, .032, 30, .07, .13]]) for (let i = 0; i < nb; i++) {
    const h0 = y0 + (R() - .5) * .07, an = (i + R() * .8) / nb * Math.PI * 2, x = Math.sin(an), z = Math.cos(an), pr = pres(x * rx, h0, z * rz + cz), px = P.getX(pr), pz = P.getZ(pr), la = .016 + .016 * R(), lo = l0 + (l1 - l0) * R(), tx = z, tz = -x, L = 5, pen = (R() - .5) * .03;
    for (let j = 0; j <= L; j++) { const t = j / L, w = la * (1 - .75 * t * t) * (.8 + .4 * R()), y = h0 - lo * t, rentre = Math.min(1.045, .955 + t * .5) - .35 * Math.max(0, .98 - y) / .18 * .5; for (const c of [-1, 1]) { const X = px * rentre + tx * w * c + x * .007 + pen * t, Z = (pz - cz) * rentre + cz + tz * w * c + z * .007, dx = X - P.getX(pr), dy = y - P.getY(pr), dz = Z - P.getZ(pr);
      for (const k of cles) { const at = A[k]; if (k === 'position' || k === 'aPoing' || k === 'aMi') plus[k].push(at.getX(pr) + dx, at.getY(pr) + dy, at.getZ(pr) + dz); else if (k === 'normal' || k === 'aNp') plus[k].push(...[x * 127, 8, z * 127].slice(0, at.itemSize)); else if (k === 'aCol') plus[k].push(0, Math.round(255 * t), 115); else for (let e = 0; e < at.itemSize; e++) plus[k].push(at.array[pr * at.itemSize + e]); } } if (j) { const b_ = q + j * 2; ix.push(b_ - 2, b_, b_ - 1, b_ - 1, b_, b_ + 1, b_ - 2, b_ - 1, b_, b_ - 1, b_ + 1, b_); } }
    q += (L + 1) * 2;
  }
  for (const k of cles) { const at = A[k], r = new at.array.constructor(at.array.length + plus[k].length); r.set(at.array); r.set(plus[k], at.array.length); g.setAttribute(k, new T.BufferAttribute(r, at.itemSize, at.normalized)); }
  g.setIndex(new T.BufferAttribute(Uint16Array.from([...I, ...ix]), 1));
}
