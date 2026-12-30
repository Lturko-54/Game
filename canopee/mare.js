// Hard Monkey — la vie de l'eau : la brasse à la main, les bulles, les ronds, les nénuphars et leurs grenouilles (étang de la canopée, rivière du chapitre 7)
import * as T from './lib/three.module.js';
import { mergeGeometries } from './lib/BufferGeometryUtils.js';
import * as Son from './son.js';
import { ETANG, RIV, LEGER, sol, solE, distance } from './monde.js';
import { bruit } from './chasse.js';
import { P, S, H, temps, joueurs, eclabousse, vibrer, Rendu as R, rig } from './jeu.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, al = (a = 0, b = 1) => a + (b - a) * Math.random(), M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(0, 0, 0, 'YXZ'), v0 = V(), v1 = V(), v2 = V(), v3 = V();
const suite = g => () => (g = (g * 16807) % 2147483647) / 2147483647;
const ZONES = { jungle: { eau: () => ETANG.y, fond: (x, z) => sol(x, z) }, epave: { eau: () => RIV.y, fond: (x, z) => solE(x, z) } };
const uT = { value: 0 }, uH = { value: 900 };

/* ================= la brasse ================= */
/** On tire l'eau vers soi, paumes ouvertes : le corps part devant, là où on regarde. Ramener les mains devant ne freine presque pas. */
const NA = [0, 1].map(() => ({ q: V(), t: 0, d: 0 }));
export function brasse(dt, eau) {
  let deux = 0; const f = v0.set(0, 0, -1).applyQuaternion(P.tete.q), c = v1.set(-f.z, 0, f.x).normalize();
  for (const h of H) { const n = NA[h.i]; /* le geste seul, sans le trajet du corps */ v2.subVectors(h.p, rig.position); if (n.l && dt > 0 && n.l.distanceTo(v2) < .35) n.q.lerp(v3.subVectors(v2, n.l).divideScalar(Math.max(dt, .004)).clampLength(0, 6), Math.min(1, dt * 30)); else n.q.set(0, 0, 0); (n.l ||= V()).copy(v2); n.d = h.prise || P.perdu & 1 << h.i || h.p.y > eau + .04 ? 0 : 1; n.a = n.d ? Math.max(0, -n.q.dot(f)) : 0; if (n.a > .45) deux++; }
  for (const h of H) {
    const n = NA[h.i]; if (!n.d) continue; const k = n.q.length(); if (k < .25) continue;
    const lat = Math.max(0, n.q.dot(c) * (h.i ? 1 : -1)), av = (n.a + .3 * lat) * (deux > 1 ? 1.35 : 1) * 1.2, y = (Math.max(0, -n.q.y) * .55 - Math.max(0, n.q.y) * .35) * (1 - .6 * Math.abs(f.y));
    P.vel.addScaledVector(f, av * dt); P.vel.y += y * dt; const e = n.a + .3 * lat + Math.abs(y);
    if (e > .5) { vibrer(h, clamp(e * .12, .05, .4), 20); if ((n.t -= dt) < 0) { n.t = .6; Son.jouer('nage', h.p); } if (Math.random() < dt * 14 * Math.min(2, e)) lacherBulles(h.p, 1, .05, n.q, .5); if (h.p.y > eau - .12 && Math.random() < dt * 7) { rond(h.p.x, eau, h.p.z, .5); eclabousse(v2.set(h.p.x, eau, h.p.z), 3, '#a9d4dd', 1.3); } }
  }
  if (P.vel.length() > 3.4) P.vel.setLength(3.4);
}

/* ================= bulles, ronds, voile ================= */
const VB = `gl_Position=projectionMatrix*v;gl_PointSize=v.z<-.04?clamp(s*projectionMatrix[1][1]*uH/-v.z,1.,220.):0.;`;
/* une bulle : presque rien au milieu, un bord brillant, un reflet de lune en haut */
const FB = `uniform float uK;varying float a;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;float b=pow(r,2.6)*smoothstep(1.,.86,r),h=smoothstep(.30,.0,length(p-vec2(-.34,-.42))),l=smoothstep(.55,.95,r)*smoothstep(-.2,.9,p.y)*.35;gl_FragColor=vec4((vec3(.42,.72,.74)*(b+l)+vec3(.95,1.,1.)*h)*uK,clamp(.05+b*.75+h+l,0.,1.)*a);
#include <colorspace_fragment>
}`;
const NB = 240, bp = new Float32Array(NB * 3), bs = new Float32Array(NB * 2), B = Array.from({ length: NB }, () => ({ v: V(), r: 0, t: 0, y: 0, k: 0 })); let ib = 0, pool = null, ronds = null, voile = null, neige = null, ir = 0, voT = 9, voS = 1;
const NR = 26, rA = new Float32Array(NR * 4).fill(-99);
function outils() {
  if (pool) return; const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(bp, 3)); g.setAttribute('b', new T.BufferAttribute(bs, 2));
  pool = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uH, uK: { value: .5 } }, vertexShader: `attribute vec2 b;varying float a;uniform float uH;void main(){vec4 v=modelViewMatrix*vec4(position,1.);float s=b.x;a=b.y;${VB}}`, fragmentShader: FB })); pool.frustumCulled = false; pool.renderOrder = 7; S.add(pool);
  const q = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2); q.setAttribute('r', new T.InstancedBufferAttribute(rA, 4)); ronds = new T.InstancedMesh(q, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, uniforms: { uT }, vertexShader: 'attribute vec4 r;varying vec2 u;varying float t;uniform float uT;varying vec3 w;void main(){t=(uT-r.w)/1.9;u=position.xz;float s=t<0.||t>1.?0.:abs(r.z)*(.25+1.1*sqrt(max(t,0.)));w=vec3(r.x+position.x*s,0.,r.y+position.z*s);w.y=instanceMatrix[3].y+.012;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: 'varying vec2 u;varying float t;varying vec3 w;void main(){float d=length(u);if(d>1.)discard;float a=(smoothstep(.10,.0,abs(d-.9))+.6*smoothstep(.08,.0,abs(d-.62))*step(.15,t)+.35*smoothstep(.07,.0,abs(d-.36))*step(.3,t))*pow(1.-t,1.6);gl_FragColor=vec4(vec3(.42,.58,.62),a*.42*exp(-distance(cameraPosition,w)*.05));\n#include <colorspace_fragment>\n}' }), NR); ronds.frustumCulled = false; ronds.renderOrder = 4; S.add(ronds);
  /* le rideau de bulles autour du visage quand on perce la surface, puis l'eau qui ruisselle quand on ressort */
  voile = new T.Mesh(new T.SphereGeometry(.42, 28, 18), new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, side: 1, uniforms: { t: { value: 9 }, s: { value: 1 } }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 p;uniform float t,s;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
float bul(vec2 u,float d){vec2 i=floor(u),f=fract(u)-.5;float k=h(i+d);vec2 o=vec2(h(i+d+3.),h(i+d+7.))*.5-.25;float r=length(f-o),R=.10+.22*k;return step(.56,k)*(smoothstep(.035,.0,abs(r-R))*.55+smoothstep(R*.4,0.,length(f-o+vec2(R*.3,-R*.35)))*.6);}
void main(){vec2 u=vec2(atan(p.z,p.x)*2.2,p.y*2.6);float a;vec3 c;
if(s>.5){float k=exp(-t*2.6);a=0.;for(int i=0;i<3;i++){float z=2.1+float(i)*2.3;a+=bul(u*z*vec2(1.,.9)-vec2(sin(t*3.+z)*.12,t*(2.6+z*.5)),float(i)*17.)*(.75-.15*float(i));}float n=.35+.3*sin(u.x*3.+t*5.)*sin(u.y*4.-t*9.);a=clamp(a*k*1.3+n*exp(-t*6.),0.,.8);c=vec3(.50,.74,.76)*.55;}
else{float k=exp(-t*1.5),l=h(vec2(floor(u.x*9.),1.)),y=u.y*1.4+t*(1.6+2.6*l)+l*9.,q=fract(u.x*9.)-.5;a=step(.5,l)*smoothstep(.34,.0,abs(q+.12*sin(y*5.)))*smoothstep(.25,.9,fract(y*.55))*k*.34+exp(-t*7.)*.35;c=vec3(.42,.58,.62)*.6;}
gl_FragColor=vec4(c,a);
#include <colorspace_fragment>
}` })); voile.frustumCulled = false; voile.renderOrder = 45; voile.visible = false; S.add(voile);
  /* poussières en suspension : sans elles, on ne sent pas qu'on avance sous l'eau */
  { const n = LEGER ? 130 : 220, r = suite(41), a = Float32Array.from({ length: n * 3 }, r), k = new T.BufferGeometry(); k.setAttribute('position', new T.BufferAttribute(a, 3)); neige = new T.Points(k, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT, uH }, vertexShader: 'uniform float uT,uH;varying float a;void main(){vec3 p=position*5.+vec3(.05*sin(uT*.3+position.y*9.),-uT*.02,.05*cos(uT*.25+position.x*9.));p=mod(p-cameraPosition,5.)-2.5;float d=length(p);vec4 v=viewMatrix*vec4(p+cameraPosition,1.);a=smoothstep(2.5,1.4,d)*smoothstep(.15,.5,d);float s=.004+.005*position.z;gl_Position=projectionMatrix*v;gl_PointSize=clamp(s*projectionMatrix[1][1]*uH/-v.z,1.,9.);}', fragmentShader: 'varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(.30,.46,.40,a*.5*smoothstep(.5,.1,r));\n#include <colorspace_fragment>\n}' })); neige.frustumCulled = false; neige.renderOrder = 6; neige.visible = false; S.add(neige); }
}
/** n bulles au point p, éparpillées sur e mètres, emportées par v */
export function lacherBulles(p, n, e = .1, v, k = 1) { const z = ZONES[P.zone]; if (!z) return; outils(); const y = z.eau(); for (let i = 0; i < n; i++) { const j = ib++ % NB, b = B[j]; bp[j * 3] = p.x + al(-e, e); bp[j * 3 + 1] = Math.min(y - .02, p.y + al(-e, e)); bp[j * 3 + 2] = p.z + al(-e, e); b.r = (.006 + .022 * Math.random() ** 2.4) * k; b.t = al(5, 8); b.k = al(0, 6.3); b.v.set(al(-.25, .25), al(-.2, .1), al(-.25, .25)); if (v) b.v.addScaledVector(v, .35); } }
/** un rond qui s'élargit à la surface */
export function rond(x, y, z, s = 1) { outils(); const j = ir++ % NR; rA.set([x, z, s, temps], j * 4); ronds.setMatrixAt(j, M4.makeTranslation(0, y, 0)); ronds.instanceMatrix.needsUpdate = true; ronds.geometry.attributes.r.needsUpdate = true; }
function majBulles(dt, eau) {
  let vif = 0; for (let j = 0; j < NB; j++) { const b = B[j]; if (b.t <= 0) { bs[j * 2 + 1] = 0; continue; } vif = 1; b.t -= dt; const vs = .16 + Math.sqrt(b.r) * 2.6, f = Math.exp(-dt * 3.2); b.v.x *= f; b.v.z *= f; b.v.y = vs + (b.v.y - vs) * f; b.k += dt * 7; const l = j * 3; bp[l] += (b.v.x + Math.cos(b.k) * .07) * dt; bp[l + 1] += b.v.y * dt; bp[l + 2] += (b.v.z + Math.sin(b.k * .8) * .07) * dt; if (bp[l + 1] > eau - b.r * .3) { bp[l + 1] = eau + b.r * .1; b.t = Math.min(b.t, .35); b.v.set(0, 0, 0); if (b.r > .02 && Math.random() < dt * 2) rond(bp[l], eau, bp[l + 2], .16); } bs[j * 2] = b.r; bs[j * 2 + 1] = Math.min(1, b.t * 5); }
  if (vif || pool.visible) { pool.geometry.attributes.position.needsUpdate = pool.geometry.attributes.b.needsUpdate = true; } pool.visible = !!vif;
}
/** le corps entre dans l'eau : gerbe, couronne, bulles entraînées vers le fond, d'autant plus qu'on tombe vite */
export function plonge(p, eau, vy) { const k = clamp(-vy / 6, .15, 1), c = v2.set(p.x, eau, p.z).clone(); Son.jouer('plouf', c); eclabousse(c, 14 + 46 * k | 0, '#a9d4dd', 1.6 + 3.2 * k, V(0, 1, 0)); eclabousse(c, 12 * k | 0, '#dff2f4', 1.4 + 2 * k); rond(c.x, eau, c.z, 1.1 + 1.6 * k); setTimeout(() => rond(c.x, eau, c.z, .9 + k), 260); lacherBulles(c.setY(eau - .35), 24 + 70 * k | 0, .28, V(0, -2.4 * k - .4, 0), 1 + .5 * k); }
/** la tête passe la surface : v = 1 dessous, 0 dessus */
export function visageEau(v) { outils(); voT = 0; voS = v; if (v) lacherBulles(P.tete.p, 26, .3, V(0, -.5, 0), .9); }
/** ce que l'eau fait à la vue après le passage : trouble puis s'éclaircit */
export const trouble = () => voS ? Math.exp(-voT * 1.7) : 0;

/* ================= formes ================= */
const oeuf = (r, x, y, z, cou, sx = 1, sy = 1, sz = 1, n = 9, m = 7) => { const g = new T.SphereGeometry(r, n, m).scale(sx, sy, sz).translate(x, y, z); return teinte(g, cou); };
function teinte(g, f) { const p = g.attributes.position, c = new Float32Array(p.count * 3), k = new T.Color(); for (let i = 0; i < p.count; i++) { typeof f === 'string' ? k.set(f) : f(k, p.getX(i), p.getY(i), p.getZ(i)); k.toArray(c, i * 3); } g.setAttribute('color', new T.BufferAttribute(c, 3)); return g; }
/** un membre : anneaux posés le long d'une courbe, toujours le même nombre de points pour passer d'une pose à l'autre */
function membre(pts, rs, cou, n = 6, seg = 10) { const c = new T.CatmullRomCurve3(pts.map(p => V(...p)), false, 'catmullrom', .35), p = [], ix = [], uv = []; const N = V(), Bn = V(), t = V(); for (let i = 0; i <= seg; i++) { const u = i / seg, o = c.getPoint(u); c.getTangent(u, t); N.set(1, 0, 0).cross(t); if (N.lengthSq() < .01) N.set(0, 1, 0).cross(t); N.normalize(); Bn.crossVectors(t, N); const w = u * (rs.length - 1), a = Math.min(rs.length - 2, Math.floor(w)), r = (i === 0 || i === seg ? .25 : 1) * (rs[a] + (rs[a + 1] - rs[a]) * (w - a)); for (let k = 0; k <= n; k++) { const q = k / n * 6.2832; p.push(o.x + (N.x * Math.cos(q) + Bn.x * Math.sin(q)) * r, o.y + (N.y * Math.cos(q) + Bn.y * Math.sin(q)) * r, o.z + (N.z * Math.cos(q) + Bn.z * Math.sin(q)) * r); uv.push(k / n, u); if (i && k) { const e = i * (n + 1) + k; ix.push(e, e - n - 2, e - 1, e, e - n - 1, e - n - 2); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return teinte(g, cou); }
/** la grenouille, assise (s = 0) ou en plein saut (s = 1), la gorge gonflée (o = 1) ; elle regarde +z, unité : le centimètre */
function formeG(s, o) {
  const dos = new T.Color('#4f7a22'), tache = new T.Color('#1f3a10'), ventre = new T.Color('#c9c78c'), rt = suite(9), T0 = Array.from({ length: 13 }, () => [rt() * 5 - 2.5, rt() * 9 - 5, .45 + rt() * .6]);
  const L = [], pi = s ? .02 : -.46, peau = (k, x, y, z) => { k.copy(dos); for (const [a, b, r] of T0) { const d = Math.hypot(x - a, z - b); if (d < r) k.lerp(tache, clamp((r - d) / r * 3, 0, .85)); } const l = Math.abs(Math.abs(x) - 1.75); if (l < .22 && z < 2) k.lerp(new T.Color('#9aa84a'), .7 * (1 - l / .22)); k.lerp(ventre, clamp(-.1 - y * .8, 0, 1)); };
  { const g = new T.SphereGeometry(1, 18, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const u = (z + 1) / 2, l = 2.55 * (1 - .28 * Math.max(0, z) ** 2 - .12 * Math.max(0, -z)), h = (y > 0 ? 1.55 : 1.75) * (1 - .38 * Math.max(0, z)); let X = x * l, Y = y * h, Z = z * 4.6; if (y > 0) Y += .32 * Math.exp(-(((z + .25) / .35) ** 2)); if (y < .02 && z > .1) { const k = Math.exp(-(((z - .5) / .26) ** 2)) * -Math.min(0, y); Y -= k * (.35 + o * 1.9); X *= 1 + o * .35 * k; Z += o * .5 * k; } if (Math.abs(y) < .16 && z > .55) { X *= 1.03; } p.setXYZ(i, X, Y, Z); } g.computeVertexNormals(); L.push(teinte(g, peau)); }
  for (const c of [-1, 1]) { L.push(oeuf(.82, c * 1.32, 1.28, 2.35, '#5f8a2a', 1, 1, 1.05), oeuf(.60, c * 1.66, 1.42, 2.55, (k, x, y, z) => { const d = Math.hypot((y - 1.44) * 1.9, z - 2.62); k.set(d < .34 ? '#050504' : '#c98a1e'); }, .85, 1, 1, 12, 10)); L.push(oeuf(.42, c * 2.15, .55, 1.35, '#6b7a30', .35, 1, 1, 8, 6)); }
  const tete = mergeGeometries(L); tete.rotateX(pi).translate(0, s ? 1.6 : 2.55, 0); const G = [tete], pa = (k, x, y, z) => { k.set('#55802a').lerp(tache, .75 * clamp(Math.sin(z * 2.1 + x * .7) * 3 - 1.7, 0, 1)); }, doigts = (x, y, z, a, e, l) => { for (let i = 0; i < 4; i++) { const b = a + (i - 1.5) * e; G.push(membre([[x, y, z], [x + Math.sin(b) * l * .55, y + .06, z + Math.cos(b) * l * .55], [x + Math.sin(b) * l, y, z + Math.cos(b) * l]], [.17, .11, .19], '#6a8a35', 4, 4)); } };
  for (const c of [-1, 1]) {
    if (s) { G.push(membre([[c * 1.7, 1.3, 1.6], [c * 2.3, .9, .2], [c * 2.1, .7, -1.2], [c * 1.9, .7, -2.2]], [.62, .5, .36, .24], pa)); doigts(c * 1.9, .7, -2.2, Math.PI, .3, .9); G.push(membre([[c * 1.3, 1.4, -3.4], [c * 2.2, 1.3, -5.6], [c * 2.0, 1.1, -8.4], [c * 1.7, 1, -11], [c * 1.6, .9, -12.4]], [.95, 1.0, .62, .36, .24], pa, 7, 14)); doigts(c * 1.6, .9, -12.4, Math.PI, .2, 2); }
    else { G.push(membre([[c * 1.7, 2.5, 2.3], [c * 2.75, 1.7, 1.7], [c * 2.45, .8, 2.7], [c * 2.3, .18, 3.1]], [.62, .52, .36, .24], pa)); doigts(c * 2.3, .16, 3.1, c * .3, .42, .9); G.push(membre([[c * 1.4, 1.0, -3.0], [c * 3.6, 1.7, -.9], [c * 3.5, 1.2, -.3], [c * 2.7, .5, -3.6], [c * 3.0, .2, -2.6]], [.95, 1.05, .8, .42, .26], pa, 7, 14)); doigts(c * 3.1, .15, -2.4, c * .55, .24, 2); }
  }
  return mergeGeometries(G).scale(.0125, .0125, .0125);
}
let GG = null, MG = null, FL = null, PA = null;
function formes() {
  if (GG) return; GG = formeG(0, 0); const a = GG.attributes.position.array, dif = g => { const p = g.attributes.position.array, d = new Float32Array(p.length); for (let i = 0; i < p.length; i++) d[i] = p[i] - a[i]; return new T.BufferAttribute(d, 3); }; GG.morphAttributes.position = [dif(formeG(1, 0)), dif(formeG(0, 1))]; GG.morphTargetsRelative = true; GG.computeBoundingSphere(); GG.boundingSphere.radius = .3; MG = new T.MeshStandardMaterial({ vertexColors: true, roughness: .4, metalness: 0 });
  /* la feuille : une fente, des nervures en rayons, un bord un peu relevé et rongé */
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), r = suite(5); x.translate(128, 128); const d = x.createRadialGradient(0, 0, 6, 0, 0, 128); d.addColorStop(0, '#7d9a4a'); d.addColorStop(.18, '#3f6a26'); d.addColorStop(.8, '#2f5a20'); d.addColorStop(.95, '#4a5a22'); d.addColorStop(1, '#5a3a22'); x.fillStyle = d; x.fillRect(-128, -128, 256, 256);
  for (let i = 0; i < 260; i++) { const t = r() * 6.28, l = 128 * Math.sqrt(r()); x.fillStyle = ['rgba(20,40,10,.22)', 'rgba(140,160,70,.16)', 'rgba(110,80,30,.2)'][i % 3]; x.beginPath(); x.ellipse(Math.cos(t) * l, Math.sin(t) * l, 2 + r() * 8, 1 + r() * 5, t, 0, 7); x.fill(); }
  for (let i = 0; i < 19; i++) { const t = i / 19 * 6.2832 + .16; x.strokeStyle = 'rgba(150,180,95,.75)'; x.lineWidth = 2.2; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(t) * 78, Math.sin(t) * 78); x.stroke(); x.lineWidth = 1.1; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(Math.cos(t) * 78, Math.sin(t) * 78); x.lineTo(Math.cos(t + s * .10) * 120, Math.sin(t + s * .10) * 120); x.stroke(); } }
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4;
  const p = [], uv = [], ix = [], n = 40, A = 5; for (let k = 0; k <= A; k++) for (let i = 0; i <= n; i++) { const t = .11 + i / n * (6.2832 - .22), e = k / A, bo = 1 + .025 * Math.sin(t * 9) + .018 * Math.sin(t * 23 + 1), l = e * bo * (1 - .0 * t), y = .055 * e ** 6 * (1 + .6 * Math.sin(t * 5)) - .012 * Math.sin(e * 3.14) + .006 * Math.sin(t * 19) * e * e; p.push(Math.cos(t) * l, y, Math.sin(t) * l); uv.push(.5 + Math.cos(t) * e * .49, .5 + Math.sin(t) * e * .49); if (k && i) { const q = k * (n + 1) + i; ix.push(q, q - 1, q - n - 2, q, q - n - 2, q - n - 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); { const no = g.attributes.normal; if (no.getY(60) < 0) { const q = g.index.array; for (let i = 0; i < q.length; i += 3) { const w = q[i]; q[i] = q[i + 1]; q[i + 1] = w; } g.computeVertexNormals(); } } PA = { g, m: new T.MeshStandardMaterial({ map: tx, bumpMap: tx, bumpScale: 1.2, roughness: .42, side: 2, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }) };
  /* la fleur : trois rangs de pétales et un cœur jaune */
  const F = []; for (const [nb, l, o, h] of [[9, 1, 1.12, 0], [8, .86, .78, .02], [6, .66, .42, .04]]) for (let i = 0; i < nb; i++) { const q = new T.SphereGeometry(.5, 8, 6).scale(.36, .09, 1); q.translate(0, 0, .5); const w = q.attributes.position; for (let j = 0; j < w.count; j++) { const z = w.getZ(j); w.setY(j, w.getY(j) + z * z * .28); w.setX(j, w.getX(j) * (1 - .55 * z * z)); } q.computeVertexNormals(); teinte(q, (k, x, y, z) => k.set('#f3d9e4').lerp(new T.Color('#c65a8a'), clamp(z * 1.1 - .35, 0, .8))); q.scale(l, l, l).rotateX(-(1.5708 - o) * .95).rotateY(i / nb * 6.2832 + nb).translate(0, h, 0); F.push(q); } F.push(oeuf(.13, 0, .12, 0, '#e8b52e', 1, .8, 1)); FL = { g: mergeGeometries(F), m: new T.MeshStandardMaterial({ vertexColors: true, roughness: .55, side: 2 }) };
}

/* ================= la mare d'une carte ================= */
const MARES = {};
function creer(z) {
  formes(); outils(); const D = ZONES[z], eau = D.eau(), r = suite(z === 'jungle' ? 321 : 77), en = (a, b) => a + (b - a) * r(), G = new T.Group(); G.name = 'mare'; const F = [], J = z === 'jungle', but = LEGER ? 22 : 30;
  /* feuilles : au calme, près des bords, jamais sous la cascade ni contre un rocher */
  for (let i = 0; i < 900 && F.length < but; i++) { let x, y; if (J) { const a = en(0, 6.283), d = en(2.6, 7.4); x = ETANG.x + Math.cos(a) * d; y = ETANG.z + Math.sin(a) * d; if (Math.hypot(x - 40, y - 3) < 3.6) continue; } else { y = en(-15, 23.5); if (Math.abs(y - 17.1) < 2.4 || Math.abs(y + 8.5) < 2) continue; x = RIV.x(y) + (r() < .5 ? -1 : 1) * (RIV.l(y) + en(-1.3, .5)); } const s = en(.2, .42), p = eau - D.fond(x, y); if (p < .22 || p > (J ? 3.4 : 1.9) || distance(x, eau + .05, y, true) < s * .7 || F.some(f => Math.hypot(f.x - x, f.z - y) < (f.s + s) * .97)) continue; F.push({ x, z: y, s, a: en(0, 6.28), dx: 0, dz: 0, vx: 0, vz: 0, t: en(0, 6), pe: 0, y: 0, g: null }); }
  const m = new T.InstancedMesh(PA.g, PA.m, F.length), c = new T.Color(); F.forEach((f, i) => m.setColorAt(i, c.setRGB(en(.8, 1.15), en(.85, 1.15), en(.7, 1)))); m.frustumCulled = false; G.add(m); const fl = F.filter((f, i) => i % 5 === 2), mf = new T.InstancedMesh(FL.g, FL.m, Math.max(1, fl.length)); mf.frustumCulled = false; G.add(mf);
  /* grenouilles : une par feuille assez grande */
  const gr = F.filter(f => f.s > .25 && !fl.includes(f)).filter((_, i) => i % 2 === 0).slice(0, J ? 7 : 6).map((f, i) => { const g = new T.Mesh(GG, MG); g.morphTargetInfluences = [0, 0]; g.scale.setScalar(en(.85, 1.2)); G.add(g); f.g = i + 1; return { i, g, f, et: 'pose', t: en(0, 3), a: en(0, 6.28), p: V(f.x, eau, f.z), o: 0, co: en(4, 12), av: 0, n: 0 }; });
  /* bulles qui montent du fond, par colonnes et par bouffées */
  const p = [], b = []; for (let i = 0, k = 0; i < 400 && k < (J ? 9 : 10); i++) { let x, y; if (J) { const a = en(0, 6.283), d = en(.3, 5.6); x = ETANG.x + Math.cos(a) * d; y = ETANG.z + Math.sin(a) * d; } else { y = en(-20, 24); x = RIV.x(y) + en(-.7, .7) * RIV.l(y); } const h = eau - D.fond(x, y); if (h < .7) continue; k++; for (let q = 0; q < (LEGER ? 11 : 15); q++) { p.push(x + en(-.07, .07), eau, y + en(-.07, .07)); b.push(r(), .004 + .013 * r() ** 2, h, k); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('b', new T.Float32BufferAttribute(b, 4)); const bu = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT, uH, uK: { value: .5 } }, vertexShader: `attribute vec4 b;varying float a;uniform float uT,uH;void main(){float d=(b.z/(.17+sqrt(b.y)*2.2))*1.12,c=uT/d+b.x,t=fract(c)*1.12,k=fract(sin(floor(c)*12.9+b.x*78.2)*437.5);float h=min(t,1.),e=h*b.z;vec3 p=position+vec3(sin(e*9.+b.x*40.)*.035*min(1.,e*2.),-b.z+e,cos(e*7.+b.x*70.)*.035*min(1.,e*2.));p.x+=sin(b.x*300.)*.1*e;p.z+=cos(b.x*300.)*.1*e;float s=b.y*(.7+.5*h);p.y+=t>1.?s*.35:0.;a=step(.38,k)*smoothstep(0.,.05,t)*smoothstep(1.12,1.10,t);vec4 v=modelViewMatrix*vec4(p,1.);a*=smoothstep(16.,9.,-v.z);${VB}}`, fragmentShader: FB })); bu.frustumCulled = false; bu.renderOrder = 7; G.add(bu);
  S.add(G); return { G, F, fl, m, mf, gr, eau, D, J, sale: 1 };
}
/** les joueurs de cette carte : { p : la tête, moi } */
const tetes = () => joueurs(P.zone); let peur = null;
/** un coup de feu, une explosion : elles sautent toutes */
export const effrayer = (p, r) => { peur = { p: p.clone(), r }; };
const plusPres = (x, z, T_) => { let d = 99, q = null; for (const j of T_) { const e = Math.hypot(j.p.x - x, j.p.z - z); if (e < d) { d = e; q = j; } } return [d, q]; };
function coasser(g, k) { g.av = 1; Son.jouer('coa', g.p, k); }
function sauter(M, g, q, moi) {
  if (g.f) { g.f.pe = 1; g.f.g = null; } const dx = g.p.x - q.x, dz = g.p.z - q.z; let a = Math.atan2(dx, dz); const l0 = M.J ? 1.5 : 1.2; for (let i = 0; i < 9; i++) { const b = a + [0, .5, -.5, 1, -1, 1.5, -1.5, 2.2, -2.2][i], x = g.p.x + Math.sin(b) * l0, z = g.p.z + Math.cos(b) * l0; if (M.eau - M.D.fond(x, z) > .3 && distance(x, M.eau + .1, z, true) > .12) { a = b; break; } }
  g.de = g.p.clone(); g.va = V(g.p.x + Math.sin(a) * l0, M.eau, g.p.z + Math.cos(a) * l0); g.a = a; g.et = 'saut'; g.t = 0; g.f = null; g.n++; Son.jouer('coa', g.p, 1.1); if (moi) bruit(g.p, 9, 'grenouille');
}
function majGre(M, dt, T_) {
  for (const g of M.gr) {
    g.t += dt; const m = g.g.morphTargetInfluences;
    if (g.et === 'pose') {
      const f = g.f; g.p.set(f.x + f.dx, M.eau + .03 + f.y, f.z + f.dz); const [d, j] = plusPres(g.p.x, g.p.z, T_), vit = j ? Math.max(j.moi ? P.vel.length() : 1.2, 0) : 0, L = j ? Math.abs(j.p.y - g.p.y) : 9;
      /* trop près : elle prévient d'abord (et on l'entend de loin), puis elle saute ; à pas de loup on approche davantage */
      const s = 1.35 + .55 * Math.min(2, vit), pr = d < s + 1.5 && L < 4; if (pr && !g.av) { coasser(g, 1); if (j.moi) bruit(g.p, 6.5, 'grenouille'); g.co = al(1.2, 2.2); } else if (!pr && d > s + 2.6) g.av = 0;
      if (peur && peur.p.distanceTo(g.p) < peur.r) { sauter(M, g, peur.p, 0); continue; } if (d < s && L < 3.2 || H.some(h => P.zone && h.p.distanceTo(g.p) < .45)) { sauter(M, g, j ? j.p : H[0].p, !j || j.moi); continue; }
      if ((g.co -= dt) < 0) { g.co = pr ? al(1.4, 2.6) : al(7, 22); if (d < 24) { coasser(g, pr ? 1 : .5); if (pr && j.moi) bruit(g.p, 6.5, 'grenouille'); g.av = pr ? 1 : 0; } g.gt = .55; } if (g.av && !g.gv) { g.gt = .55; } g.gv = g.av;
      g.gt = Math.max(0, (g.gt || 0) - dt); m[0] = 0; m[1] = g.gt > 0 ? .35 + .65 * Math.abs(Math.sin(g.gt * 11.4)) : .10 + .10 * Math.sin(temps * 9 + g.i); if (pr && j) { const v = Math.atan2(g.p.x - j.p.x, g.p.z - j.p.z), e = Math.atan2(Math.sin(v - g.a), Math.cos(v - g.a)); if (g.t % 1.1 < .25) g.a += e * Math.min(1, dt * 7); }
      g.g.visible = true; g.g.position.copy(g.p); g.g.rotation.set(0, g.a, 0);
    } else if (g.et === 'saut') {
      const D = .52, u = Math.min(1, g.t / D), h = .55 * 4 * u * (1 - u); g.p.lerpVectors(g.de, g.va, u); g.p.y += h; m[0] = Math.min(1, u * 5); m[1] = 0; g.g.position.copy(g.p); g.g.rotation.set(-Math.atan2(.55 * 4 * (1 - 2 * u), 1.5) * .8, g.a, 0, 'YXZ');
      if (u >= 1) { g.et = 'fond'; g.t = 0; g.at = al(9, 20); Son.jouer('plic', g.va); eclabousse(g.va, 12, '#a9d4dd', 1.7, V(0, .6, 0)); rond(g.va.x, M.eau, g.va.z, .8); lacherBulles(v2.copy(g.va).setY(M.eau - .08), 9, .06, V(Math.sin(g.a) * 2, -1.5, Math.cos(g.a) * 2), .6); }
    } else if (g.et === 'fond') { /* elle file sous l'eau, jambes qui poussent, et disparaît dans le noir */
      const u = g.t; g.p.x += Math.sin(g.a) * dt * 1.5 * Math.exp(-u * .6); g.p.z += Math.cos(g.a) * dt * 1.5 * Math.exp(-u * .6); g.p.y = Math.max(M.D.fond(g.p.x, g.p.z) + .06, M.eau - .1 - u * .55); m[0] = .55 + .45 * Math.sin(u * 9); m[1] = 0; g.g.visible = u < 3.2; g.g.position.copy(g.p); g.g.rotation.set(.35, g.a, 0, 'YXZ');
      if (g.t > g.at) { const L = M.F.filter(f => !f.g && f.s > .24 && !M.fl.includes(f) && plusPres(f.x, f.z, T_)[0] > 5.5); if (!L.length) { g.t = g.at - 3; continue; } const f = L[Math.random() * L.length | 0]; f.g = g.i + 1; g.f = f; g.va = V(f.x, M.eau + .03, f.z); g.a = al(0, 6.28); g.de = V(f.x - Math.sin(g.a) * (f.s + .25), M.eau - .08, f.z - Math.cos(g.a) * (f.s + .25)); g.et = 'monte'; g.t = 0; g.av = 0; g.co = al(5, 12); rond(g.de.x, M.eau, g.de.z, .5); }
    } else { const u = Math.min(1, g.t / .42); g.p.lerpVectors(g.de, g.va, u); g.p.y += .22 * 4 * u * (1 - u); m[0] = Math.sin(u * 3.14); m[1] = 0; g.g.visible = true; g.g.position.copy(g.p); g.g.rotation.set(-(1 - 2 * u) * .7, g.a, 0, 'YXZ'); if (u >= 1) { g.et = 'pose'; g.t = 0; g.f.pe = .6; } }
  }
  peur = null;
}
function majFeuilles(M, dt, T_) {
  M.F.forEach((f, i) => {
    /* les nageurs et leurs mains écartent les feuilles, qui reviennent */ let ax = -f.dx * 1.1, az = -f.dz * 1.1; f.t += dt; const pousse = (p, r) => { if (Math.abs(p.y - M.eau) > .75) return; const x = f.x + f.dx - p.x, z = f.z + f.dz - p.z, d = Math.hypot(x, z) || .01; if (d < r + f.s) { const k = (r + f.s - d) * 16 / d; ax += x * k; az += z * k; f.pe = Math.max(f.pe, .5); } }; for (const j of T_) pousse(j.p, .3); for (const h of H) pousse(h.p, .1);
    f.vx = (f.vx + ax * dt) * Math.exp(-dt * 1.8); f.vz = (f.vz + az * dt) * Math.exp(-dt * 1.8); f.dx = clamp(f.dx + f.vx * dt, -1.1, 1.1); f.dz = clamp(f.dz + f.vz * dt, -1.1, 1.1); f.pe *= Math.exp(-dt * 1.6); f.y = .004 * Math.sin(f.t * 1.3 + i) - .018 * f.pe * Math.cos(f.t * 9) - (f.g ? .006 : 0);
    const w = .012 + .10 * f.pe; E.set(Math.sin(f.t * 1.1 + i) * w, f.a + .05 * Math.sin(f.t * .3 + i), Math.cos(f.t * .9 + i) * w); M4.compose(v0.set(f.x + f.dx, M.eau + .03 + f.y, f.z + f.dz), Q.setFromEuler(E), v1.setScalar(f.s)); M.m.setMatrixAt(i, M4);
    const k = M.fl.indexOf(f); if (k >= 0) { M4.compose(v0.set(f.x + f.dx + Math.cos(f.a) * f.s * .2, M.eau + .052 + f.y, f.z + f.dz), Q, v1.setScalar(.105 + .03 * Math.sin(i * 7))); M.mf.setMatrixAt(k, M4); }
  }); M.m.instanceMatrix.needsUpdate = true; M.mf.instanceMatrix.needsUpdate = true;
}
/** à chaque image */
export function majMare(dt) {
  const D = ZONES[P.zone]; for (const z in MARES) MARES[z].G.visible = z === P.zone; if (!D) { if (pool) { pool.visible = ronds.visible = voile.visible = neige.visible = false; } voT = 9; return; }
  const M = MARES[P.zone] ||= creer(P.zone); uT.value = temps; uH.value = R.xr.isPresenting ? (R.xr.getCamera().cameras[0]?.viewport?.w || 1700) : R.domElement.height; ronds.visible = true;
  const T_ = tetes(), t = P.tete.p, loin = M.J ? Math.hypot(t.x - ETANG.x, t.z - ETANG.z) > 34 : false; M.G.visible = !loin; if (!loin) { majFeuilles(M, dt, T_); majGre(M, dt, T_); } majBulles(dt, M.eau);
  voT += dt; neige.visible = !!P.sous; voile.visible = voT < 2.4; if (voile.visible) { voile.position.copy(t); voile.material.uniforms.t.value = voT; voile.material.uniforms.s.value = voS; }
}
/** pour les essais */
export const mare = () => MARES[P.zone], bullesVives = () => B.filter(b => b.t > 0).length;
