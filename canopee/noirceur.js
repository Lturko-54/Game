/* chapitre 1 : la porte du fond du tunnel s'ouvre sur un noir absolu. Le brouillard noir reste derrière la porte ; les morts en sortent */
import * as T from './lib/three.module.js';
import { NIVEAUX, NOIR } from './niveau.js';
/** où ils naissent, au fond du noir, et où ils ont fini de passer la porte */
export const FOND = 2.7, PASSE = .42;
const N_ = 5, AV = 7, PASX = .3, ETALE = 4.2; /* cinq nappes derrière la porte, sept devant, de plus en plus légères ; le noir s'étale sur quatre mètres de couloir */
let g = null, u = null, on = 0;
/** le noir est là : on ne dessine ni la sandbox ni ses portes, qui sont derrière */
export const noirOuvert = () => !!on;
function batir(S) {
  const [x, h, z, l] = NIVEAUX.planque.pts.rideau; g = new T.Group(); S.add(g);
  /* une boîte noire, vue du dedans, un doigt plus étroite que la porte : elle cache aussi le cadre éclairé de la sandbox ; rien ne se voit au fond ni sur les côtés */
  const D = FOND + 1, b = new T.Mesh(new T.BoxGeometry(D, h - .15, l * 2 - .18), new T.MeshBasicMaterial({ color: 0, side: T.BackSide, fog: false })); b.position.set(x + .04 - D / 2, (h - .15) / 2, z); g.add(b); { const i = b.geometry.index.array, k = []; for (let f = 1; f < 6; f++) for (let j = 0; j < 6; j++) k.push(i[f * 6 + j]); b.geometry.setIndex(k); /* sans la face de devant : c'est l'ouverture */ }
  { /* l'encadrement, noirci lui aussi */ const s = new T.Shape(), t = new T.Path(), L = l + .02, i = l - .095; s.moveTo(-L, 0); s.lineTo(L, 0); s.lineTo(L, h + .02); s.lineTo(-L, h + .02); t.moveTo(-i, .001); t.lineTo(-i, h - .155); t.lineTo(i, h - .155); t.lineTo(i, .001); s.holes.push(t); const q = new T.Mesh(new T.ShapeGeometry(s).rotateY(Math.PI / 2), new T.MeshBasicMaterial({ color: '#030303', fog: false })); q.position.set(x + .05, 0, z); g.add(q); }
  /* des nappes de brouillard l'une derrière l'autre : plus il est loin, moins on le voit ; un seul dessin */
  const p = [], q = [], c = [], ix = []; for (let i = N_ - 1; i >= -AV; i--) { const X = x - .02 - i * (i < 0 ? .42 : PASX), n = p.length / 3; for (const [a, y] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { p.push(X, y * (h + .02), z + a * (l + .02)); q.push(a * l, y * h); c.push(i); } ix.push(n, n + 1, n + 2, n, n + 2, n + 3); }
  const m = new T.BufferGeometry(); m.setAttribute('position', new T.Float32BufferAttribute(p, 3)); m.setAttribute('uv', new T.Float32BufferAttribute(q, 2)); m.setAttribute('aN', new T.Float32BufferAttribute(c, 1)); m.setIndex(ix); u = { t: { value: 0 }, o: { value: 0 } };
  const f = new T.Mesh(m, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'attribute float aN;varying vec2 v;varying float n,d;void main(){v=uv;n=aN;vec4 q=modelViewMatrix*vec4(position,1.);d=-q.z;gl_Position=projectionMatrix*q;}',
    fragmentShader: 'uniform float t;uniform float o;varying vec2 v;varying float n,d;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float b(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){vec2 p=v*1.5+n*7.3;float k=b(p+vec2(t*.16,-t*.22))*.65+b(p*2.3+vec2(-t*.2,t*.13))*.35;float a=mix(.34,.5,clamp(n,0.,1.))*(.35+1.3*k)+.35*smoothstep(.7,0.,v.y)*k;if(n<0.){float q=1.+n/8.;a=a*q*q*1.1*smoothstep(.25,.75,k+q*.45);}a*=o*smoothstep(.15,1.1,d);gl_FragColor=vec4(0.,0.,0.,clamp(a,0.,.92));}' })); f.renderOrder = 6; g.add(f);
}
/** voulu : la porte doit s'ouvrir ; leve : la porte n'est plus tout à fait fermée ; ici : je suis à la planque */
export function majNoirceur(S, dt, voulu, leve, ici) { on = (voulu || on && leve) && ici ? 1 : 0; if (!on) { NOIR.value.w = 0; if (g) { g.visible = false; u.o.value = 0; } return; } if (!g) batir(S); g.visible = true; u.t.value += dt; /* il gagne peu à peu, à mesure que la porte se lève */ const o = u.o.value = Math.min(1, u.o.value + dt / 2.5), [x, , z] = NIVEAUX.planque.pts.rideau; NOIR.value.set(x, 1.1, z, ETALE * o); }
