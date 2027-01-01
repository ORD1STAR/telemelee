// Chasse aux textes trop petits, qui se chevauchent ou qui sortent de l'écran, dans les trois langues.
// npx tsx tests/textes.ts 0/4   (part 0 sur 4)   ou   npx tsx tests/textes.ts soiree fr
import { G } from '../src/client/gfx.ts';
import { TAILLES } from './appareil.ts';
import { Banc } from './banc.ts';
import { CATALOGUE } from '../src/shared/catalog.ts';
type T = { s: string; x: number; y: number; w: number; h: number; z: number };
const P = G.prototype as any, lig = P.ligneTxt, boite = P.boite, rect = P.rect; let L: T[] = [], actif = false, sous = 0;
const ici = (g: any, x: number, y: number) => { const m = g.ctx.getTransform(); return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; };
P.ligneTxt = function (s: string, x: number, y: number, o: any) { if (actif && s && (o.a ?? 1) > 0.4 && this.ctx.globalAlpha > 0.4) { const f = this.police(o, s), w = this.mesure(s, o), X = o.al === 'l' ? x : o.al === 'r' ? x - w : x - w / 2, h = f.t * (o.f === 'titre' ? 0.55 : o.f === 'logo' ? 0.8 : 0.7), [a, b] = ici(this, X, y - h / 2), [c, d] = ici(this, X + w, y + h / 2); L.push({ s, x: Math.min(a, c), y: Math.min(b, d), w: Math.abs(c - a), h: Math.abs(d - b), z: f.t * Math.hypot(this.ctx.getTransform().a, this.ctx.getTransform().b) / this.k * (o.f === 'titre' ? 0.8 : 1) }); } return lig.call(this, s, x, y, o); };
const cache = (g: any, x: number, y: number, w: number, h: number) => { const [a, b] = ici(g, x, y), [c, d] = ici(g, x + w, y + h); L = L.filter(t => !(t.x + t.w / 2 > Math.min(a, c) && t.x + t.w / 2 < Math.max(a, c) && t.y + t.h / 2 > Math.min(b, d) && t.y + t.h / 2 < Math.max(b, d))); };
P.boite = function (x: number, y: number, w: number, h: number, ...r: any[]) { if (actif && this.ctx.globalAlpha > 0.6) cache(this, x, y, w, h); return boite.call(this, x, y, w, h, ...r); }; P.rect = function (x: number, y: number, w: number, h: number, c: string, a = 1) { if (actif && a > 0.5) cache(this, x, y, w, h); return rect.call(this, x, y, w, h, c, a); };
const plein = P.plein; P.plein = function (c: string, a = 1) { if (actif && a > 0.5) L = []; return plein.call(this, c, a); };
const mal = new Map<string, { n: number; d: string }>(), note = (k: string, d: string) => { const q = mal.get(k); if (q) q.n++; else mal.set(k, { n: 1, d }); }, nu = (s: string) => s.replace(/\d+/g, '#').replace(/Adam|Lina|Yanis|Sara|Nour|Rayan|Inès|Karim/g, '@');
/** Regarde chaque écran une fois et note ce qui gêne la lecture. */
function regarde(b: Banc, ou: string) {
  for (const a of b.tous) { L = []; actif = true; a.image(b.s.temps + 1000); actif = false; const g = a.a.g as any, k = g.k, gr = a === b.e, mini = gr ? 17 : 12.5, l = a.a.prefs.lang, V = L; for (const t of V) { const q = `${ou}${gr ? ' ÉCRAN' : ''} ${l}`; if (t.z < mini - 0.05 && /\p{L}/u.test(t.s) && t.s.length > 1) note(`${q} PETIT ${nu(t.s)}`, t.z.toFixed(1)); if (/\p{L}/u.test(t.s) && (t.x < -2 || t.x + t.w > a.cv.width + 2)) note(`${q} BORD ${nu(t.s)}`, `${Math.round(t.x)}..${Math.round(t.x + t.w)}/${a.cv.width}`); }
    for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) { const p = V[i], r = V[j]; if (p.s === r.s) continue; const dx = Math.min(p.x + p.w, r.x + r.w) - Math.max(p.x, r.x), dy = Math.min(p.y + p.h, r.y + r.h) - Math.max(p.y, r.y); if (dx > 3 * k && dy > 2 * k) note(`${ou}${gr ? ' ÉCRAN' : ''} ${l} DESSUS ${nu(p.s)} / ${nu(r.s)}`, `${Math.round(dx / k)}x${Math.round(dy / k)}`); } } void sous;
}
const [A = '0/1', la = 'fr'] = process.argv.slice(2), TT = [TAILLES.petit, TAILLES.android, TAILLES.large];
if (A === 'soiree') { const N = +(process.argv[4] ?? 8), b = new Banc(N, { ecran: true, seed: 'textes' + N, langues: [la], tailles: TT }), s = b.s as any; await b.charge(); if (b.e) { b.e.a.langue = la as any; (b.e.a.g as any).lang = la; } b.avance(1500); regarde(b, 'salon'); s.opts.manches = 5; s.lance(); for (let t = 0; t < 3e6 && !(s.phase === 'fin' && s.temps - s.pt > 6000); t += 50) { b.avance(50); if (s.phase !== 'jeu' && t % 700 === 0) regarde(b, s.phase); } }
else { const [k, n] = A.split('/').map(Number); let i = 0; for (const m of CATALOGUE) for (const l of ['fr', 'ar', 'en']) { if (i++ % n !== k) continue; const N = m.max, b = new Banc(N, { ecran: m.mode === 'ecran', langues: [l], tailles: TT }); await b.charge(); if (b.e) { b.e.a.langue = l as any; (b.e.a.g as any).lang = l; } b.jeu(m.id); for (let t = 0; t < 400000 && b.s.phase === 'jeu'; t += 50) { b.avance(50); if (t % 1500 === 0) regarde(b, m.id); } } }
for (const [k, v] of [...mal].sort()) console.log(k, '|', v.d, v.n > 1 ? 'x' + v.n : ''); process.exit(0);
