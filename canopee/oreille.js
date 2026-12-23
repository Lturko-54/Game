// Hard Monkey — l'oreille : la parole est comprise dans l'appareil (Vosk, français), rien n'est enregistré ni envoyé sur internet
export const O = { e: 'non', sur: null, parle: 0, n: 0 };
const BASE = new URL('./', import.meta.url).href;
const WK = `registerProcessor('oreille',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(1600);this.i=0}process(I){const x=I[0][0];if(x)for(let k=0;k<x.length;k++){this.b[this.i++]=x[k];if(this.i===1600){this.port.postMessage(this.b);this.b=new Float32Array(1600);this.i=0}}return true}})`;
let rec = null, ctx = null, prep = null, fond = .004, vif = 0, long = 0; const avant = [];
const script = u => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = () => ko(new Error('script')); document.head.append(s); });
/** charge le modèle (42 Mo la première fois, gardé ensuite par le navigateur) */
export function preparer() { return prep ||= (async () => { O.e = 'charge'; try { if (!self.Vosk) await script(BASE + 'lib/vosk.js'); const m = await self.Vosk.createModel(BASE + 'ecoute/fr.tar.gz', -1); rec = new m.KaldiRecognizer(16000); rec.on('result', r => { const t = r.result?.text?.trim(); O.n++; if (t) O.sur?.(t); }); O.e = 'pret'; } catch (e) { O.e = 'echec'; prep = null; } return O.e === 'pret'; })(); }
/** un paquet de 0,1 s : on n'analyse que quand quelqu'un parle, pour ménager le casque */
export function paquet(b) {
  if (!rec) return; let s = 0; for (const x of b) s += x * x; s = Math.sqrt(s / b.length); fond += (s - fond) * (s < fond ? .25 : .01); fond = Math.max(.0008, Math.min(.03, fond)); const fort = s > Math.max(.006, fond * 2.6); O.parle = fort ? 1 : Math.max(0, O.parle - .12);
  if (fort) { if (!vif) { long = 0; for (const a of avant) rec.acceptWaveformFloat(a, 16000); avant.length = 0; } vif = 6; } if (vif) { rec.acceptWaveformFloat(b.slice(), 16000); long++; if (!fort && --vif === 0 || long > 90) { vif = 0; rec.retrieveFinalResult(); } } else { avant.push(b.slice()); if (avant.length > 4) avant.shift(); }
}
/** branche le micro déjà autorisé */
let source = null; export async function ecouter(flux) { if (source === flux || !flux) return; source = flux; if (!await preparer()) { source = null; return; } try { ctx ||= new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 16000 }); await ctx.resume(); await ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([WK], { type: 'text/javascript' }))); const w = new AudioWorkletNode(ctx, 'oreille'); ctx.createMediaStreamSource(flux).connect(w); w.port.onmessage = e => paquet(e.data); const z = ctx.createGain(); z.gain.value = 0; w.connect(z); z.connect(ctx.destination); } catch (e) { O.e = 'echec'; source = null; } }
