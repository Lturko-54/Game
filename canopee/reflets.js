// Hard Monkey — les reflets de chaque carte : une photo ronde du décor, prise une seule fois, remplace la pièce générique sur le métal, les armes et le sang
import * as T from './lib/three.module.js';
import { RoomEnvironment } from './lib/RoomEnvironment.js';

const faits = new Map(), N_ = 64;
let piece = null, studio = null, mis = null;

/** la photo ronde d'une scène et sa clarté moyenne */
function photo(R, scene, ou, loin) {
  const rt = new T.WebGLCubeRenderTarget(N_, { type: T.HalfFloatType }), c = new T.CubeCamera(.1, loin, rt); c.position.copy(ou); c.update(R, scene);
  const px = new Uint16Array(N_ * N_ * 4); let s = 0;
  for (let f = 0; f < 6; f++) { R.readRenderTargetPixels(rt, 0, 0, N_, N_, px, f); for (let i = 0; i < px.length; i += 4) { const l = .2126 * T.DataUtils.fromHalfFloat(px[i]) + .7152 * T.DataUtils.fromHalfFloat(px[i + 1]) + .0722 * T.DataUtils.fromHalfFloat(px[i + 2]); s += Math.min(l, 4) || 0; } }
  return { rt, moyenne: s / (6 * N_ * N_) };
}

function cuire(R, S, groupe, ou) {
  studio ||= photo(R, new RoomEnvironment(), new T.Vector3(), 100);
  const fond = S.background, brume = S.fog, caches = S.children.filter(o => o !== groupe && o.visible);
  caches.forEach(o => { o.visible = false; }); S.background = null; S.fog = null;
  let p; try { p = photo(R, S, ou, 80); } finally { caches.forEach(o => { o.visible = true; }); S.background = fond; S.fog = brume; }
  /* la carte est ramenée à la clarté de la pièce générique : singes et monstres ne deviennent ni plus sombres ni plus clairs */
  const gain = p.moyenne > 1e-4 ? T.MathUtils.clamp(studio.moyenne / p.moyenne, .3, 30) : 0, part = gain ? .7 : 0;
  const sc = new T.Scene(), m = new T.Mesh(new T.BoxGeometry(10, 10, 10), new T.ShaderMaterial({ side: T.BackSide, toneMapped: false, uniforms: { a: { value: studio.rt.texture }, b: { value: p.rt.texture }, g: { value: gain }, k: { value: part } }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform samplerCube a,b;uniform float g,k;varying vec3 d;void main(){gl_FragColor=vec4(mix(textureCube(a,d).rgb,textureCube(b,d).rgb*g,k),1.);}' }));
  sc.add(m); const pm = new T.PMREMGenerator(R), env = pm.fromScene(sc, .02).texture; pm.dispose(); p.rt.dispose(); m.geometry.dispose(); m.material.dispose();
  return env;
}

/** la photo prise d'avance, au chargement : plus d'à-coup à la première arrivée sur la carte */
export function avancerReflets(R, S, niveau) {
  if (!niveau || faits.has(niveau)) return; const p = niveau.pts?.departs?.[0] || [0, 0, 0], v = niveau.groupe.visible; niveau.groupe.visible = true;
  try { faits.set(niveau, cuire(R, S, niveau.groupe, new T.Vector3(p[0], p[1] + 1.5, p[2]))); } catch (x) { console.warn('reflets', x); } niveau.groupe.visible = v;
}
/** à appeler à chaque image : la carte visible reçoit ses reflets, les autres lieux gardent la pièce générique */
export function majReflets(R, S, niveau, ou) {
  if (!niveau?.groupe.visible) { if (mis) { S.environment = piece; mis = null; } return; }
  if (mis === niveau) return;
  if (!mis) piece = S.environment;
  let e = faits.get(niveau);
  if (e === undefined) { try { e = cuire(R, S, niveau.groupe, ou); } catch (x) { console.warn('reflets', x); e = null; } faits.set(niveau, e); }
  S.environment = e || piece; mis = niveau;
}
