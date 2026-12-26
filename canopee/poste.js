// Hard Monkey — le poste de Léa, à la planque : les caméras des cartes sur quatre écrans, son ordinateur qui dit où aller, et le fauteuil qui tourne avec elle
import * as T from './lib/three.module.js';
import { mergeGeometries } from './lib/BufferGeometryUtils.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp;
/** nom de la caméra, et sa case dans la planche des cartes [colonne, rangée] */
const CAMS = [['CANOPÉE', 0, 0], ['BACKROOM', 1, 0], ['COLLÈGE', 0, 1], ['GRAND LABO', 1, 1]];
const FRAG = `varying vec2 u;uniform sampler2D m,l;uniform vec2 c;uniform float uT,g,k;
float h_(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 q=u;float s=floor(uT*14.)/14.,saut=step(.955,h_(vec2(floor(uT*1.3)+g*13.,3.7)));
/* l'image décroche un instant, puis revient */q.x+=saut*.05*sin(q.y*34.+uT*50.)*step(.4,h_(vec2(floor(q.y*18.),s)));
/* la caméra balaie lentement la pièce */vec2 z=vec2(.5)+(q-.5)*.74+vec2(.125*sin(uT*.13+g*2.1),.05*sin(uT*.09+g*1.3));z=clamp(z,.015,.985);vec3 x=texture2D(m,(c+vec2(z.x,1.-z.y))*.5).rgb;float y=pow(max(0.,dot(x,vec3(.3,.59,.11))),.72)*1.5;
vec3 t=mix(vec3(.50,1.,.70),vec3(.66,.86,1.),step(1.5,g))*y;t*=.80+.20*sin(u.y*300.);t+=(h_(floor(q*vec2(220.,140.))+s*37.)-.5)*.16*(.35+y);t+=.06*smoothstep(.10,.0,abs(fract(u.y+uT*.11)-.5));
/* parfois, plus rien : de la neige */float n=step(.975,h_(vec2(floor(uT*.45)+g*7.3,9.1)));t=mix(t,vec3(h_(floor(q*vec2(150.,95.))+s*11.)*.8),n);
vec2 e=u*(1.-u);t*=.35+.65*pow(clamp(e.x*e.y*18.,0.,1.),.35);vec4 o=texture2D(l,u);t=mix(t,o.rgb*1.1,o.a);
/* le point rouge de l'enregistrement */vec2 d=(u-vec2(.925,.885))*vec2(1.62,1.);t=mix(t,vec3(1.,.10,.05),smoothstep(.030,.022,length(d))*step(.5,fract(uT*.8)));gl_FragColor=vec4(t*k,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return { c, x, t }; };
function etiquette(nom, n) { const { x, t } = toile(400, 250); x.font = '700 25px ui-monospace,Menlo,Consolas,monospace'; x.fillStyle = '#eafff2'; x.shadowColor = '#000'; x.shadowBlur = 5; x.fillText(`CAM ${n} · ${nom}`, 16, 34); x.font = '600 20px ui-monospace,Menlo,Consolas,monospace'; x.textAlign = 'right'; x.fillText('REC', 358, 34); x.textAlign = 'left'; x.fillText('25-12  INFRAROUGE', 16, 236); return t; }
/** r : les points de la carte ; vues : la planche des quatre cartes ; gr : le groupe de la salle */
export function batirPoste(r, vues, gr) {
  const g = new T.Group(); gr.add(g); const uT = { value: 0 }, k = { value: 1 }, mur = CAMS.map(([nom, c, l], i) => { const [x, y, z, L, H] = r.ecrans[i], m = new T.Mesh(new T.PlaneGeometry(L, H), new T.ShaderMaterial({ uniforms: { m: { value: vues }, l: { value: etiquette(nom, i + 1) }, c: { value: new T.Vector2(c, l) }, uT, k, g: { value: i } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: FRAG })); m.position.set(x, y, z); m.rotation.y = Math.PI; m.matrixAutoUpdate = false; m.updateMatrix(); g.add(m); return m; });
  const [x, y, z, L, H] = r.ecrans[4], o = toile(720, 426), pc = new T.Mesh(new T.PlaneGeometry(L, H), new T.MeshBasicMaterial({ map: o.t, color: '#dfe6e2' })); pc.position.set(x, y, z); pc.rotation.y = Math.PI; pc.matrixAutoUpdate = false; pc.updateMatrix(); g.add(pc);
  /* la lueur des écrans */ const lu = new T.Sprite(new T.SpriteMaterial({ color: '#69c79a', transparent: true, opacity: .10, depthWrite: false, blending: T.AdditiveBlending, map: (() => { const q = toile(64, 64), d = q.x.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, '#fff'); d.addColorStop(1, 'rgba(255,255,255,0)'); q.x.fillStyle = d; q.x.fillRect(0, 0, 64, 64); return q.t; })() })); lu.position.set(x, 1.62, z - .10); lu.scale.set(2.6, 2.0, 1); g.add(lu);
  return { g, uT, k, mur, pc, o, cle: '', fauteuil: fauteuil(g, r.lea), lu };
}
/** un fauteuil de bureau : cinq branches à roulettes, un vérin, une assise et un dossier arrondis */
function fauteuil(gr, [x, , z]) {
  const st = o => new T.MeshStandardMaterial({ roughness: .7, ...o }), noir = st({ color: '#1b1c1d', roughness: .55, metalness: .2 }), tis = st({ color: '#3b3a35', roughness: .95 }), P = new T.Group(), a = [], b = [], C = (r0, r1, h) => new T.CylinderGeometry(r0, r1, h, 12);
  const rond = (w, h, e, r) => { const s = new T.Shape(), c = .055; s.moveTo(-w + c, -h); s.lineTo(w - c, -h); s.quadraticCurveTo(w, -h, w, -h + c); s.lineTo(w * .94, h - c); s.quadraticCurveTo(w * .92, h, w * .92 - c, h); s.lineTo(-w * .92 + c, h); s.quadraticCurveTo(-w * .92, h, -w * .94, h - c); s.lineTo(-w, -h + c); s.quadraticCurveTo(-w, -h, -w + c, -h); return new T.ExtrudeGeometry(s, { depth: e, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 4, curveSegments: 6 }).translate(0, 0, -e / 2); };
  for (let i = 0; i < 5; i++) { const w = i / 5 * Math.PI * 2 + .3; a.push(new T.BoxGeometry(.045, .032, .27).translate(0, .085, .145).rotateY(w), C(.027, .027, .038).rotateZ(Math.PI / 2).translate(0, .028, .275).rotateY(w)); } a.push(C(.028, .036, .22).translate(0, .19, 0), C(.018, .018, .16).translate(0, .33, 0), new T.BoxGeometry(.24, .025, .22).translate(0, .395, .0));
  /* l'attache du dossier : une lame de métal qui remonte derrière */ a.push(new T.BoxGeometry(.055, .012, .16).translate(0, .40, -.17), new T.BoxGeometry(.055, .30, .012).rotateX(-.12).translate(0, .55, -.262));
  b.push(rond(.195, .185, .035, .028).rotateX(-Math.PI / 2).translate(0, .435, .02), rond(.17, .15, .022, .022).rotateX(-.10).translate(0, .80, -.262));
  const u = (l, m) => { const q = new T.Mesh(mergeGeometries(l.map(v => { const w = v.index ? v.toNonIndexed() : v; for (const n of Object.keys(w.attributes)) if (!['position', 'normal', 'uv'].includes(n)) w.deleteAttribute(n); return w; })), m); return q; }, bas = u(a.slice(0, 11), noir), haut = new T.Group(); haut.add(u(a.slice(11), noir), u(b, tis)); P.add(bas, haut); P.position.set(x, 0, z); gr.add(P); P.haut = haut; return P;
}
/** ce que montre l'ordinateur : la prochaine destination, ce qu'on y cherche, et les quatre cartes d'un coup d'œil */
function ecrire(o, d) {
  const { x, t } = o, mono = 'ui-monospace,Menlo,Consolas,monospace', w = 720, h = 426; x.fillStyle = '#06110d'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(80,220,150,.10)'; x.lineWidth = 1; for (let i = 0; i < w; i += 24) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } for (let i = 0; i < h; i += 24) { x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); }
  x.fillStyle = '#0f3426'; x.fillRect(0, 0, w, 46); x.fillStyle = '#9dffc4'; x.font = `700 24px ${mono}`; x.textAlign = 'left'; x.fillText('POSTE DE LÉA', 18, 32); x.textAlign = 'right'; x.fillText(d.h, w - 18, 32); x.textAlign = 'left';
  x.fillStyle = '#6fae90'; x.font = `600 21px ${mono}`; x.fillText(d.a, 20, 86); x.fillStyle = '#f2fff7'; x.font = '800 50px Oswald,"Arial Narrow",system-ui,sans-serif'; x.fillText(d.b, 18, 142, w - 36); x.fillStyle = d.col || '#ffd58a'; x.font = `600 25px ${mono}`; d.c.forEach((l, i) => x.fillText(l, 20, 184 + i * 34, w - 40));
  x.strokeStyle = '#1d5a41'; x.lineWidth = 2; x.beginPath(); x.moveTo(18, 268); x.lineTo(w - 18, 268); x.stroke(); x.font = `600 22px ${mono}`; d.l.forEach((l, i) => { const y = 302 + i * 31; x.fillStyle = l[2] || '#8fd8b4'; x.beginPath(); x.arc(29, y - 7, 6, 0, 7); x.fill(); x.fillStyle = '#bfe9d2'; x.fillText(l[0], 48, y, 250); x.fillStyle = '#8fc7aa'; x.fillText(l[1], 312, y, w - 332); }); t.needsUpdate = true;
}
/** p : le poste ; o : { temps, dit (ce que montre l'ordinateur), pres (distance du joueur), angle (où regarde Léa, ou rien) } */
export function majPoste(p, dt, o) {
  p.uT.value = o.temps % 1000; p.k.value = .92 + .05 * Math.sin(o.temps * 9.3); p.lu.material.opacity = .09 + .015 * Math.sin(o.temps * 5.1) * Math.sin(o.temps * 13); if (o.angle !== undefined) p.fauteuil.haut.rotation.y = o.angle;
  if (o.pres < 9) { const cle = JSON.stringify(o.dit); if (cle !== p.cle) { p.cle = cle; ecrire(p.o, o.dit); } }
}
