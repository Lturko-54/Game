// Hard Monkey — l'eau vive : une rivière qui reflète la forêt, une cascade en plusieurs nappes, sa brume et ses gouttes
import * as T from './lib/three.module.js';
import { RIV, solE as sol, LUNE, LEGER } from './monde.js';

const V = (x, y, z) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, BRUME = 'vec3(.0035,.0105,.013)';

/* ---------- textures calculées une fois ---------- */
let TX = null;
const suite = g => () => (g = (g * 16807) % 2147483647) / 2147483647;
/** bruit qui se raccorde aux bords : fx cases en largeur, fy en hauteur */
function grille(fx, fy, r) { const t = Float32Array.from({ length: fx * fy }, r); return (u, v) => { const x = u * fx, y = v * fy, i = Math.floor(x), j = Math.floor(y); let a = x - i, b = y - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const p = i % fx, q = (i + 1) % fx, k = j % fy * fx, l = (j + 1) % fy * fx; return (t[k + p] * (1 - a) + t[k + q] * a) * (1 - b) + (t[l + p] * (1 - a) + t[l + q] * a) * b; }; }
function texture(da, w, h) { const t = new T.DataTexture(da, w, h); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; }
function textures() {
  if (TX) return TX; const r = suite(77);
  /* filets d'eau : fins (r), larges (g), remous (b) */
  const W = 128, H = 256, fi = new Uint8Array(W * H * 4), a = [[grille(26, 3, r), .5], [grille(47, 6, r), .32], [grille(64, 13, r), .18]], b = [[grille(7, 2, r), .55], [grille(15, 5, r), .45]], c = [[grille(8, 16, r), .5], [grille(16, 32, r), .3], [grille(32, 64, r), .2]], som = (l, u, v) => l.reduce((s, [f, k]) => s + f(u, v) * k, 0), net = (x, d, e) => clamp((x - d) / (e - d), 0, 1) * 255;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H, i = (y * W + x) * 4; fi[i] = net(som(a, u, v), .22, .80); fi[i + 1] = net(som(b, u, v), .2, .82); fi[i + 2] = net(som(c, u, v), .22, .78); fi[i + 3] = 255; }
  /* mousse : le réseau de bulles qui se déchire à la surface (r : gros, g : fin), plaques (b) */
  const N = 128, mo = new Uint8Array(N * N * 4), vor = n => { const p = Array.from({ length: n * n }, () => [r(), r()]); return (u, v) => { const x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y); let f1 = 9, f2 = 9; for (let k = -1; k < 2; k++) for (let l = -1; l < 2; l++) { const [a, b] = p[((j + l + n) % n) * n + (i + k + n) % n], d = Math.hypot(i + k + a - x, j + l + b - y); if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d; } return 1 - clamp((f2 - f1) / .42, 0, 1); }; }, v1 = vor(6), v2 = vor(13), v3 = vor(23), g1 = grille(5, 5, r), g2 = grille(11, 11, r), t1 = grille(9, 9, r), t2 = grille(9, 9, r);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N, v = y / N, i = (y * N + x) * 4, du = (t1(u, v) - .5) * .09, dv = (t2(u, v) - .5) * .09, m = q => ((q % 1) + 1) % 1, U = m(u + du), W_ = m(v + dv); mo[i] = 255 * Math.pow(v1(U, W_), 1.6); mo[i + 1] = 255 * Math.pow(v2(U, W_) * .62 + v3(U, W_) * .38, 1.3); mo[i + 2] = net(g1(u, v) * .62 + g2(u, v) * .38, .25, .75); mo[i + 3] = 255; }
  /* relief : des vagues de toutes directions */
  const n = 128, da = new Uint8Array(n * n * 4), O = []; for (let i = 0; i < 46; i++) { const k = 2 + r() * 15, t = r() * 6.283, p = Math.round(Math.cos(t) * k), q = Math.round(Math.sin(t) * k), L = Math.hypot(p, q) || 1; O.push([p, q, r() * 6.283, 1 / Math.pow(L, 1.15)]); }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let u = 0, v = 0; for (const [a, b, p, m] of O) { const c = Math.cos((a * x + b * y) / n * 6.283 + p) * m; u += c * a; v += c * b; } const i = (y * n + x) * 4; da[i] = clamp(128 - u * 9, 0, 255); da[i + 1] = clamp(128 - v * 9, 0, 255); da[i + 2] = 255; da[i + 3] = 255; }
  return TX = { filets: texture(fi, W, H), mousse: texture(mo, N, N), relief: texture(da, n, n) };
}

/* ---------- la rivière ---------- */
/** rochers : [x, z, rayon] de ceux qui sortent de l'eau ; pied : z où tombe la cascade */
export function faireRiviere(tv, feu, rochers, pied) {
  const X = textures(), p = [], a = [], uv = [], ix = [], NX = LEGER ? 20 : 28, zs = []; for (let z = pied - 1.6; z <= 27.6; z += LEGER ? .5 : .36) zs.push(z); let s = 0;
  const roc = rochers.map(([x, z, r]) => [x - RIV.x(z), z, r]);
  zs.forEach((z, i) => {
    if (i) s += Math.hypot(z - zs[i - 1], RIV.x(z) - RIV.x(zs[i - 1])); const w = RIV.l(z) + 1.75, xc = RIV.x(z);
    for (let k = 0; k <= NX; k++) {
      const u = (k / NX * 2 - 1) * w, x = xc + u, pr = clamp((RIV.y - sol(x, z)) / 1.6, 0, 1); let m = 1.25 * Math.exp(-Math.max(0, z - pied) / 2.6) * (1 - .5 * Math.min(1, Math.abs(u) / w));
      for (const [ru, rz, r] of roc) { const du = u - ru, dz = z - rz, d = Math.hypot(du, dz); if (d > r + 5) continue; m += .62 * Math.exp(-(((d - r * .92) / .27) ** 2)); if (dz > 0) m += .5 * Math.exp(-dz / 1.9) * Math.exp(-((du / (r * (.75 + .22 * dz))) ** 2)); }
      p.push(x, RIV.y, z); a.push(pr, Math.min(1.4, m)); uv.push(u, s); if (i && k) { const q = i * (NX + 1) + k; ix.push(q, q - NX - 2, q - 1, q, q - NX - 1, q - NX - 2); }
    }
  });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('pr', new T.Float32BufferAttribute(a, 2)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, uniforms: { uT: tv, l: { value: LUNE }, fe: { value: V(0, 0, 0) }, fp: { value: feu }, n: { value: X.relief }, mo: { value: X.mousse }, ca: { value: null }, cb: { value: null }, pa: { value: V(0, 0, 0) }, pb: { value: V(0, 0, 0) }, ok: { value: 0 } },
    vertexShader: 'attribute vec2 pr;varying vec2 q,r;varying vec3 w;void main(){q=pr;r=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: `varying vec2 q,r;varying vec3 w;uniform float uT,ok;uniform vec3 l,fe,fp,pa,pb;uniform sampler2D n,mo;uniform samplerCube ca,cb;
/* le reflet : deux photos rondes de la forêt, recalées sur la distance des arbres */
vec3 env(vec3 R){if(ok<.5)return vec3(.03,.06,.085)*(.4+.6*max(R.y,0.));vec3 A=(vec3(27.,17.,27.)-w)/R,B=(vec3(-15.,-4.,-27.)-w)/R,C=max(A,B);vec3 h=w+R*min(min(C.x,C.y),C.z);return mix(textureCube(ca,h-pa).rgb,textureCube(cb,h-pb).rgb,smoothstep(-5.,5.,w.z));}
void main(){float z=distance(cameraPosition,w),pres=1./(1.+z*.16),t=uT;vec3 V_=(cameraPosition-w)/z;
vec2 d=(texture2D(n,r*vec2(.19,.13)-vec2(.0,.050)*t).xy-.5)+(texture2D(n,r.yx*vec2(.31,.37)+vec2(-.13,.024)*t).yx-.5)*.8${LEGER ? '' : '+(texture2D(n,r*vec2(1.15,.85)-vec2(.05,.46)*t).xy-.5)*.75*pres'};
float vif=clamp(q.y,0.,1.);float am=mix(.27+.16*pres,1.5,vif);vec3 N=normalize(vec3(d.x*am,1.,d.y*am));
vec3 fond=mix(vec3(.017,.022,.013),vec3(.0016,.0085,.0100),smoothstep(0.,.6,q.x)),c;float al;
float gr=texture2D(mo,r*vec2(.11,.075)-vec2(0.,.045)*t).b,w1=texture2D(mo,r*vec2(.36,.27)-vec2(0.,.22)*t+d*.06).r,w2=texture2D(mo,r*vec2(.83,.62)+vec2(.11,-.43)*t+d*.05).g;
float bord=smoothstep(.34,.05,q.x)*smoothstep(.0,.06,q.x)*.55,qu=max(q.y,max(bord,.30*smoothstep(.55,.95,gr)))*(.72+.56*gr);float m=smoothstep(1.02-qu,1.42-qu*.9,w1*.55+w2*.62);
if(gl_FrontFacing){float co=max(dot(N,V_),0.),f=.02+.98*pow(1.-co,5.);vec3 R=reflect(-V_,N);R.y=abs(R.y)+.012;
c=fond*(.7+.6*co)+vec3(.012,.028,.030)*vif;c=mix(c,env(R),f*(1.-.6*vif));float sp=max(dot(R,l),0.);c+=vec3(.75,.88,1.)*(pow(sp,260.)*2.4+pow(sp,26.)*.030);
vec3 fd=fp-w;float fl=length(fd);float fk=max(dot(R,normalize(vec3(fd.x,max(fd.y,.4)*1.1,fd.z))),0.);c+=vec3(1.,.40,.10)*(pow(fk,90.)*1.6+pow(fk,14.)*.10)*fe.x*20./(6.+fl);
vec3 cm=vec3(.20,.265,.30)*(.62+.5*w2)+vec3(1.,.42,.12)*fe.x*.8/(1.+fl*fl*.05);c=mix(c,cm,m*.88);
al=max(max(mix(.30,.97,smoothstep(0.,.5,q.x)),f),m*.92);al*=smoothstep(0.,.05,q.x);
}else{/* vue de dessous : le rond de ciel, et autour le noir du fond */vec3 I=-V_,R=refract(I,-N,1.33);float k=dot(R,R)<.01?0.:1.-pow(1.-max(R.y,0.),4.);c=mix(vec3(.004,.016,.018),(dot(R,R)<.01?vec3(0.):env(normalize(R+vec3(0.,.001,0.))))*vec3(.55,.85,.9)+vec3(.004,.012,.014),k);c=mix(c,vec3(.10,.15,.16),m*.7);al=.97;}
c=mix(c,${BRUME},1.-exp(-z*z*.00048));gl_FragColor=vec4(c,min(al,1.));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` })); m.renderOrder = 3; m.frustumCulled = false; m.name = 'eau'; return m;
}

/* ---------- la cascade ---------- */
/** une nappe : v, vitesse au départ ; jet 0 : l'eau qui colle à la roche. Chaque goutte tombe en accélérant, les filets s'étirent d'eux-mêmes. */
function nappe(L, v, jet, l0, l1, x0, x1) {
  const NX = 14, li = [], bosse = (x, z) => sol(x, z); let z = L.z, y = L.y, vy = 0, t = 0;
  for (let k = 5; k > 0; k--) li.push([y + .02, z - k * .5, -k * .5 / v, 0]); li.push([y, z, 0, 0]);
  if (jet) { const dt = .05; while (li.length < 90) { t += dt; vy += 9.8 * dt; y -= vy * dt; z += v * dt; const s = bosse(x0 + (x1 - x0) * .5, z) + .1; li.push([y, z, t, 0]); if (y < s || y < RIV.y) break; } while (z < L.pied + .35 && li.length < 120) { z += .2; t += .06; li.push([-9, z, t, 1]); } }
  else { let py = y; while (z < L.pied + .3 && li.length < 120) { z += .14; const s = Math.max(RIV.y, bosse(x0 + (x1 - x0) * clamp((z - L.z) / (L.pied - L.z), 0, 1), z)), d = Math.hypot(.14, s - py); py = s; t += d / 6.5; li.push([-9, z, t, 1]); } }
  const p = [], f = [], ix = [], n = li.length, H = L.y - RIV.y; li.forEach(([y, z, t, bas], i) => { const k = clamp(i < 6 ? 0 : (L.y - (y > -5 ? y : Math.max(RIV.y, bosse(x1, z)))) / H, 0, 1), W = l0 + (l1 - l0) * k + (bas ? .25 : 0), xc = x0 + (x1 - x0) * k; for (let q = 0; q <= NX; q++) { const u = q / NX * 2 - 1, x = xc + u * W, zz = z + (jet ? (1 - u * u) * .42 * Math.min(1, k * 3) : 0), g = Math.max(RIV.y + .03, bosse(x, zz) + (jet ? .2 : .11)); p.push(x, y < -5 ? g : Math.max(y, g), zz); f.push(u, u * W, t, bas); if (i && q) { const o = i * (NX + 1) + q; ix.push(o, o - NX - 2, o - 1, o, o - NX - 1, o - NX - 2); } } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('f', new T.Float32BufferAttribute(f, 4)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
export function faireCascade(tv, L) {
  const X = textures(), G = new T.Group(); G.name = 'cascade'; const mat = (jet, seuil, op, gr) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, uniforms: { uT: tv, l: { value: LUNE }, fi: { value: X.filets }, k: { value: new T.Vector4(jet, seuil, op, gr) } },
    vertexShader: 'attribute vec4 f;varying vec4 q;varying vec3 w,no;void main(){q=f;no=normal;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: `varying vec4 q;varying vec3 w,no;uniform float uT;uniform vec3 l;uniform vec4 k;uniform sampler2D fi;
void main(){float v=q.z-uT*(1.+.0*k.w),g=k.w;float a=texture2D(fi,vec2(q.y*.105+g,v*.36)).g,b=texture2D(fi,vec2(q.y*.17+g*1.7+(a-.5)*.03,v*.62)).r,c=texture2D(fi,vec2(q.y*.47+g*2.3,v*1.15)).r,r=texture2D(fi,vec2(q.y*.33+g,v*.9)).b;
float s=mix(a*.40+b*.42+c*.26,r*.55+b*.38+c*.16,q.w*.7);float e=1.-abs(q.x),bord=smoothstep(0.,.34,e+(a-.5)*.42);
float al=smoothstep(k.y,k.y+.42,s+bord*.5-.5)*k.z*smoothstep(0.,.14,e);vec3 N=normalize(no+vec3((c-.5)*1.1+(b-.5)*.8,0.,0.));if(!gl_FrontFacing)N=-N;
float lu=.34+.66*max(dot(N,l),0.);vec3 co=mix(vec3(.022,.042,.052),vec3(.50,.60,.655),pow(clamp(s*1.18,0.,1.),2.1))*lu;float z=distance(cameraPosition,w);al*=smoothstep(.25,1.1,z);co=mix(co,${BRUME},1.-exp(-z*z*.00048));gl_FragColor=vec4(co,al);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  [[1.4, 0, 3.0, 3.5, .10, .80, .1], [2.2, 1, 1.75, 2.35, .16, .94, .43], [2.72, 1, 1.45, 2.0, .36, .82, .77]].forEach(([v, jet, l0, l1, s, o, g], i) => { const m = new T.Mesh(nappe(L, v, jet, l0, l1, L.x0, L.x1), mat(jet, s, o, g)); m.renderOrder = 2 + i * .1; m.frustumCulled = false; G.add(m); });
  /* la brume soulevée au pied, et sur la marche de roche */
  const nb = LEGER ? 9 : 16, q = new T.PlaneGeometry(1, 1), ph = new Float32Array(nb * 4); for (let i = 0; i < nb; i++) { const h = i % 4 === 3; ph.set([i / nb, L.x1 + ((i * .618) % 1 * 2 - 1) * (h ? 2 : 2.9), h ? 2.6 : RIV.y + .15, h ? L.pied - 1.5 : L.pied + .2 + (i * .377) % 1 * 1.1], i * 4); } q.setAttribute('ph', new T.InstancedBufferAttribute(ph, 4));
  const br = new T.InstancedMesh(q, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: tv, fi: { value: X.filets } }, vertexShader: 'attribute vec4 ph;varying vec3 u;varying float a;uniform float uT;void main(){float t=fract(ph.x+uT*.13),s=ph.x*53.;vec3 c=ph.yzw+vec3(sin(s)*t*1.3,t*(1.5+.8*sin(s*1.7)),t*(1.6+.9*cos(s)));vec3 F=cameraPosition-c;float D=length(F);F.y*=.3;F=normalize(F+1e-4);vec3 r=normalize(vec3(F.z,0.,-F.x)),e=cross(F,r);float g=s+uT*.12*(fract(s)-.5),S=1.5+t*2.9;mat2 m=mat2(cos(g),-sin(g),sin(g),cos(g));vec2 p=m*position.xy*S;u=vec3(uv,ph.x*7.);a=smoothstep(0.,.18,t)*smoothstep(1.,.35,t)*smoothstep(1.2,3.4,D)*exp(-D*D*.0004);gl_Position=projectionMatrix*viewMatrix*vec4(c+r*p.x+e*p.y,1.);}', fragmentShader: `varying vec3 u;varying float a;uniform sampler2D fi;uniform float uT;void main(){float d=length(u.xy-.5)*2.,b=texture2D(fi,u.xy*vec2(.55,.28)+vec2(u.z,uT*.02)).b*.6+texture2D(fi,u.xy*vec2(1.1,.6)-vec2(uT*.02,u.z)).b*.4;gl_FragColor=vec4(vec3(.20,.262,.29),a*smoothstep(1.,.10,d+(.5-b)*.6)*(.25+.75*b)*.62);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` }), nb); const M4 = new T.Matrix4(); for (let i = 0; i < nb; i++) br.setMatrixAt(i, M4); br.frustumCulled = false; br.renderOrder = 4; G.add(br);
  /* les gouttes qui sautent */
  const ng = LEGER ? 70 : 150, go = []; for (let i = 0; i < ng; i++) go.push(L.x1 + ((i * .618) % 1 * 2 - 1) * 3, i / ng * 61.7, L.pied - .1 + (i * .377) % 1 * .5); const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute(go, 3)); const gm = new T.Points(gg, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: tv }, vertexShader: `varying float a;uniform float uT;void main(){float s=position.y,t=fract(s+uT*(.95+.3*sin(s))),v=2.2+1.5*fract(s*3.7);vec3 p=vec3(position.x+sin(s*9.)*t*1.1,${RIV.y.toFixed(2)}+v*t*.8-3.1*t*t,position.z+(.4+fract(s*5.3)*1.5)*t);a=step(0.,v*.8-3.1*t)*(1.-t*.6);vec4 q=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(17./-q.z,1.4,7.);gl_Position=projectionMatrix*q;}`, fragmentShader: 'varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(.42,.52,.58,a*smoothstep(.5,.2,r)*.75);}' })); gm.frustumCulled = false; gm.renderOrder = 5; G.add(gm);
  return G;
}

/* ---------- les photos rondes pour les reflets, prises une seule fois ---------- */
/** R : moteur de rendu ; S : la scène ; G : le groupe de la carte ; sauf : ce qui bouge et ne doit pas rester figé dans l'eau */
export function capter(R, S, G, sauf = []) {
  const eau = G.children.find(o => o.name === 'eau'); if (!eau) return; const u = eau.material.uniforms, cache = [], vu = G.visible, fo = S.background, br = S.fog; G.visible = true; for (const o of S.children) if (o !== G && o.visible && !o.isLight) { cache.push(o); o.visible = false; } for (const o of [eau, ...sauf]) if (o?.visible) { cache.push(o); o.visible = false; }
  const n = LEGER ? 128 : 256; S.background = null; G.updateMatrixWorld(true);
  try { ['a', 'b'].forEach((k, i) => { const z = i ? 11 : -11, rt = new T.WebGLCubeRenderTarget(n, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), c = new T.CubeCamera(.25, 260, rt); c.position.set(RIV.x(z), RIV.y + 1.1, z); c.updateMatrixWorld(true); c.update(R, S); u['p' + k].value.copy(c.position); u['c' + k].value = rt.texture; }); u.ok.value = 1; } catch (e) { console.warn('reflets', e); }
  cache.forEach(o => { o.visible = true; }); G.visible = vu; S.background = fo; S.fog = br;
}
