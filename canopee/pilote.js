// Hard Monkey — l'hélico a un pilote : Léa, assise à droite, une main sur le manche, l'autre sur le levier. Elle se retourne vers qui monte, et ses lèvres suivent ce qu'elle dit
import * as T from './lib/three.module.js';
import { Lea } from './lea.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z); let L = null, pr = null; const c0 = V(), c1 = V(), O = { bouche: null, regard: 0, t: 0 };
/** h : l'appareil ; elle voyage avec lui */
export const installerPilote = h => pr ||= (async () => { const l = new Lea(h); await l.charger(); l.tenue = 'pilote'; l.pose = 'prise'; l.micro(1); l.om.visible = false; l.g.position.set(-.46, -.825, 1.15); l.g.visible = true; return L = l; })().catch(e => { pr = null; console.warn('pilote', e); });
/** la voix qui parle en ce moment dans l'appareil (Son.Bouche), pour que ses lèvres suivent */
export const piloteDit = b => { O.bouche = b; };
/** o : { cible : un joueur (point du monde) qu'elle peut regarder, danger de 0 à 1, montre : un point qu'elle montre du doigt } */
export function majPilote(dt, t, o = {}) {
  if (!L) return; const h = L.g.parent; if (!h?.visible) return; h.updateMatrixWorld(true);
  /* elle regarde devant, et se retourne de temps en temps vers les autres ; en danger, plus souvent vers ce qui se passe */ if ((O.t -= dt) < 0) { O.regard = O.regard ? 0 : o.cible ? 1 : 0; O.t = O.regard ? 1.6 + Math.random() * 1.6 : (o.danger > .5 ? 1.4 : 3.2) + Math.random() * 3; }
  c0.set(-.46 + .12 * Math.sin(t * .4), .32, 9).applyMatrix4(h.matrixWorld); if (O.regard && o.cible) { /* le cou ne tourne pas jusqu'à l'arrière : elle regarde par-dessus son épaule */ c1.copy(o.cible); h.worldToLocal(c1); c1.z = Math.max(c1.z, .9); h.localToWorld(c1); c0.copy(c1); }
  L.animer(dt, t, { bouche: O.bouche ? O.bouche.levres(L.bouche(c1)) : o.parle ? .28 + .26 * Math.sin(t * 19) * Math.sin(t * 7.3) : 0, danger: o.danger || 0, cible: c0 });
}
export const pilote = () => L;
