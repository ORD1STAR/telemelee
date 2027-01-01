import { Jeu, type Env } from '../../server/jeu.ts';
import type { Evt } from '../../shared/types.ts';
interface Bulle { id: number; d: number; c: number; x: number; y: number; r: number; t: number }
const GX = 18, GY = 30;
/** Bataille de peinture : trente secondes, des bulles partout, on recouvre tout. */
export class PeintureJeu extends Jeu {
  g: number[][]; b: Bulle[] = []; nid = 1; pro = 300; dbl: number[]; taches: { d: number; x: number; y: number; r: number; c: number }[] = [];
  constructor(e: Env) { super('peinture', e); this.g = Array.from({ length: this.n }, () => Array(GX * GY).fill(-1)); this.dbl = Array(this.n).fill(0); this.secs = 32; }
  debut() {}
  get meneur() { const s = this.surfaces(), m = Math.max(...s); return m > 0 && s.filter(x => x === m).length === 1 ? s.indexOf(m) : -1; }
  surfaces() { const s = Array(this.n).fill(0); for (const q of this.g) for (const c of q) if (c >= 0) s[c]++; return s; }
  tick() {
    if (this.gt >= this.secs * 1000) { const s = this.surfaces(); this.score = s.map((x, i) => x + this.dbl[i]); return this.fin(); } const V = this.actifs(); this.b = this.b.filter(b => this.gt < b.t + 2600);
    if (this.gt > this.pro && V.length) { this.pro = this.gt + 300 / V.length * this.rng.r(0.7, 1.3); const libres = V.filter(d => this.b.filter(b => b.d === d).length < (this.n === 1 ? 4 : 5)); if (!libres.length) return; const d = this.rng.pick(libres), nb = (c: number) => this.b.filter(b => b.c === c).length, c = this.rng.shuffle(V).sort((a, b) => nb(a) - nb(b))[0]; for (let k = 0; k < 30; k++) { const x = this.rng.r(56, 304), y = this.rng.r(120, 590), r = this.rng.r(24, 42); if (this.b.every(b => b.d !== d || Math.hypot(b.x - x, b.y - y) > 84)) { this.b.push({ id: this.nid++, d, c, x: Math.round(x), y: Math.round(y), r: Math.round(r), t: this.gt }); break; } } }
  }
  touche(d: number, e: Evt) {
    if (e.e !== 'd' || e.id[0] !== 'b') return; const b = this.b.find(x => x.id === +e.id.slice(1) && x.d === d); if (!b) return; this.b = this.b.filter(x => x !== b); const m = this.meneur, R = b.r * 2.1 + Math.min(30, (this.gt - b.t) / 50); let n = 0;
    for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) { const x = (i + 0.5) * 20, y = 60 + (j + 0.5) * (580 / GY), q = Math.hypot(x - b.x, y - b.y), a = Math.atan2(y - b.y, x - b.x); if (q < R * (0.82 + 0.2 * Math.sin(a * 5 + b.id))) { const k = j * GX + i; if (this.g[d][k] !== b.c) { if (this.g[d][k] === m && m >= 0 && m !== b.c) this.dbl[b.c] += 0.5; this.g[d][k] = b.c; n++; } } }
    this.fx(d, { s: 'pouf', eclat: { x: b.x, y: b.y, c: this.coul(b.c).mid, n: 16 } }); this.stat(b.c, 'peinture', n);
  }
  vue(d: number) { let s = ''; for (const c of this.g[d]) s += c < 0 ? '.' : String(this.j[c].c); return { s, b: this.b.filter(b => b.d === d).map(b => ({ id: b.id, c: this.j[b.c].c, x: b.x, y: b.y, r: b.r, t: Math.round(b.t) })), m: this.meneur >= 0 ? this.j[this.meneur].c : -1 }; }
  robot(i: number) { const L = this.b.filter(b => b.c === i && this.gt > b.t + 350); if (L.length && this.rng.b(0.5)) { const b = this.rng.pick(L); this.touche(b.d, { e: 'd', id: 'b' + b.id, p: 0, x: 0, y: 0, t: this.gt }); } }
}
